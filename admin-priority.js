(() => {
  "use strict";
  const I18N = window.GYXI18N,
    tr = (key, vars) => I18N.t(key, vars),
    dateLocale = () =>
      I18N.locale === "zh" ? "zh-CN" : I18N.locale === "km" ? "km-KH" : "en";
  const $ = (s) => document.querySelector(s),
    E = (v) =>
      String(v ?? "").replace(
        /[&<>"']/g,
        (m) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
          })[m],
      );
  let pollTimer = 0,
    actionBusy = false,
    activeMethod = "all",
    ready = false,
    seenIds = new Set();
  async function sess() {
    const { data } = await window.gyxSupabase.auth.getSession();
    if (!data?.session) throw new Error(tr("adminAuto145"));
    return data.session;
  }
  async function api(body) {
    const s = await sess(),
      r = await fetch(
        "https://afzcohtnljnmucrkgcaz.supabase.co/functions/v1/admin-priority-ops",
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            authorization: "Bearer " + s.access_token,
          },
          body: JSON.stringify(body),
        },
      ),
      j = await r.json().catch(() => ({}));
    if (!r.ok || j.error)
      throw new Error(j.message || j.error || tr("adminAuto146"));
    return j;
  }
  function sourceName(r) {
    const s = r.source_module || r.source_type || "";
    if (
      s === "business_growth" ||
      String(r.product_id || "").startsWith("business-growth-")
    )
      return tr("product.business-growth.name");
    if (s === "search" || r.customer_question) return tr("adminAuto147");
    if (s === "fixed") return tr("fixedPlans");
    if (s === "freezone") return tr("navFreeZone");
    return tr("adminAuto148");
  }
  function label(m) {
    return m === "usdt"
      ? "USDT"
      : m === "wechat"
        ? tr("adminAuto149")
        : m === "alipay"
          ? tr("adminAuto150")
          : m === "bank"
            ? tr("adminAuto151")
            : tr("adminAuto152");
  }
  function style() {
    if ($("#priorityAdminStyle")) return;
    const x = document.createElement("style");
    x.id = "priorityAdminStyle";
    x.textContent =
      ".priority-wrap{margin:0 0 14px}.priority-title{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:11px 0 8px}.priority-title h2{margin:0;font-size:18px}.priority-cards,.activity-cards{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}.priority-card,.activity-card{border:1px solid #dfe6f0;background:#fff;border-radius:13px;padding:11px;text-align:left;min-height:76px}.priority-card{cursor:pointer}.priority-card b,.activity-card b{display:block;font-size:12px;color:#667085}.priority-card strong,.activity-card strong{display:block;font-size:23px;margin-top:5px;color:#101828}.priority-card.active{border:2px solid #7c3aed;background:#f7f2ff}.priority-list{margin-top:9px;border:1px solid #e2e8f0;border-radius:13px;overflow:hidden}.priority-row{padding:12px;border-bottom:1px solid #edf1f6;background:#fff}.priority-row:last-child{border-bottom:0}.priority-method{font-weight:900;font-size:15px}.priority-meta{font-size:12px;color:#667085;line-height:1.65;margin-top:4px;word-break:break-all}.priority-actions{display:flex;gap:7px;flex-wrap:wrap;margin-top:8px}.priority-approve,.priority-reject,.priority-refresh{border-radius:9px;padding:8px 10px;font-weight:800}.priority-approve{background:#16a34a;color:#fff;border:0}.priority-reject{background:#fff1f0;color:#b42318;border:1px solid #fecaca}.priority-refresh{background:#eef4ff;color:#1767e8;border:1px solid #cfe0ff}.priority-auto-note{margin-top:7px;padding:7px 9px;border-radius:9px;background:#f6f8fb;color:#475467;font-size:11px;font-weight:800}.priority-action-msg{margin-top:7px;font-size:12px;font-weight:800;color:#475467}.priority-action-msg.ok{color:#15803d}.priority-action-msg.err{color:#b42318}.source-strip{display:flex;gap:6px;overflow:auto;padding-bottom:2px}.source-pill{flex:0 0 auto;padding:7px 9px;border:1px solid #dfe6f0;border-radius:10px;background:#fff;font-size:12px}.source-pill b{font-size:16px;margin-left:4px}.priority-alert{position:fixed;z-index:2147483646;left:50%;top:calc(env(safe-area-inset-top,0px) + 12px);transform:translateX(-50%);width:min(620px,calc(100% - 24px));padding:12px 14px;border-radius:12px;background:#ef4444;color:#fff;box-shadow:0 12px 32px rgba(239,68,68,.28);font-weight:900;font-size:15px;text-align:center}.priority-confirm-mask{position:fixed;inset:0;z-index:10000;background:rgba(15,23,42,.52);display:flex;align-items:center;justify-content:center;padding:18px}.priority-confirm-card{width:min(520px,100%);background:#fff;border-radius:20px;padding:22px;box-shadow:0 18px 60px rgba(15,23,42,.25)}.priority-confirm-card h3{margin:0;font-size:22px;color:#101828}.priority-confirm-card p{margin:12px 0 0;font-size:17px;line-height:1.6;color:#344054}.priority-confirm-actions{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:22px}.priority-confirm-actions button{min-height:58px;border-radius:14px;font-size:18px;font-weight:900}.priority-confirm-cancel{background:#f2f4f7;color:#344054;border:1px solid #d0d5dd}.priority-confirm-ok{background:#16a34a;color:#fff;border:0}@media(max-width:780px){.priority-wrap{margin-bottom:8px}.priority-title{margin:8px 0 6px}.priority-title h2{font-size:17px}.priority-cards,.activity-cards{display:flex;gap:6px;overflow-x:auto;padding-bottom:3px;scrollbar-width:none;-webkit-overflow-scrolling:touch}.priority-cards::-webkit-scrollbar,.activity-cards::-webkit-scrollbar{display:none}.priority-card,.activity-card{flex:0 0 112px;min-height:62px;padding:8px 9px;border-radius:10px}.priority-card b,.activity-card b{font-size:10px;white-space:nowrap}.priority-card strong,.activity-card strong{font-size:20px;margin-top:2px}.source-strip{gap:5px}.source-pill{padding:6px 8px;font-size:11px}.source-pill b{font-size:15px}.priority-list{margin-top:6px}.priority-row{padding:10px}.priority-method{font-size:14px}.priority-meta{font-size:11px;line-height:1.55}.priority-confirm-mask{align-items:flex-end;padding:0}.priority-confirm-card{width:100%;border-radius:22px 22px 0 0;padding:22px 18px calc(22px + env(safe-area-inset-bottom,0px))}.priority-confirm-actions{grid-template-columns:1fr;gap:10px}.priority-confirm-actions button{width:100%;min-height:62px;font-size:19px}.priority-confirm-ok{order:-1}}";
    document.head.appendChild(x);
  }
  function renderRows(rows) {
    const box = $("#priorityManualList");
    if (!box) return;
    const filtered =
      activeMethod === "all"
        ? rows
        : rows.filter((r) => r.method === activeMethod);
    if (!filtered.length) {
      box.innerHTML =
        tr("adminAuto153") +
        (activeMethod === "all"
          ? tr("adminAuto154")
          : label(activeMethod) + tr("adminAuto154")) +
        "</div>";
      return;
    }
    box.innerHTML = filtered
      .map((r) => {
        const manual =
          ["wechat", "alipay", "bank"].includes(r.method) &&
          r.manual_submission;
        const amount =
          r.method === "usdt"
            ? E(r.quote_amount) + " " + E(r.quote_currency || "USDT")
            : "¥" + E(r.quote_amount) + " " + E(r.quote_currency || "");
        return (
          '<div class="priority-row" data-order-id="' +
          E(r.order_id) +
          '"><div class="priority-method">🔴 ' +
          label(r.method) +
          tr("adminAuto155") +
          E(sourceName(r)) +
          "</b>" +
          (r.source_case_id ? tr("adminAuto156") + E(r.source_case_id) : "") +
          tr("adminAuto157") +
          E(r.order_no) +
          tr("adminAuto158") +
          E(r.customer_name) +
          " · " +
          E(r.customer_email) +
          tr("adminAuto159") +
          E(r.product_name) +
          tr("adminAuto160") +
          amount +
          "</b>" +
          (r.reference ? tr("adminAuto161") + E(r.reference) : "") +
          tr("adminAuto162") +
          E(r.created_at ? new Date(r.created_at).toLocaleString() : "—") +
          (r.submission_created_at
            ? tr("adminAuto163") +
              E(new Date(r.submission_created_at).toLocaleString())
            : "") +
          (r.customer_question
            ? tr("adminAuto164") + E(r.customer_question)
            : "") +
          (r.matched_answer_title
            ? tr("adminAuto165") + E(r.matched_answer_title)
            : "") +
          "</div>" +
          (manual
            ? '<div class="priority-actions"><button type="button" class="priority-approve" data-papprove="' +
              E(r.order_id) +
              '" data-method="' +
              E(r.method) +
              '" data-amount="' +
              E(r.quote_amount) +
              tr("adminAuto166") +
              E(r.order_id) +
              tr("adminAuto167")
            : '<div class="priority-auto-note">' +
              (r.method === "usdt" ? tr("adminAuto168") : tr("adminAuto169")) +
              "</div>") +
          '<div class="priority-action-msg" aria-live="polite"></div></div>'
        );
      })
      .join("");
  }
  function actionMsg(btn, text, kind = "") {
    const row = btn.closest(".priority-row"),
      msg = row?.querySelector(".priority-action-msg");
    if (msg) {
      msg.className = "priority-action-msg " + kind;
      msg.textContent = text;
    }
  }
  function confirmPayment(method, amount) {
    return new Promise((resolve) => {
      document.getElementById("priorityConfirmMask")?.remove();
      const mask = document.createElement("div");
      mask.id = "priorityConfirmMask";
      mask.className = "priority-confirm-mask";
      mask.innerHTML =
        tr("adminAuto170") +
        E(label(method)) +
        tr("adminAuto171") +
        E(amount) +
        tr("adminAuto172");
      document.body.appendChild(mask);
      const done = (v) => {
        mask.remove();
        resolve(v);
      };
      mask.querySelector(".priority-confirm-cancel").onclick = () =>
        done(false);
      mask.querySelector(".priority-confirm-ok").onclick = () => done(true);
      mask.addEventListener("click", (e) => {
        if (e.target === mask) done(false);
      });
    });
  }
  async function approve(btn) {
    if (actionBusy) return;
    const orderId = String(btn.dataset.papprove || "").trim();
    if (!/^\d+$/.test(orderId)) return;
    if (!(await confirmPayment(btn.dataset.method, btn.dataset.amount))) return;
    actionBusy = true;
    btn.disabled = true;
    actionMsg(btn, tr("adminAuto173"));
    try {
      await api({ action: "approve", order_id: Number(orderId) });
      actionMsg(btn, tr("adminAuto174"), "ok");
      await refresh(true);
    } catch (e) {
      actionMsg(btn, e.message || tr("adminAuto175"), "err");
      alert(e.message || tr("adminAuto175"));
    } finally {
      actionBusy = false;
      btn.disabled = false;
    }
  }
  async function reject(btn) {
    if (actionBusy) return;
    const orderId = String(btn.dataset.preject || "").trim();
    if (!/^\d+$/.test(orderId)) return;
    const reason = prompt(tr("adminAuto176"), tr("adminAuto177"));
    if (reason === null) return;
    actionBusy = true;
    btn.disabled = true;
    try {
      await api({ action: "reject", order_id: Number(orderId) });
      await refresh(true);
    } catch (e) {
      alert(e.message || tr("adminAuto178"));
    } finally {
      actionBusy = false;
      btn.disabled = false;
    }
  }
  function bindActions() {
    if (document.documentElement.dataset.priorityDelegated === "1") return;
    document.documentElement.dataset.priorityDelegated = "1";
    document.addEventListener(
      "click",
      (e) => {
        const a = e.target.closest?.("[data-papprove]");
        if (a) {
          e.preventDefault();
          e.stopPropagation();
          approve(a);
          return;
        }
        const r = e.target.closest?.("[data-preject]");
        if (r) {
          e.preventDefault();
          e.stopPropagation();
          reject(r);
          return;
        }
        const f = e.target.closest?.("[data-method-filter]");
        if (f) {
          activeMethod = f.dataset.methodFilter || "all";
          document
            .querySelectorAll("[data-method-filter]")
            .forEach((x) =>
              x.classList.toggle(
                "active",
                x.dataset.methodFilter === activeMethod,
              ),
            );
          renderRows(window.__gyxCheckingRows || []);
        }
      },
      true,
    );
  }
  function renderActivity(x) {
    const date = $("#activityDate");
    if (date) date.textContent = x.date || tr("adminAuto179");
    [
      ["orders", x.today_orders],
      ["paid", x.today_paid],
      ["delivered", x.today_delivered],
      ["reviewed", x.today_reviewed],
      ["checking", x.checking_orders],
    ].forEach(([k, v]) => {
      const e = $('[data-activity="' + k + '"]');
      if (e) e.textContent = v ?? 0;
    });
    const s = $("#sourceStats");
    if (s) {
      const names = {
        business_growth: tr("product.business-growth.name"),
        search: tr("adminAuto147"),
        fixed: tr("fixedPlans"),
        freezone: tr("navFreeZone"),
        legacy_or_search: tr("adminAuto180"),
        legacy_or_other: tr("adminAuto148"),
      };
      s.innerHTML =
        Object.entries(x.source_counts || {})
          .map(
            ([k, v]) =>
              '<div class="source-pill">' +
              E(names[k] || k) +
              "<b>" +
              E(v) +
              "</b></div>",
          )
          .join("") || tr("adminAuto181");
    }
  }
  function alertNew(rows) {
    const ids = new Set(rows.map((r) => String(r.order_id)));
    if (!ready) {
      seenIds = ids;
      ready = true;
      return;
    }
    const fresh = rows.filter((r) => !seenIds.has(String(r.order_id)));
    seenIds = ids;
    if (!fresh.length) return;
    document.getElementById("priorityNewAlert")?.remove();
    const by = {};
    fresh.forEach((r) => (by[r.method] = (by[r.method] || 0) + 1));
    const text =
      tr("adminAuto182") +
      Object.entries(by)
        .map(([k, v]) => label(k) + " " + v + tr("adminAuto183"))
        .join("，");
    const d = document.createElement("div");
    d.id = "priorityNewAlert";
    d.className = "priority-alert";
    d.textContent = text;
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 9000);
    try {
      navigator.vibrate?.([220, 120, 220]);
    } catch (e) { window.gyxWarn?.(e); }
    try {
      document.title = "🔴 " + fresh.length + tr("adminAuto184");
    } catch (e) { window.gyxWarn?.(e); }
  }
  async function refresh(silent = false) {
    if (document.hidden) return;
    try {
      const [d, l] = await Promise.all([
          api({ action: "dashboard" }),
          api({ action: "manual_list" }),
        ]),
        x = d.data || {},
        rows = l.data || [];
      [
        ["usdt", x.usdt],
        ["wechat", x.wechat],
        ["alipay", x.alipay],
        ["bank", x.bank],
        ["tbd", x.tbd],
      ].forEach(([k, v]) => {
        const el = $('[data-priority="' + k + '"]');
        if (el) el.textContent = v ?? 0;
      });
      renderActivity(x);
      window.__gyxCheckingRows = rows;
      renderRows(rows);
      alertNew(rows);
      if (!rows.length) document.title = tr("adminAuto185");
    } catch (e) {
      if (!silent) {
        const b = $("#priorityManualList");
        if (b)
          b.innerHTML = '<div class="priority-row">' + E(e.message) + "</div>";
      }
    }
  }
  function install() {
    if ($("#priorityAdminCenter")) return;
    style();
    bindActions();
    const dash = $("#dashboardPanel");
    if (!dash) return;
    const wrap = document.createElement("div");
    wrap.id = "priorityAdminCenter";
    wrap.className = "priority-wrap";
    wrap.innerHTML = tr("adminAuto186");
    dash.prepend(wrap);
    $("#priorityRefresh").onclick = () => refresh(false);
    refresh(false);
    pollTimer = setInterval(() => refresh(true), 8000);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && pollTimer) {
      clearInterval(pollTimer);
      pollTimer = 0;
    } else if (!document.hidden && !pollTimer) {
      refresh(false);
      pollTimer = setInterval(() => refresh(true), 8000);
    }
  });
  window.addEventListener("focus", () => refresh(true));
  if (document.readyState === "loading")
    document.addEventListener(
      "DOMContentLoaded",
      () => setTimeout(install, 100),
      { once: true },
    );
  else setTimeout(install, 100);
})();
