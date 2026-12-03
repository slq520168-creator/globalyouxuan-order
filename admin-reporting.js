(() => {
  "use strict";
  const I18N = window.GYXI18N,
    tr = (key, vars) => I18N.t(key, vars),
    dateLocale = () =>
      I18N.locale === "zh" ? "zh-CN" : I18N.locale === "km" ? "km-KH" : "en";
  const $ = (s) => document.querySelector(s),
    $$ = (s) => Array.from(document.querySelectorAll(s));
  const FN =
    "https://afzcohtnljnmucrkgcaz.supabase.co/functions/v1/admin-reporting";
  const VIEWS_FN =
    "https://afzcohtnljnmucrkgcaz.supabase.co/functions/v1/admin-daily-views";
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
  const fmtNum = (n) =>
    Number(n || 0).toLocaleString("zh-CN", { maximumFractionDigits: 2 });
  const nowCN = () =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Shanghai",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  async function request(url, body) {
    const { data } = await window.gyxSupabase.auth.getSession();
    const token = data?.session?.access_token;
    if (!token) throw new Error(tr("adminAuto145"));
    const r = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: "Bearer " + token,
      },
      body: JSON.stringify(body),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error)
      throw new Error(j.message || j.error || tr("adminAuto447"));
    return j;
  }
  const call = (body) => request(FN, body);
  const callViews = (body) => request(VIEWS_FN, body);
  function style() {
    if ($("#adminReportingStyle")) return;
    const s = document.createElement("style");
    s.id = "adminReportingStyle";
    s.textContent = `
.report-toolbar{display:flex;gap:9px;flex-wrap:wrap;align-items:center;margin-bottom:18px}.report-toolbar input,.report-toolbar select{min-height:44px;border:1px solid #d9e1ec;border-radius:11px;padding:9px 12px;background:#fff;color:#172033;font-size:14px}.report-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:20px}.report-card{border:1px solid #e2e8f0;border-radius:16px;background:#fff;padding:17px;min-height:105px}.report-card span{display:block;color:#667085;font-size:13px;font-weight:800}.report-card strong{display:block;margin-top:8px;font-size:28px;line-height:1.15;color:#101828}.report-card small{display:block;margin-top:6px;color:#98a2b3;font-size:12px}.report-section{margin-top:20px}.report-section h3{margin:0 0 11px;font-size:18px}.report-channel-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.report-channel{border:1px solid #e2e8f0;border-radius:14px;padding:14px;background:#f8fafc}.report-channel b{font-size:15px}.report-channel div{margin-top:7px;color:#475467;line-height:1.8;font-size:13px}.report-list{display:grid;gap:10px}.report-row{border:1px solid #e2e8f0;border-radius:14px;background:#fff;padding:14px}.report-row-head{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}.report-row-title{font-weight:900;color:#101828}.report-row-meta{margin-top:7px;color:#667085;font-size:13px;line-height:1.75;word-break:break-word}.health-top{display:flex;align-items:center;gap:12px;padding:16px;border-radius:15px;margin-bottom:14px}.health-top.ok{background:#ecfdf3;color:#067647}.health-top.warn{background:#fffaeb;color:#b54708}.health-top.error{background:#fef3f2;color:#b42318}.health-dot{width:14px;height:14px;border-radius:50%;background:currentColor;flex:0 0 auto}.health-item{display:grid;grid-template-columns:180px 100px minmax(0,1fr);gap:12px;align-items:center;padding:14px;border-bottom:1px solid #edf1f6}.health-item:last-child{border-bottom:0}.health-status{font-weight:900}.health-status.ok{color:#067647}.health-status.warn{color:#b54708}.health-status.error{color:#b42318}.month-total{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}.month-chip{padding:8px 11px;border:1px solid #dfe6f0;border-radius:10px;background:#f8fafc;font-size:13px}.history-day{cursor:pointer}.history-day:hover{border-color:#b9d1f8;background:#f8fbff}.report-note{padding:12px 14px;border:1px solid #dce8fb;border-radius:12px;background:#f8fbff;color:#475467;font-size:13px;line-height:1.7;margin-bottom:16px}
@media(max-width:980px){.report-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.report-channel-grid{grid-template-columns:1fr 1fr}.health-item{grid-template-columns:130px 85px minmax(0,1fr)}}
@media(max-width:680px){.report-grid{grid-template-columns:1fr 1fr;gap:9px}.report-card{padding:14px;min-height:94px}.report-card strong{font-size:24px}.report-channel-grid{grid-template-columns:1fr}.health-item{grid-template-columns:1fr;gap:5px;padding:13px}.report-toolbar>*{flex:1 1 140px}.report-row-head{display:block}.report-row-head>span{display:block;margin-top:5px}.month-chip{font-size:12px}}
`;
    document.head.appendChild(s);
  }
  function addNavAndPanels() {
    if ($("#reportingPanel")) return;
    style();
    const navGroup = $(".admin-nav-group .admin-nav-group-buttons");
    const main = $(".admin-card-v2");
    if (!navGroup || !main) return;
    const items = [
      ["reporting", tr("adminAuto448")],
      ["reviews", tr("adminAuto449")],
      ["membersReport", tr("adminAuto450")],
      ["pointsReport", tr("adminAuto451")],
      ["healthReport", tr("adminAuto452")],
      ["dailyViews", tr("adminDailyViewsTitle")],
      ["historyReport", tr("adminAuto453")],
    ];
    const anchor = navGroup.querySelector('[data-panel="orders"]');
    items
      .slice()
      .reverse()
      .forEach(([id, label]) => {
        const b = document.createElement("button");
        b.dataset.reporting = id;
        b.textContent = label;
        if (anchor) anchor.insertAdjacentElement("beforebegin", b);
        else navGroup.appendChild(b);
        b.onclick = () => show(id);
      });
    const defs = [
      ["reportingPanel", tr("adminAuto448"), tr("adminAuto454")],
      ["reviewsPanel", tr("adminAuto449"), tr("adminAuto455")],
      ["membersReportPanel", tr("adminAuto450"), tr("adminAuto456")],
      ["pointsReportPanel", tr("adminAuto451"), tr("adminAuto457")],
      ["healthReportPanel", tr("adminAuto452"), tr("adminAuto458")],
      [
        "dailyViewsPanel",
        tr("adminDailyViewsTitle"),
        tr("adminDailyViewsLead"),
      ],
      ["historyReportPanel", tr("adminAuto453"), tr("adminAuto459")],
    ];
    defs.forEach(([id, title, desc]) => {
      const sec = document.createElement("section");
      sec.id = id;
      sec.className = "admin-panel-v2 hidden";
      sec.innerHTML = `<div class="admin-section-title"><h2>${title}</h2><p>${desc}</p></div><div id="${id}${tr("adminAuto460")}`;
      main.appendChild(sec);
    });
  }
  function activate(id) {
    $$(".admin-panel-v2").forEach((x) => x.classList.add("hidden"));
    const p = $("#" + id + "Panel");
    if (p) p.classList.remove("hidden");
    $$(".admin-nav-v2 button").forEach((x) => x.classList.remove("active"));
    $(`[data-reporting="${id}"]`)?.classList.add("active");
    try {
      history.replaceState(null, "", "#" + id);
    } catch (e) { window.gyxWarn?.(e); }
  }
  function rev(r) {
    const cur = Object.entries(r.revenue_by_currency || {});
    return cur.length
      ? cur.map(([k, v]) => `${fmtNum(v)} ${esc(k)}`).join(" / ")
      : "0";
  }
  function summaryCards(r) {
    return `${tr("adminAuto461")}${rev(r)}${tr("adminAuto462")}${fmtNum(r.paid)}${tr("adminAuto463")}${fmtNum(r.orders)}${tr("adminAuto464")}${fmtNum(r.delivered)}${tr("adminAuto465")}${fmtNum(r.reviewed)}${tr("adminAuto466")}${fmtNum(r.new_members)}${tr("adminAuto467")}${fmtNum(r.points_added)}${tr("adminAuto468")}${fmtNum(r.points_spent)}${tr("adminAuto469")}`;
  }
  function channels(r) {
    const names = {
      wechat: tr("adminAuto149"),
      alipay: tr("adminAuto150"),
      bank: tr("adminAuto151"),
    };
    return `${tr("adminAuto470")}${Object.entries(names)
      .map(([k, n]) => {
        const x = r.manual?.[k] || {};
        return `<div class="report-channel"><b>${n}${tr("adminAuto471")}${fmtNum(x.approved)}${tr("adminAuto472")}${fmtNum(x.rejected)}${tr("adminAuto473")}${fmtNum(x.amount)}</div></div>`;
      })
      .join("")}</div></div>`;
  }
  async function renderReporting() {
    const box = $("#reportingPanelBody");
    box.className = "loading";
    box.textContent = tr("adminAuto474");
    try {
      const j = await call({ action: "today" }),
        r = j.data;
      box.className = "";
      box.innerHTML = `${tr("adminAuto475")}${esc(r.date)}${tr("adminAuto476")}${summaryCards(r)}${channels(r)}${tr("adminAuto477")}${
        Object.entries(r.payment_by_method || {})
          .map(
            ([k, v]) =>
              `<span class="month-chip">${esc(k)}：${fmtNum(v)}${tr("adminAuto478")}`,
          )
          .join("") || tr("adminAuto479")
      }</div></div>`;
    } catch (e) {
      box.className = "empty";
      box.textContent = e.message;
    }
  }
  function reviewRows(d) {
    const manual = (d.manual || [])
      .map(
        (x) =>
          `${tr("adminAuto480")}${esc(x.method)}</div><span>${esc(x.status)}${tr("adminAuto481")}${esc(x.order_id)}${tr("adminAuto482")}${fmtNum(x.quote_amount)} ${esc(x.quote_currency)}${tr("adminAuto483")}${esc(x.reviewed_at ? new Date(x.reviewed_at).toLocaleString(dateLocale()) : "—")}${x.rejection_reason ? tr("adminAuto484") + esc(x.rejection_reason) : ""}</div></div>`,
      )
      .join("");
    const profile = (d.profile || [])
      .map(
        (x) =>
          `${tr("adminAuto485")}${esc(x.status)}${tr("adminAuto486")}${esc(x.user_id)}${tr("adminAuto483")}${esc(x.reviewed_at ? new Date(x.reviewed_at).toLocaleString(dateLocale()) : "—")}${x.admin_note ? tr("adminAuto487") + esc(x.admin_note) : ""}</div></div>`,
      )
      .join("");
    const admin = (d.admin || [])
      .map(
        (x) =>
          `${tr("adminAuto488")}${esc(x.action)}</div><span>${esc(x.created_at ? new Date(x.created_at).toLocaleString(dateLocale()) : "—")}${tr("adminAuto489")}${esc(x.target)}${tr("adminAuto490")}${esc(x.admin_user_id)}</div></div>`,
      )
      .join("");
    return { manual, profile, admin };
  }
  async function renderReviews(date = nowCN()) {
    const box = $("#reviewsPanelBody");
    box.className = "loading";
    box.textContent = tr("adminAuto491");
    try {
      const j = await call({ action: "reviews", date }),
        d = j.data || {},
        r = reviewRows(d);
      box.className = "";
      box.innerHTML = `<div class="report-toolbar"><input id="reviewsDate" type="date" value="${esc(date)}${tr("adminAuto492")}${r.manual || tr("adminAuto493")}${tr("adminAuto494")}${r.profile || tr("adminAuto495")}${tr("adminAuto496")}${r.admin || tr("adminAuto497")}</div></div>`;
      $("#reviewsGo").onclick = () =>
        renderReviews($("#reviewsDate").value || nowCN());
    } catch (e) {
      box.className = "empty";
      box.textContent = e.message;
    }
  }
  async function renderMembers(date = nowCN()) {
    const box = $("#membersReportPanelBody");
    box.className = "loading";
    box.textContent = tr("adminAuto498");
    try {
      const j = await call({ action: "day", date }),
        r = j.data;
      box.className = "";
      box.innerHTML = `<div class="report-toolbar"><input id="membersDate" type="date" value="${esc(date)}${tr("adminAuto499")}${fmtNum(r.new_members)}${tr("adminAuto500")}${fmtNum(r.profile_requests)}${tr("adminAuto501")}${fmtNum(r.profile_reviewed)}${tr("adminAuto502")}${fmtNum(r.orders)}${tr("adminAuto503")}`;
      $("#membersGo").onclick = () =>
        renderMembers($("#membersDate").value || nowCN());
    } catch (e) {
      box.className = "empty";
      box.textContent = e.message;
    }
  }
  async function renderPoints(date = nowCN()) {
    const box = $("#pointsReportPanelBody");
    box.className = "loading";
    box.textContent = tr("adminAuto504");
    try {
      const [sum, list] = await Promise.all([
          call({ action: "day", date }),
          call({ action: "points", date }),
        ]),
        r = sum.data,
        rows = list.data || [];
      box.className = "";
      box.innerHTML = `<div class="report-toolbar"><input id="pointsDate" type="date" value="${esc(date)}${tr("adminAuto505")}${fmtNum(r.points_added)}${tr("adminAuto506")}${fmtNum(r.points_spent)}${tr("adminAuto507")}${rows.map((x) => `<div class="report-row"><div class="report-row-head"><div class="report-row-title">${Number(x.points_delta) >= 0 ? "+" : ""}${fmtNum(x.points_delta)}${tr("adminAuto508")}${esc(x.description || x.event_key)}</div><span>${esc(x.created_at ? new Date(x.created_at).toLocaleString(dateLocale()) : "—")}${tr("adminAuto486")}${esc(x.user_id)}${tr("adminAuto509")}${esc(x.source || x.event_key)}</div></div>`).join("") || tr("adminAuto510")}</div></div>`;
      $("#pointsGo").onclick = () =>
        renderPoints($("#pointsDate").value || nowCN());
    } catch (e) {
      box.className = "empty";
      box.textContent = e.message;
    }
  }
  async function renderHealth() {
    const box = $("#healthReportPanelBody");
    box.className = "loading";
    box.textContent = tr("adminAuto511");
    try {
      const j = await call({ action: "health" }),
        d = j.data || {},
        label =
          d.overall === "ok"
            ? tr("adminAuto512")
            : d.overall === "warn"
              ? tr("adminAuto513")
              : tr("adminAuto514");
      box.className = "";
      box.innerHTML = `<div class="health-top ${esc(d.overall)}"><span class="health-dot"></span><div><b>${label}${tr("adminAuto515")}${esc(d.checked_at ? new Date(d.checked_at).toLocaleString(dateLocale()) : "—")}</div></div></div><div class="table-wrap" style="overflow:hidden">${(d.checks || []).map((x) => `<div class="health-item"><b>${esc(x.name)}</b><span class="health-status ${esc(x.status)}">${x.status === "ok" ? tr("adminAuto223") : x.status === "warn" ? tr("adminAuto516") : tr("adminAuto517")}</span><span>${esc(x.detail)}</span></div>`).join("")}${tr("adminAuto518")}`;
      $("#healthRefresh").onclick = renderHealth;
    } catch (e) {
      box.className = "empty";
      box.textContent = e.message;
    }
  }
  async function renderDailyViews(month = nowCN().slice(0, 7)) {
    const box = $("#dailyViewsPanelBody");
    box.className = "loading";
    box.textContent = tr("adminDailyViewsLoading");
    try {
      const [todayResult, monthResult] = await Promise.all([
          callViews({ action: "today" }),
          callViews({ action: "month", month }),
        ]),
        today = todayResult.data || {},
        rows = monthResult.data?.days || [],
        total = rows.reduce((sum, row) => sum + Number(row.page_views || 0), 0);
      box.className = "";
      box.innerHTML = `<div class="report-toolbar"><input id="dailyViewsMonth" type="month" value="${esc(month)}"><button id="dailyViewsGo" class="refresh-btn" type="button">${esc(tr("adminDailyViewsRefresh"))}</button></div><div class="report-grid"><div class="report-card"><span>${esc(tr("adminDailyViewsToday"))}</span><strong>${fmtNum(today.page_views)}</strong><small>${esc(today.date || nowCN())} · ${esc(tr("adminDailyViewsUnit"))}</small></div><div class="report-card"><span>${esc(tr("adminDailyViewsMonthTotal"))}</span><strong>${fmtNum(total)}</strong><small>${esc(month)} · ${esc(tr("adminDailyViewsUnit"))}</small></div></div><div class="report-list">${
        rows
          .slice()
          .reverse()
          .map(
            (row) =>
              `<div class="report-row"><div class="report-row-head"><div class="report-row-title">${esc(row.date)}</div><span>${fmtNum(row.page_views)} ${esc(tr("adminDailyViewsUnit"))}</span></div></div>`,
          )
          .join("") ||
        `<div class="empty">${esc(tr("adminDailyViewsEmpty"))}</div>`
      }</div>`;
      $("#dailyViewsGo").onclick = () =>
        renderDailyViews($("#dailyViewsMonth").value || nowCN().slice(0, 7));
    } catch (e) {
      box.className = "empty";
      box.textContent = e.message;
    }
  }
  function monthTotals(rows) {
    const t = {
      orders: 0,
      paid: 0,
      delivered: 0,
      reviewed: 0,
      new_members: 0,
      points_added: 0,
      points_spent: 0,
    };
    rows.forEach((r) =>
      Object.keys(t).forEach((k) => (t[k] += Number(r[k] || 0))),
    );
    return t;
  }
  async function renderHistory(month = nowCN().slice(0, 7)) {
    const box = $("#historyReportPanelBody");
    box.className = "loading";
    box.textContent = tr("adminAuto519");
    try {
      const j = await call({ action: "month", month }),
        rows = j.data?.days || [],
        t = monthTotals(rows);
      box.className = "";
      box.innerHTML = `<div class="report-toolbar"><input id="historyMonth" type="month" value="${esc(month)}${tr("adminAuto520")}${fmtNum(t.orders)}${tr("adminAuto521")}${fmtNum(t.paid)}${tr("adminAuto522")}${fmtNum(t.delivered)}${tr("adminAuto523")}${fmtNum(t.reviewed)}${tr("adminAuto524")}${fmtNum(t.new_members)}${tr("adminAuto525")}${fmtNum(t.points_added)}${tr("adminAuto526")}${fmtNum(t.points_spent)}</span></div><div class="report-list">${
        rows
          .slice()
          .reverse()
          .map(
            (r) =>
              `<div class="report-row history-day" data-history-day="${esc(r.date)}"><div class="report-row-head"><div class="report-row-title">${esc(r.date)}${tr("adminAuto527")}${rev(r)}${tr("adminAuto528")}${fmtNum(r.paid)}${tr("adminAuto529")}${fmtNum(r.orders)}${tr("adminAuto530")}${fmtNum(r.reviewed)}${tr("adminAuto531")}${fmtNum(r.new_members)}${tr("adminAuto532")}${fmtNum(r.points_added)} / -${fmtNum(r.points_spent)}</div></div>`,
          )
          .join("") || tr("adminAuto533")
      }</div><div id="historyDayDetail"></div>`;
      $("#historyGo").onclick = () =>
        renderHistory($("#historyMonth").value || nowCN().slice(0, 7));
      box
        .querySelectorAll("[data-history-day]")
        .forEach(
          (x) => (x.onclick = () => renderDayDetail(x.dataset.historyDay)),
        );
    } catch (e) {
      box.className = "empty";
      box.textContent = e.message;
    }
  }
  async function renderDayDetail(date) {
    const box = $("#historyDayDetail");
    if (!box) return;
    box.innerHTML = tr("adminAuto534");
    try {
      const [day, reviews] = await Promise.all([
          call({ action: "day", date }),
          call({ action: "reviews", date }),
        ]),
        r = day.data,
        d = reviews.data || {};
      const rr = reviewRows(d);
      box.innerHTML = `<div class="report-section"><h3>${esc(date)}${tr("adminAuto535")}${summaryCards(r)}${channels(r)}${tr("adminAuto536")}${rr.manual || rr.profile || rr.admin ? rr.manual + rr.profile + rr.admin : tr("adminAuto537")}</div></div></div>`;
      box.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (e) {
      box.innerHTML = '<div class="empty">' + esc(e.message) + "</div>";
    }
  }
  async function show(id) {
    activate(id);
    if (id === "reporting") await renderReporting();
    else if (id === "reviews") await renderReviews();
    else if (id === "membersReport") await renderMembers();
    else if (id === "pointsReport") await renderPoints();
    else if (id === "healthReport") await renderHealth();
    else if (id === "dailyViews") await renderDailyViews();
    else if (id === "historyReport") await renderHistory();
  }
  function midnightRefresh() {
    const n = new Date(),
      parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Shanghai",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).formatToParts(n),
      h = Number(parts.find((x) => x.type === "hour")?.value || 0),
      m = Number(parts.find((x) => x.type === "minute")?.value || 0),
      s = Number(parts.find((x) => x.type === "second")?.value || 0),
      ms = (24 * 3600 - (h * 3600 + m * 60 + s) + 2) * 1000;
    setTimeout(() => {
      const active = $(".admin-nav-v2 [data-reporting].active")?.dataset
        .reporting;
      if (active) show(active);
      midnightRefresh();
    }, ms);
  }
  function init() {
    addNavAndPanels();
    const h = location.hash.slice(1);
    if (
      [
        "reporting",
        "reviews",
        "membersReport",
        "pointsReport",
        "healthReport",
        "dailyViews",
        "historyReport",
      ].includes(h)
    )
      setTimeout(() => show(h), 80);
    midnightRefresh();
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
