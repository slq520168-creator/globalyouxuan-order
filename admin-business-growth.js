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
  async function api(body) {
    const { data: s } = await window.gyxSupabase.auth.getSession();
    if (!s?.session) throw Error(tr("adminAuto145"));
    const r = await fetch(
        "https://afzcohtnljnmucrkgcaz.supabase.co/functions/v1/admin-business-growth",
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            authorization: "Bearer " + s.session.access_token,
          },
          body: JSON.stringify(body),
        },
      ),
      j = await r.json().catch(() => ({}));
    if (!r.ok || j.error)
      throw Error(j.message || j.error || tr("adminAuto343"));
    return j;
  }
  function fmt(v) {
    return v ? new Date(v).toLocaleString() : "—";
  }
  const growthFieldKeys = {
    gender: "homeIosNavLockCopy050",
    age: "homeIosNavLockCopy053",
    experience: "adminAuto344",
    digital: "adminAuto345",
    owner_time: "adminAuto346",
    shop_type: "adminAuto281",
    stores: "adminAuto347",
    manager: "adminAuto348",
    hours: "adminAuto349",
    region: "adminAuto350",
    population: "adminAuto286",
    radius: "adminAuto351",
    people: "adminAuto352",
    competitors: "adminAuto353",
    trend: "adminAuto354",
    customers: "adminAuto291",
    income: "adminAuto355",
    peak: "adminAuto293",
    repeat: "adminAuto356",
    recommend: "adminAuto295",
    reason: "adminAuto357",
    best: "adminAuto358",
    push: "adminAuto359",
    why_choose: "adminAuto299",
    problems: "adminAuto360",
    priority: "adminAuto301",
    tried: "adminAuto361",
    effect: "adminAuto362",
    resources: "adminAuto363",
    avoid: "adminAuto364",
    daily_time: "adminAuto306",
    weekly_days: "adminAuto307",
    expect: "adminAuto365",
    submitted_at: "adminAuto366",
  };
  const growthFieldLabel = (k) =>
    growthFieldKeys[k] ? tr(growthFieldKeys[k]) : k;
  function val(v) {
    if (v == null || v === "") return "—";
    if (Array.isArray(v)) return v.filter(Boolean).join("、") || "—";
    if (typeof v === "object")
      return Object.entries(v)
        .filter(([k]) => k !== "gate")
        .map(([k, x]) => `${growthFieldLabel(k)}：${val(x)}`)
        .join("\n");
    return String(v);
  }
  function readable(obj) {
    if (!obj || typeof obj !== "object") return "—";
    return (
      Object.entries(obj)
        .filter(([k]) => k !== "gate")
        .map(([k, v]) => `${growthFieldLabel(k)}：${val(v)}`)
        .join("\n") || "—"
    );
  }
  function gateReadable(g) {
    if (!Array.isArray(g)) return "—";
    return g
      .map((x, i) =>
        typeof x === "object"
          ? `${tr("adminAuto367")}${i + 1}${tr("adminAuto368")}${x.ownership || "—"}${tr("adminAuto369")}${x.power || "—"}${tr("adminAuto370")}${x.partner || "—"}`
          : `${tr("adminAuto367")}${i + 1}${tr("adminAuto371")}${x === "yes" ? tr("adminAuto372") : x}`,
      )
      .join("\n");
  }
  function download(d) {
    const c = d.case || {},
      o = d.order || {},
      cu = d.customer || {},
      u = d.updates || [],
      text = [
        tr("adminAuto373"),
        tr("adminAuto374") + c.id,
        tr("adminAuto375") + c.user_id,
        tr("adminAuto376") + (cu.display_name || o.customer_name || "—"),
        tr("adminAuto377") + (cu.email || o.customer_email || "—"),
        tr("adminAuto378") + (cu.phone || "—"),
        tr("adminAuto379") + fmt(c.created_at),
        tr("adminAuto380") + c.status,
        tr("adminAuto381") + (o.order_no || tr("adminAuto382")),
        tr("adminAuto383") + (o.status || "—"),
        tr("adminAuto384") + (c.selected_days || "—") + tr("daysUnit"),
        tr("adminAuto385") + (c.selected_price || "—"),
        "",
        tr("adminAuto386"),
        gateReadable(c.gate_answers),
        "",
        tr("adminAuto387"),
        readable(c.profile),
        "",
        tr("adminAuto388"),
        c.analysis ? readable(c.analysis) : tr("adminAuto389"),
        "",
        ...u.map(
          (x) =>
            tr("adminAuto367") +
            x.day_no +
            tr("adminAuto390") +
            readable(x.action_plan || {}) +
            tr("adminAuto391") +
            readable(x.customer_feedback || {}) +
            tr("adminAuto392") +
            x.status +
            tr("adminAuto393") +
            fmt(x.completed_at),
        ),
      ].join("\n");
    const b = new Blob([text], { type: "text/plain;charset=utf-8" }),
      a = document.createElement("a");
    a.href = URL.createObjectURL(b);
    a.download = tr("adminAuto394") + c.id + ".txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  async function detail(id) {
    const j = await api({ action: "detail", case_id: id }),
      d = j.data,
      c = d.case || {},
      o = d.order || {},
      cu = d.customer || {},
      ups = d.updates || [];
    let modal = $("#growthAdminModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "growthAdminModal";
      document.body.appendChild(modal);
    }
    modal.innerHTML = `${tr("adminAuto395")}${E(c.id)}${tr("adminAuto396")}${E(cu.display_name || o.customer_name || "—")}${tr("adminAuto397")}${E(cu.email || o.customer_email || "—")}${tr("adminAuto398")}${E(cu.phone || "—")}${tr("adminAuto399")}${E(c.user_id)}${tr("adminAuto400")}${E(fmt(c.created_at))}${tr("adminAuto401")}${E(o.order_no || tr("adminAuto382"))}${tr("adminAuto402")}${E(o.status || "—")}${tr("adminAuto403")}${E(c.status)}${tr("adminAuto404")}${E(gateReadable(c.gate_answers))}${tr("adminAuto405")}${E(readable(c.profile))}${tr("adminAuto406")}${E(c.analysis ? readable(c.analysis) : tr("adminAuto407"))}${tr("adminAuto408")}${ups.length ? ups.map((x) => `${tr("adminAuto409")}${E(x.day_no)}${tr("adminAuto410")}${E(x.status)}${tr("adminAuto411")}${E(readable(x.action_plan || {}))}${tr("adminAuto412")}${E(readable(x.customer_feedback || {}))}${tr("adminAuto413")}${E(fmt(x.completed_at))}</small></div>`).join("") : tr("adminAuto414")}</section></div>`;
    modal
      .querySelectorAll("[data-close]")
      .forEach((x) => (x.onclick = () => modal.remove()));
    $("#gabDownload").onclick = () => download(d);
  }
  async function load() {
    const root = $("#growthAdminList");
    if (!root) return;
    const j = await api({ action: "list" }),
      rows = j.data || [];
    root.innerHTML = rows.length
      ? rows
          .map(
            (r) =>
              `<button class="gab-row" data-case="${E(r.id)}"><div><b>${E(r.analysis?.headline || tr("product.business-growth.name"))}</b><span>${E(r.customer?.display_name || r.order?.customer_name || r.customer?.email || r.order?.customer_email || r.user_id)}</span><small>${E(r.customer?.phone || "")}</small></div><div><strong>${E(r.selected_days || "—")}${tr("adminAuto415")}${E(r.selected_price || "—")}</strong><span>${E(r.status)}${tr("adminAuto416")}${E(r.current_day || 0)}${tr("adminAuto417")}${E(fmt(r.created_at))}</small></div></button>`,
          )
          .join("")
      : tr("adminAuto418");
    root
      .querySelectorAll("[data-case]")
      .forEach(
        (x) =>
          (x.onclick = () =>
            detail(x.dataset.case).catch((e) => alert(e.message))),
      );
  }
  function install() {
    if ($("#growthAdminRecords")) return;
    const dash = $("#dashboardPanel");
    if (!dash) return;
    const box = document.createElement("section");
    box.id = "growthAdminRecords";
    box.className = "priority-wrap";
    box.innerHTML = tr("adminAuto419");
    dash.appendChild(box);
    const st = document.createElement("style");
    st.textContent =
      ".gab-row{width:100%;display:flex;justify-content:space-between;gap:12px;text-align:left;padding:14px;margin:8px 0;border:1px solid #e2e8f0;border-radius:14px;background:#fff}.gab-row span,.gab-row small{display:block;color:#667085;margin-top:4px}.gab-row>div:last-child{text-align:right}.gab-mask{position:fixed;inset:0;background:#0008;z-index:9998}.gab-sheet{position:fixed;z-index:9999;left:50%;top:3vh;transform:translateX(-50%);width:min(920px,94vw);height:94vh;overflow:auto;background:#fff;border-radius:18px;padding:16px}.gab-head{display:flex;justify-content:space-between;gap:10px;position:sticky;top:-16px;background:#fff;padding:14px 0;z-index:2}.gab-head b,.gab-head span{display:block}.gab-head span{font-size:11px;color:#667085}.gab-head button{border:0;background:#eef2f7;border-radius:10px;width:38px;height:38px}.gab-tools button{padding:10px 14px;border:0;border-radius:10px;background:#172033;color:#fff;font-weight:800}.gab-sheet section{border-top:1px solid #e5e7eb;margin-top:14px;padding-top:12px}.gab-sheet pre{white-space:pre-wrap;word-break:break-word;background:#f6f8fb;border-radius:12px;padding:12px;font-size:13px;line-height:1.65}.gab-day{border:1px solid #e2e8f0;border-radius:14px;padding:12px;margin:10px 0}.gab-empty{padding:16px;color:#667085}";
    document.head.appendChild(st);
    $("#growthAdminRefresh").onclick = () =>
      load().catch((e) => alert(e.message));
    load().catch((e) => {
      $("#growthAdminList").innerHTML =
        '<div class="gab-empty">' + E(e.message) + "</div>";
    });
  }
  if (document.readyState === "loading")
    document.addEventListener(
      "DOMContentLoaded",
      () => setTimeout(install, 500),
      { once: true },
    );
  else setTimeout(install, 500);
})();
