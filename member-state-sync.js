(() => {
  "use strict";
  const db = window.gyxSupabase,
    I = window.GYXI18N;
  if (!db || !I) return;
  const $ = (id) => document.getElementById(id);
  let user = null,
    busy = false,
    timer = 0,
    rows = [],
    mode = "checking";
  const bucket = (o) =>
    ["checking", "paid"].includes(String(o?.status || ""))
      ? "waiting"
      : ["delivered", "completed"].includes(String(o?.status || ""))
        ? "done"
        : "other";
  const fmt = (v) => {
    try {
      return new Intl.DateTimeFormat(
        I.locale === "en" ? "en-US" : I.locale === "km" ? "km-KH" : "zh-CN",
        {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        },
      ).format(new Date(v));
    } catch {
      return String(v || "");
    }
  };
  const title = (o) => {
    const key = "product." + String(o?.product_id || "") + ".name";
    if (Object.prototype.hasOwnProperty.call(I.resources.zh, key))
      return I.t(key);
    return String(
      o?.matched_answer_title ||
        o?.product_name ||
        o?.product_id ||
        I.t("memberStateSyncCopy001"),
    );
  };
  const statusText = (s) =>
    ({
      checking: window.GYXI18N.t("memberStateSyncCopy002"),
      paid: window.GYXI18N.t("memberStateSyncCopy003"),
      delivered: window.GYXI18N.t("delivered"),
      completed: window.GYXI18N.t("delivered"),
    })[String(s || "")] || String(s || "");
  const paymentSource = (o) => {
    const method = String(o?.payment_method || "")
      .trim()
      .toLowerCase();
    if (method === "wechat") return I.t("memberPayWechat");
    if (method === "alipay") return I.t("memberPayAlipay");
    if (method === "bank") return I.t("memberPayBank");
    if (method === "usdt") return I.t("memberPayUsdt");
    const network = String(o?.network || "").trim();
    return network && network.toUpperCase() !== "TRC20"
      ? network
      : I.t("memberPayUsdt");
  };
  function ensureStateStyle() {
    if (document.getElementById("gyx-order-handoff-style")) return;
    const s = document.createElement("style");
    s.id = "gyx-order-handoff-style";
    s.textContent =
      "@keyframes gyxOrderWait{0%,80%,100%{opacity:.28;transform:scale(.8)}40%{opacity:1;transform:scale(1)}}.gyx-order-waiting{display:flex;align-items:center;gap:8px;margin-top:12px;font-size:13px;font-weight:800;color:#8a6b18}.gyx-order-waiting-dots{display:inline-flex;gap:4px}.gyx-order-waiting-dots i{width:6px;height:6px;border-radius:50%;background:currentColor;animation:gyxOrderWait 1.2s infinite}.gyx-order-waiting-dots i:nth-child(2){animation-delay:.15s}.gyx-order-waiting-dots i:nth-child(3){animation-delay:.3s}.gyx-download-disabled{pointer-events:none!important;filter:grayscale(1);opacity:.38!important;background:#5f6773!important;color:#fff!important;box-shadow:none!important}";
    document.head.appendChild(s);
  }
  function setFold(n) {
    const sec = $("orders"),
      badge = sec?.querySelector(
        ":scope>.member-fold-head .member-count-badge",
      ),
      brief = sec?.querySelector(":scope>.member-fold-head .member-fold-brief");
    if (badge) badge.textContent = String(n);
    if (brief) brief.textContent = I.t("memberRecordCount", { count: n });
  }
  function makeTabs() {
    const f = $("orderFilters");
    if (!f) return;
    const waiting = rows.filter((o) => bucket(o) === "waiting").length,
      done = rows.filter((o) => bucket(o) === "done").length;
    f.replaceChildren();
    [
      ["checking", window.GYXI18N.t("memberStateSyncCopy004"), waiting],
      ["done", window.GYXI18N.t("memberStateSyncCopy005"), done],
    ].forEach(([key, label, count]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "order-filter" + (mode === key ? " active" : "");
      b.dataset.simpleOrderTab = key;
      b.textContent = `${label} ${count}`;
      f.appendChild(b);
    });
    f.onclick = (e) => {
      const b = e.target.closest?.("[data-simple-order-tab]");
      if (!b) return;
      mode = b.dataset.simpleOrderTab;
      render();
    };
    const head = $("orders")?.querySelector(
        ":scope>.member-fold-body>.panel-head",
      ),
      refresh = $("refreshOrdersButton");
    if (head && refresh && f.parentElement !== head)
      head.insertBefore(f, refresh);
  }
  function handoffButton(o, enabled) {
    const a = document.createElement("button");
    a.type = "button";
    a.className = "btn" + (enabled ? "" : " gyx-download-disabled");
    a.textContent = window.GYXI18N.t("memberStateSyncCopy006");
    if (enabled) a.addEventListener("click", () => notifyDownload(o));
    else {
      a.setAttribute("aria-disabled", "true");
      a.tabIndex = -1;
    }
    return a;
  }
  function notifyDownload(o) {
    const ref = String(o?.order_no || o?.id || "").trim();
    if (!ref) return false;
    if (window.GYX_DOWNLOAD?.open) return window.GYX_DOWNLOAD.open(ref);
    window.__GYX_PENDING_DOWNLOAD__ = ref;
    return false;
  }
  function makeCard(o) {
    ensureStateStyle();
    const card = document.createElement("article");
    card.className = "order-card";
    card.dataset.gyxOrderNo = String(o.order_no || o.id || "");
    const top = document.createElement("div");
    top.className = "order-top";
    const left = document.createElement("div");
    const h = document.createElement("h3");
    h.className = "order-title";
    h.textContent = title(o);
    const no = document.createElement("p");
    no.className = "order-number";
    no.textContent = String(o.order_no || "");
    left.append(h, no);
    const badge = document.createElement("span");
    badge.className = "status-badge " + String(o.status || "");
    badge.textContent = statusText(o.status);
    top.append(left, badge);
    const info = document.createElement("div");
    info.className = "order-info";
    [
      [
        window.GYXI18N.t("amount"),
        `${Number(o.payable_amount || 0).toFixed(2)} ${o.currency || "USDT"}`,
      ],
      [window.GYXI18N.t("memberStateSyncCopy007"), paymentSource(o)],
      [window.GYXI18N.t("createdAt"), fmt(o.created_at)],
    ].forEach((pair) => {
      const d = document.createElement("div"),
        s = document.createElement("span"),
        v = document.createElement("strong");
      s.textContent = pair[0];
      v.textContent = pair[1];
      d.append(s, v);
      info.appendChild(d);
    });
    card.append(top, info);
    if (o.customer_question) {
      const q = document.createElement("p");
      q.className = "favorite-question";
      q.textContent = "“" + String(o.customer_question) + "”";
      card.appendChild(q);
    }
    if (bucket(o) === "waiting") {
      const wait = document.createElement("div");
      wait.className = "gyx-order-waiting";
      const dots = document.createElement("span");
      dots.className = "gyx-order-waiting-dots";
      for (let i = 0; i < 3; i++) dots.appendChild(document.createElement("i"));
      const txt = document.createElement("span");
      txt.textContent = statusText(o.status);
      wait.append(dots, txt);
      card.append(wait, handoffButton(o, false));
    } else if (bucket(o) === "done" && !o.delivery_downloaded_at) {
      card.appendChild(handoffButton(o, true));
    }
    return card;
  }
  function publish() {
    window.GYX_MEMBER_ORDER_SNAPSHOT = rows.slice();
    window.dispatchEvent(
      new CustomEvent("gyx:orders-snapshot", {
        detail: { orders: window.GYX_MEMBER_ORDER_SNAPSHOT },
      }),
    );
  }
  function render() {
    const list = $("orderList");
    if (!list) return;
    const visible = rows.filter((o) => bucket(o) !== "other");
    const view =
      mode === "done"
        ? visible.filter((o) => bucket(o) === "done")
        : visible.filter((o) => bucket(o) === "waiting");
    setFold(visible.length);
    makeTabs();
    list.replaceChildren();
    if (view.length) {
      view.forEach((o) => {
        try {
          list.appendChild(makeCard(o));
        } catch (e) {
          console.error("order card render failed", e, o);
        }
      });
    } else {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent =
        mode === "done"
          ? window.GYXI18N.t("memberStateSyncCopy008")
          : window.GYXI18N.t("memberStateSyncCopy009");
      list.appendChild(empty);
    }
    publish();
  }
  async function refresh() {
    if (busy) return;
    busy = true;
    try {
      if (!user) user = await window.gyxGetVerifiedUser?.();
      if (!user) return;
      const previous = new Map(
        rows.map((o) => [String(o.id), String(o.status || "")]),
      );
      const r = await db
        .from("orders")
        .select(
          "id,order_no,product_id,product_name,payable_amount,currency,network,payment_method,status,customer_question,matched_answer_title,answer_id,delivery_downloaded_at,created_at,updated_at,hidden_by_user",
        )
        .eq("user_id", user.id)
        .eq("hidden_by_user", false)
        .in("status", ["checking", "paid", "delivered", "completed"])
        .order("created_at", { ascending: false })
        .limit(100);
      if (r.error) {
        console.error("load member orders", r.error);
        return;
      }
      const next = (r.data || []).filter((o) => bucket(o) !== "other");
      const newlyDone = next.find(
        (o) =>
          bucket(o) === "done" &&
          ["checking", "paid"].includes(previous.get(String(o.id)) || ""),
      );
      rows = next;
      render();
      if (newlyDone) notifyDownload(newlyDone);
    } finally {
      busy = false;
    }
  }
  function schedule(ms = 40) {
    clearTimeout(timer);
    timer = setTimeout(refresh, ms);
  }
  function init() {
    makeTabs();
    refresh();
    $("refreshOrdersButton")?.addEventListener("click", () => schedule(0));
    document.addEventListener("member:opened", (e) => {
      if (
        e.target?.closest?.("#orders") ||
        e.target?.parentElement?.id === "orders"
      )
        render();
    });
    window.addEventListener("gyx:orders-changed", () => schedule(0));
    window.addEventListener("gyx:languagechange", render);
  }
  document.readyState === "loading"
    ? document.addEventListener("DOMContentLoaded", init, { once: true })
    : init();
})();
