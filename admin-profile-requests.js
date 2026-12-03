(() => {
  "use strict";
  const I18N = window.GYXI18N,
    tr = (key, vars) => I18N.t(key, vars),
    db = window.gyxSupabase;
  if (!db) return;
  const $ = (s) => document.querySelector(s),
    $$ = (s) => Array.from(document.querySelectorAll(s));
  const esc = (v) =>
    String(v ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  let rows = [],
    pollTimer = 0,
    busy = false;
  function toast(s) {
    const d = document.createElement("div");
    d.className = "toast";
    d.textContent = s;
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 2400);
  }
  async function invoke(body) {
    const { data } = await db.auth.getSession();
    const token = data?.session?.access_token;
    if (!token) throw new Error(tr("adminAuto145"));
    const r = await fetch(
      "https://afzcohtnljnmucrkgcaz.supabase.co/functions/v1/admin_profile_review",
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: "Bearer " + token,
        },
        body: JSON.stringify(body),
      },
    );
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error)
      throw new Error(j.error || j.message || tr("adminAuto233"));
    return j;
  }
  function label(k) {
    return (
      {
        display_name: tr("name"),
        phone: tr("phone"),
        wechat: tr("adminAuto149"),
        telegram: "Telegram",
        whatsapp: "WhatsApp",
        locale: tr("languageMenu"),
        email: tr("adminAuto234"),
      }[k] || k
    );
  }
  function changes(r) {
    const c = { ...(r.requested_changes || {}) };
    if (r.requested_email) c.email = r.requested_email;
    return c;
  }
  function fmt(v) {
    if (!v) return "—";
    try {
      return new Date(v).toLocaleString();
    } catch {
      return String(v);
    }
  }
  function panelVisible() {
    const p = $("#profileRequestsPanel");
    return !!p && !p.classList.contains("hidden") && !document.hidden;
  }
  function addStyle() {
    if ($("#gyxProfileReviewStyle")) return;
    const st = document.createElement("style");
    st.id = "gyxProfileReviewStyle";
    st.textContent = `
.profile-review-list{display:grid;gap:8px}.profile-review-card{border:1px solid #e2e8f0;border-radius:12px;background:#fff;padding:10px}.profile-review-head{display:flex;justify-content:space-between;gap:8px}.profile-review-head b{font-size:12px;word-break:break-all}.profile-review-head small{font-size:10px;color:#667085;white-space:nowrap}.profile-review-raw{margin-top:6px;font-size:10px;color:#667085;line-height:1.45;word-break:break-word}.profile-review-changes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin-top:7px}.profile-review-change{padding:6px;border-radius:8px;background:#f8fafc;font-size:10px;line-height:1.35;word-break:break-word}.profile-review-change b{display:block;color:#344054}.profile-review-actions{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}.profile-review-actions button{min-height:38px;border-radius:9px;font-size:11px;font-weight:900}.profile-review-actions .approve{border:0;background:#1767e8;color:#fff}.profile-review-actions .reject{border:1px solid #f2c4c0;background:#fff5f4;color:#b42318}@media(max-width:430px){.profile-review-changes{grid-template-columns:1fr}.profile-review-card{padding:8px}.profile-review-actions button{min-height:40px}}
`;
    document.head.appendChild(st);
  }
  function inject() {
    const nav = $(".admin-nav-v2"),
      main = $(".admin-card-v2");
    if (!nav || !main) return;
    addStyle();
    let b = $('[data-panel="profileRequests"]');
    if (!b) {
      b = document.createElement("button");
      b.type = "button";
      b.dataset.panel = "profileRequests";
      b.textContent = tr("adminAuto235");
      const memberBtn =
        $("[data-admin-members-nav]") ||
        $("[data-member-security-nav]") ||
        $('[data-panel="members"]');
      if (memberBtn) memberBtn.insertAdjacentElement("afterend", b);
      else nav.querySelector(".admin-nav-group-buttons")?.appendChild(b);
    }
    let s = $("#profileRequestsPanel");
    if (!s) {
      s = document.createElement("section");
      s.id = "profileRequestsPanel";
      s.className = "admin-panel-v2 hidden";
      s.innerHTML = `<div class="admin-section-title"><h2>${esc(tr("adminAuto235"))}</h2></div><div class="panel-tools"><button id="profileRequestsRefresh" class="refresh-btn" type="button">${esc(tr("refresh"))}</button></div><div id="profileRequestsBody" class="loading">${esc(tr("adminAuto237"))}</div>`;
      main.appendChild(s);
    }
    b.onclick = () => show();
    $("#profileRequestsRefresh").onclick = () => load();
    if (location.hash === "#profileRequests") show();
  }
  function show() {
    const s = $("#profileRequestsPanel"),
      b = $('[data-panel="profileRequests"]');
    $$(".admin-panel-v2").forEach((x) => x.classList.add("hidden"));
    s?.classList.remove("hidden");
    $$(".admin-nav-v2 button").forEach((x) =>
      x.classList.toggle("active", x === b),
    );
    try {
      history.replaceState(null, "", "#profileRequests");
    } catch (e) { window.gyxWarn?.(e); }
    load();
    startPolling();
  }
  async function load() {
    if (document.hidden) return;
    const box = $("#profileRequestsBody");
    if (!box) return;
    box.className = "loading";
    box.textContent = tr("adminAuto237");
    try {
      const j = await invoke({ action: "list" });
      rows = (j.data || []).filter((x) => x.status === "pending");
    } catch (e) {
      box.className = "empty";
      box.textContent = tr("adminAuto238") + (e.message || "");
      return;
    }
    if (!rows.length) {
      box.className = "empty";
      box.textContent = tr("adminAuto239");
      return;
    }
    box.className = "";
    box.innerHTML = `<div class="profile-review-list">${rows
      .map((x, i) => {
        const items =
          Object.entries(changes(x))
            .map(
              ([k, v]) =>
                `<div class="profile-review-change"><b>${esc(label(k))}</b>${esc(v)}</div>`,
            )
            .join("") ||
          `<div class="profile-review-change">${esc(tr("adminAuto241"))}</div>`;
        return `<article class="profile-review-card"><div class="profile-review-head"><b>${esc(x.user_id)}</b><small>${esc(fmt(x.created_at))}</small></div><div class="profile-review-raw">${esc(x.raw_request || "")}</div><div class="profile-review-changes">${items}</div><div class="profile-review-actions"><button class="approve" type="button" data-profile-approve="${i}">通过</button><button class="reject" type="button" data-profile-reject="${i}">拒绝</button></div></article>`;
      })
      .join("")}</div>`;
    wire(box);
  }
  function wire(box) {
    box
      .querySelectorAll("[data-profile-approve]")
      .forEach(
        (b) =>
          (b.onclick = () =>
            review(Number(b.dataset.profileApprove), "approve")),
      );
    box
      .querySelectorAll("[data-profile-reject]")
      .forEach(
        (b) =>
          (b.onclick = () => review(Number(b.dataset.profileReject), "reject")),
      );
  }
  async function review(i, action) {
    if (busy) return;
    const r = rows[i];
    if (!r) return;
    const ok = confirm(
      action === "approve"
        ? "确认通过这条资料修改申请？"
        : "确认拒绝这条资料修改申请？",
    );
    if (!ok) return;
    busy = true;
    try {
      await invoke({ request_id: r.id, action });
      toast(action === "approve" ? "审核已通过" : "审核已拒绝");
      await load();
      document
        .querySelector(
          '[data-admin-members-refresh],[data-member-security-refresh],[data-refresh="members"]',
        )
        ?.click();
    } catch (e) {
      alert(e.message || tr("adminAuto233"));
    } finally {
      busy = false;
    }
  }
  function stopPolling() {
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = 0;
    }
  }
  function startPolling() {
    stopPolling();
    if (!panelVisible()) return;
    pollTimer = setInterval(() => {
      if (panelVisible()) load();
      else stopPolling();
    }, 30000);
  }
  function lifecycle() {
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopPolling();
      else if (panelVisible()) {
        load();
        startPolling();
      }
    });
    window.addEventListener("pagehide", stopPolling, { passive: true });
    window.addEventListener(
      "pageshow",
      () => {
        if (panelVisible()) {
          load();
          startPolling();
        }
      },
      { passive: true },
    );
    window.addEventListener("hashchange", () => {
      if (location.hash === "#profileRequests") show();
    });
  }
  function init() {
    inject();
    lifecycle();
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else setTimeout(init, 0);
})();
