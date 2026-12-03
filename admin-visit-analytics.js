(() => {
  "use strict";
  if (window.__GYX_ADMIN_VISIT_ANALYTICS__) return;
  window.__GYX_ADMIN_VISIT_ANALYTICS__ = 1;
  const $ = (s) => document.querySelector(s),
    $$ = (s) => Array.from(document.querySelectorAll(s));
  const FN =
    "https://afzcohtnljnmucrkgcaz.supabase.co/functions/v1/admin-visit-analytics";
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
  const fmtTime = (v) => {
    if (!v) return "—";
    try {
      return new Date(v).toLocaleString();
    } catch {
      return String(v);
    }
  };
  async function request(days) {
    const { data } = await window.gyxSupabase.auth.getSession();
    const token = data?.session?.access_token;
    if (!token) throw new Error("未登录");
    const r = await fetch(FN, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: "Bearer " + token,
      },
      body: JSON.stringify({ days }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error) throw new Error(j.message || j.error || "加载失败");
    return j.data || {};
  }
  function style() {
    if ($("#gyxVisitAnalyticsStyle")) return;
    const s = document.createElement("style");
    s.id = "gyxVisitAnalyticsStyle";
    s.textContent = `
.gyx-va-toolbar{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}.gyx-va-toolbar button{min-height:34px;border:1px solid #dfe6f0;background:#fff;border-radius:9px;padding:6px 10px;font-weight:800;color:#344054}.gyx-va-toolbar button.active{background:#eaf2ff;color:#1767e8;border-color:#bfd5ff}.gyx-va-summary{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin-bottom:8px}.gyx-va-card{border:1px solid #e2e8f0;background:#fff;border-radius:10px;padding:7px;min-width:0}.gyx-va-card span{display:block;font-size:9px;color:#667085;font-weight:800}.gyx-va-card b{display:block;margin-top:3px;font-size:17px;color:#101828;overflow-wrap:anywhere}.gyx-va-sections{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.gyx-va-section{border:1px solid #e2e8f0;border-radius:10px;padding:8px;background:#fff;min-width:0}.gyx-va-section h3{font-size:12px;margin:0 0 6px}.gyx-va-chips{display:flex;flex-wrap:wrap;gap:4px}.gyx-va-chip{font-size:10px;padding:4px 6px;border-radius:8px;background:#f4f7fb;color:#475467}.gyx-va-list{display:grid;gap:5px;margin-top:8px}.gyx-va-row{border:1px solid #e2e8f0;border-radius:10px;padding:7px;background:#fff;font-size:10px;line-height:1.4}.gyx-va-row-head{display:flex;justify-content:space-between;gap:6px}.gyx-va-row-head b{font-size:11px}.gyx-va-row small{color:#667085}.gyx-va-meta{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px 7px;margin-top:4px;color:#475467}.gyx-va-empty{padding:18px;text-align:center;color:#667085}.gyx-va-ip{font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
@media(max-width:780px){.gyx-va-summary{grid-template-columns:repeat(4,minmax(0,1fr))}.gyx-va-sections{grid-template-columns:1fr 1fr}.gyx-va-section{padding:6px}.gyx-va-meta{grid-template-columns:1fr 1fr}}
@media(max-width:430px){.gyx-va-card b{font-size:15px}.gyx-va-chip{font-size:9px}.gyx-va-row{font-size:9.5px}}
`;
    document.head.appendChild(s);
  }
  const totalOf = (arr, name) =>
    Number(
      (arr || []).find((x) => String(x.name).toLowerCase() === name)?.total ||
        0,
    );
  const top = (arr) => arr?.[0]?.name || "—";
  const chips = (arr) =>
    (arr || [])
      .slice(0, 10)
      .map(
        (x) =>
          `<span class="gyx-va-chip">${esc(x.name)} · ${Number(x.total || 0)}</span>`,
      )
      .join("") || '<span class="gyx-va-chip">暂无</span>';
  function showPanel() {
    const nav = $('[data-reporting="dailyViews"]');
    const panel = $("#dailyViewsPanel");
    if (!nav || !panel) return null;
    $$(".admin-panel-v2").forEach((x) => x.classList.add("hidden"));
    panel.classList.remove("hidden");
    $$(".admin-nav-v2 button").forEach((x) => x.classList.remove("active"));
    nav.classList.add("active");
    try {
      history.replaceState(null, "", "#dailyViews");
    } catch (e) { window.gyxWarn?.(e); }
    return panel;
  }
  async function render(days = 1) {
    style();
    const panel = showPanel();
    if (!panel) return;
    panel.innerHTML = `<div class="admin-section-title"><h2>浏览分析</h2><p>访问来源、地区、页面、设备和最近访问明细</p></div><div class="gyx-va-toolbar"><button data-days="1" class="${days === 1 ? "active" : ""}">今天</button><button data-days="7" class="${days === 7 ? "active" : ""}">7天</button><button data-days="30" class="${days === 30 ? "active" : ""}">30天</button><button data-days="90" class="${days === 90 ? "active" : ""}">90天</button></div><div id="gyxVaBody" class="loading">正在读取浏览明细…</div>`;
    panel
      .querySelectorAll("[data-days]")
      .forEach((b) => (b.onclick = () => render(Number(b.dataset.days) || 1)));
    const box = $("#gyxVaBody");
    try {
      const d = await request(days);
      const guests = totalOf(d.visitors, "guest"),
        members = totalOf(d.visitors, "member"),
        mobile = totalOf(d.devices, "mobile");
      box.className = "";
      box.innerHTML = `<div class="gyx-va-summary"><div class="gyx-va-card"><span>访问次数</span><b>${Number(d.total || 0)}</b></div><div class="gyx-va-card"><span>游客</span><b>${guests}</b></div><div class="gyx-va-card"><span>会员</span><b>${members}</b></div><div class="gyx-va-card"><span>手机</span><b>${mobile}</b></div></div><div class="gyx-va-sections"><section class="gyx-va-section"><h3>来源平台</h3><div class="gyx-va-chips">${chips(d.sources)}</div></section><section class="gyx-va-section"><h3>国家 / 地区</h3><div class="gyx-va-chips">${chips(d.countries)}${chips(d.regions)}</div></section><section class="gyx-va-section"><h3>城市</h3><div class="gyx-va-chips">${chips(d.cities)}</div></section><section class="gyx-va-section"><h3>访问页面</h3><div class="gyx-va-chips">${chips(d.pages)}</div></section><section class="gyx-va-section"><h3>设备 / 浏览器</h3><div class="gyx-va-chips">${chips(d.devices)}${chips(d.browsers)}</div></section><section class="gyx-va-section"><h3>系统</h3><div class="gyx-va-chips">${chips(d.systems)}</div></section></div><h3 style="font-size:13px;margin:10px 0 5px">最近访问</h3><div class="gyx-va-list">${(d.recent || []).map((r) => `<div class="gyx-va-row"><div class="gyx-va-row-head"><b>${esc(r.page_path || "/")}</b><small>${esc(fmtTime(r.visited_at))}</small></div><div class="gyx-va-meta"><span>来源：${esc(r.source || "direct")}</span><span>身份：${r.visitor_type === "member" ? "会员" : "游客"}</span><span>地区：${esc([r.country, r.region, r.city].filter(Boolean).join(" / ") || "未知")}</span><span>设备：${esc([r.device_type, r.browser_name, r.os_name].filter(Boolean).join(" / ") || "未知")}</span><span class="gyx-va-ip">IP：${esc(r.ip_address || "—")}</span><span>语言：${esc(r.language || "—")}</span></div>${r.referrer ? `<small>来源网址：${esc(r.referrer)}</small>` : ""}</div>`).join("") || '<div class="gyx-va-empty">还没有新的浏览明细</div>'}</div>`;
    } catch (e) {
      box.className = "gyx-va-empty";
      box.textContent = e?.message || "加载失败";
    }
  }
  function bind() {
    const nav = $('[data-reporting="dailyViews"]');
    if (!nav) return false;
    nav.textContent = "每日浏览量";
    nav.onclick = (e) => {
      e?.preventDefault?.();
      render(1);
    };
    if (location.hash === "#dailyViews") render(1);
    return true;
  }
  let tries = 0;
  const t = setInterval(() => {
    tries++;
    if (bind() || tries > 40) clearInterval(t);
  }, 100);
})();
