(() => {
  "use strict";
  const I18N = window.GYXI18N,
    tr = (key, vars) => I18N.t(key, vars),
    dateLocale = () =>
      I18N.locale === "zh" ? "zh-CN" : I18N.locale === "km" ? "km-KH" : "en";
  if (window.__GYX_ADMIN_SECURITY_CENTER__) return;
  window.__GYX_ADMIN_SECURITY_CENTER__ = 1;
  const $ = (s) => document.querySelector(s),
    $$ = (s) => Array.from(document.querySelectorAll(s));
  const FN =
    "https://afzcohtnljnmucrkgcaz.supabase.co/functions/v1/admin-security-monitor";
  const OFN =
    "https://afzcohtnljnmucrkgcaz.supabase.co/functions/v1/admin-security-outbox-status";
  const esc = (v) =>
    String(v ?? "—").replace(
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
  async function authCall(url) {
    const { data } = await window.gyxSupabase.auth.getSession();
    const token = data?.session?.access_token;
    if (!token) throw new Error(tr("adminAuto145"));
    const r = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: "Bearer " + token,
      },
      body: "{}",
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error)
      throw new Error(j.message || j.error || tr("adminAuto538"));
    return j.data || {};
  }
  const call = () => authCall(FN),
    callOutbox = () => authCall(OFN);
  function style() {
    if ($("#gyxSecurityCenterStyle")) return;
    const s = document.createElement("style");
    s.id = "gyxSecurityCenterStyle";
    s.textContent = `
.gyx-sec-top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px;border-radius:15px;margin-bottom:14px}.gyx-sec-top.ok{background:#ecfdf3;color:#067647}.gyx-sec-top.medium{background:#fffaeb;color:#b54708}.gyx-sec-top.high{background:#fef3f2;color:#b42318}.gyx-sec-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:14px 0}.gyx-sec-card{border:1px solid #e2e8f0;border-radius:14px;padding:14px;background:#fff}.gyx-sec-card span{display:block;color:#667085;font-size:12px;font-weight:800}.gyx-sec-card strong{display:block;margin-top:7px;font-size:24px}.gyx-sec-section{margin-top:18px}.gyx-sec-section h3{margin:0 0 10px}.gyx-sec-row{padding:12px 13px;border:1px solid #e2e8f0;border-radius:12px;margin-bottom:8px;background:#fff}.gyx-sec-row b{display:block}.gyx-sec-row small{display:block;margin-top:5px;color:#667085;line-height:1.55}.gyx-sec-alert-high{border-color:#f3b7b1;background:#fff7f6}.gyx-sec-alert-medium{border-color:#f5d78e;background:#fffcf2}.gyx-sec-note{padding:12px 14px;border:1px solid #dce8fb;border-radius:12px;background:#f8fbff;color:#475467;line-height:1.7;font-size:13px}.gyx-sec-history{display:grid;gap:8px}.gyx-sec-history-item{display:grid;grid-template-columns:92px minmax(0,1fr) auto;gap:10px;align-items:start;padding:11px 12px;border:1px solid #e2e8f0;border-radius:12px;background:#fff}.gyx-sec-history-item strong{font-size:13px}.gyx-sec-history-item span{font-size:13px;color:#475467}.gyx-sec-history-item small{font-size:12px;color:#98a2b3;white-space:nowrap}@media(max-width:900px){.gyx-sec-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:560px){.gyx-sec-grid{grid-template-columns:1fr 1fr}.gyx-sec-top{align-items:flex-start;flex-direction:column}.gyx-sec-history-item{grid-template-columns:1fr}.gyx-sec-history-item small{white-space:normal}}
`;
    document.head.appendChild(s);
  }
  function add() {
    if ($("#securityMonitorPanel")) return;
    style();
    const groups = $$(".admin-nav-group");
    const sys =
      groups.find((g) =>
        g
          .querySelector(".admin-nav-title")
          ?.textContent.includes(tr("adminAuto539")),
      ) || groups.at(-1);
    const wrap = sys?.querySelector(".admin-nav-group-buttons");
    const main = $(".admin-card-v2");
    if (!wrap || !main) return;
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.securityMonitor = "1";
    b.textContent = tr("adminAuto540");
    wrap.insertBefore(b, wrap.firstChild);
    const sec = document.createElement("section");
    sec.id = "securityMonitorPanel";
    sec.className = "admin-panel-v2 hidden";
    sec.innerHTML = tr("adminAuto541");
    main.appendChild(sec);
    b.onclick = () => show();
    document.addEventListener(
      "click",
      (e) => {
        const x = e.target.closest?.(".admin-nav-v2 button");
        if (x && !x.dataset.securityMonitor) b.classList.remove("active");
      },
      true,
    );
  }
  function show() {
    $$(".admin-panel-v2").forEach((x) => x.classList.add("hidden"));
    $("#securityMonitorPanel")?.classList.remove("hidden");
    $$(".admin-nav-v2 button").forEach((x) => x.classList.remove("active"));
    $("[data-security-monitor]")?.classList.add("active");
    render();
  }
  function topRows(rows, label) {
    return (
      (rows || [])
        .map(
          (x) =>
            `<div class="gyx-sec-row"><b>${esc(label)}：${esc(x.value)}${tr("adminAuto542")}${esc(x.count)}${tr("adminAuto543")}`,
        )
        .join("") || tr("adminAuto544")
    );
  }
  function alertHistory(rows) {
    return (
      (rows || [])
        .map(
          (x) =>
            `<div class="gyx-sec-history-item"><strong>${x.level === "high" ? tr("adminAuto545") : tr("adminAuto546")} · ${esc(x.alert_type)}</strong><span>${esc(x.detail)}${tr("adminAuto547")}${esc(x.occurrence_count || 1)}${tr("adminAuto548")}${esc(new Date(x.first_seen_at).toLocaleString(dateLocale()))}${tr("adminAuto549")}${esc(new Date(x.last_seen_at).toLocaleString(dateLocale()))}</small></span><small>${esc(new Date(x.last_seen_at).toLocaleDateString(dateLocale()))}</small></div>`,
        )
        .join("") || tr("adminAuto550")
    );
  }
  function snapshotHistory(rows) {
    return (
      (rows || [])
        .slice(0, 10)
        .map(
          (x) =>
            `<div class="gyx-sec-history-item"><strong>${x.overall === "high" ? tr("adminAuto545") : x.overall === "medium" ? tr("adminAuto546") : tr("adminAuto223")}${tr("adminAuto551")}${esc(x.counts?.login_1h || 0)}${tr("adminAuto552")}${esc(x.counts?.registration_1h || 0)}${tr("adminAuto553")}${esc(x.counts?.support_1h || 0)}${tr("adminAuto554")}${esc(x.counts?.orders_1h || 0)}${tr("adminAuto555")}${esc(x.counts?.payment_submissions_1h || 0)}</span><small>${esc(new Date(x.checked_at).toLocaleString(dateLocale()))}</small></div>`,
        )
        .join("") || tr("adminAuto556")
    );
  }
  function outboxHistory(rows) {
    return (
      (rows || [])
        .map(
          (x) =>
            `<div class="gyx-sec-history-item"><strong>${x.level === "high" ? tr("adminAuto545") : tr("adminAuto546")} · ${esc(x.status)}</strong><span>${esc(x.alert_type)}：${esc(x.message)}${tr("adminAuto557")}${esc(x.attempts || 0)}${tr("adminAuto558")}${esc(new Date(x.updated_at || x.created_at).toLocaleString(dateLocale()))}</small></span><small>#${esc(x.id)}</small></div>`,
        )
        .join("") || tr("adminAuto559")
    );
  }
  async function render() {
    const box = $("#securityMonitorBody");
    if (!box) return;
    box.className = "loading";
    box.textContent = tr("adminAuto560");
    try {
      const [d, o] = await Promise.all([
          call(),
          callOutbox().catch(() => ({ pending: 0, recent: [] })),
        ]),
        c = d.counts || {},
        level = d.overall || "ok";
      const title =
        level === "high"
          ? tr("adminAuto561")
          : level === "medium"
            ? tr("adminAuto562")
            : tr("adminAuto563");
      const alerts =
        (d.alerts || [])
          .map(
            (a) =>
              `<div class="gyx-sec-row gyx-sec-alert-${esc(a.level)}"><b>${a.level === "high" ? tr("adminAuto545") : tr("adminAuto546")}</b><small>${esc(a.detail)}</small></div>`,
          )
          .join("") || tr("adminAuto564");
      box.className = "";
      box.innerHTML = `<div class="gyx-sec-top ${esc(level)}"><div><b>${esc(title)}${tr("adminAuto565")}${esc(new Date(d.checked_at).toLocaleString(dateLocale()))}${tr("adminAuto566")}${esc(o.pending || 0)}${tr("adminAuto567")}${esc(c.login_1h || 0)}${tr("adminAuto568")}${esc(c.registration_1h || 0)}${tr("adminAuto569")}${esc(c.support_1h || 0)}${tr("adminAuto570")}${esc(c.orders_1h || 0)}${tr("adminAuto571")}${esc(c.payment_submissions_1h || 0)}${tr("adminAuto572")}${esc(c.admin_actions_24h || 0)}${tr("adminAuto573")}${esc(c.login_24h || 0)}${tr("adminAuto574")}${alerts}${tr("adminAuto575")}${outboxHistory(o.recent)}${tr("adminAuto576")}${alertHistory(d.alert_history)}${tr("adminAuto577")}${snapshotHistory(d.history)}${tr("adminAuto578")}${topRows(d.top?.login_ip, "IP")}${tr("adminAuto579")}${topRows(d.top?.registration, tr("adminAuto580"))}${tr("adminAuto581")}${topRows(d.top?.support, tr("adminAuto580"))}</div>`;
      $("#securityMonitorRefresh").onclick = render;
    } catch (e) {
      box.className = "empty";
      box.textContent = e.message;
    }
  }
  function init() {
    add();
  }
  document.readyState === "loading"
    ? document.addEventListener("DOMContentLoaded", init, { once: true })
    : init();
})();
