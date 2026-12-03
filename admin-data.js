(() => {
  "use strict";
  const I18N = window.GYXI18N,
    tr = (key, vars) => I18N.t(key, vars),
    dateLocale = () =>
      I18N.locale === "zh" ? "zh-CN" : I18N.locale === "km" ? "km-KH" : "en";
  const $ = (s) => document.querySelector(s),
    $$ = (s) => Array.from(document.querySelectorAll(s));
  const esc = (v) =>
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
  const show = (v) => {
    if (v === null || v === undefined) return "";
    if (Array.isArray(v)) return v.map(show).filter(Boolean).join("、");
    if (typeof v === "object")
      return Object.values(v).map(show).filter(Boolean).join("；");
    return String(v).trim();
  };
  async function call(body) {
    const { data } = await window.gyxSupabase.auth.getSession();
    const s = data?.session;
    if (!s) throw new Error(tr("adminAuto145"));
    const r = await fetch(
      "https://afzcohtnljnmucrkgcaz.supabase.co/functions/v1/admin-data-api",
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: "Bearer " + s.access_token,
        },
        body: JSON.stringify(body),
      },
    );
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error)
      throw new Error(j.message || j.error || tr("adminAuto209"));
    return j;
  }
  function nav() {
    if ($("#businessDataPanel")) return;
    const n = $(".admin-nav-v2"),
      m = $(".admin-card-v2");
    if (!n || !m) return;
    const b = document.createElement("button");
    b.dataset.panel = "businessData";
    b.textContent = tr("adminAuto254");
    n.appendChild(b);
    const s = document.createElement("section");
    s.id = "businessDataPanel";
    s.className = "admin-panel-v2 hidden";
    s.innerHTML = tr("adminAuto255");
    m.appendChild(s);
    b.onclick = () => showPanel();
    const types = [
      ["favorites", tr("favorites")],
      ["history", tr("adminAuto256")],
      ["chat", tr("adminAuto257")],
      ["materials", tr("profileTitle")],
      ["growth", tr("adminAuto258")],
      ["files", tr("adminAuto259")],
      ["unlimited", tr("adminAuto260")],
      ["publishlog", tr("adminAuto261")],
      ["adminaudit", tr("adminAuto262")],
    ];
    $("#businessTabs").innerHTML = types
      .map(
        (x) =>
          '<button class="refresh-btn" data-biz="' +
          x[0] +
          '">' +
          x[1] +
          "</button>",
      )
      .join("");
    $("#businessTabs")
      .querySelectorAll("[data-biz]")
      .forEach((x) => (x.onclick = () => load(x.dataset.biz)));
    if (location.hash === "#businessData") showPanel();
  }
  function showPanel() {
    $$(".admin-panel-v2").forEach((p) => p.classList.add("hidden"));
    $("#businessDataPanel").classList.remove("hidden");
    $$(".admin-nav-v2 [data-panel]").forEach((x) =>
      x.classList.toggle("active", x.dataset.panel === "businessData"),
    );
    try {
      history.replaceState(null, "", "#businessData");
    } catch (e) { window.gyxWarn?.(e); }
    load("favorites");
  }
  function table(rows, type) {
    if (!rows?.length) return tr("adminAuto088");
    const keys = Object.keys(rows[0])
      .filter((k) => !["payload", "content"].includes(k))
      .slice(0, 10);
    let h =
      '<div class="table-wrap"><table class="data-table"><thead><tr>' +
      keys.map((k) => "<th>" + esc(k) + "</th>").join("") +
      (["favorites", "history", "chat", "materials", "files"].includes(type)
        ? tr("adminAuto089")
        : "") +
      "</tr></thead><tbody>";
    rows.forEach((r) => {
      h +=
        "<tr>" + keys.map((k) => "<td>" + esc(show(r[k])) + "</td>").join("");
      if (["favorites", "history", "chat", "materials", "files"].includes(type))
        h +=
          '<td><button class="edit-btn action-danger" data-bizdel="' +
          esc(r.id) +
          tr("adminAuto263");
      h += "</tr>";
    });
    return h + "</tbody></table></div>";
  }
  function growthList(rows) {
    if (!rows?.length) return tr("adminAuto264");
    return (
      '<div style="display:grid;gap:10px">' +
      rows
        .map((r) => {
          const c = r.admin_snapshot?.customer || {},
            a = r.analysis || {};
          return (
            '<div style="border:1px solid #e2e8f0;border-radius:14px;padding:13px;background:#fff"><div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div><b style="font-size:15px">' +
            esc(c.name || tr("adminAuto265")) +
            '</b><div style="font-size:12px;color:#667085;margin-top:4px">' +
            esc(c.email || "") +
            " · " +
            esc(c.phone || "") +
            tr("adminAuto266") +
            esc(r.status || "") +
            (r.selected_days
              ? " · " + esc(r.selected_days) + tr("daysUnit")
              : "") +
            '</div></div><button class="primary-btn" data-growth-detail="' +
            esc(r.id) +
            tr("adminAuto267") +
            esc(a.headline || tr("adminAuto268")) +
            tr("adminAuto269") +
            esc(a.priority || "—") +
            "</div></div>"
          );
        })
        .join("") +
      "</div>"
    );
  }
  function section(title, body) {
    return (
      '<section style="border:1px solid #e2e8f0;border-radius:14px;padding:14px;margin:10px 0;background:#fff"><h3 style="margin:0 0 10px">' +
      esc(title) +
      "</h3>" +
      body +
      "</section>"
    );
  }
  function ptxt(v) {
    return (
      '<p style="white-space:pre-wrap;line-height:1.75;margin:6px 0">' +
      esc(show(v) || "—") +
      "</p>"
    );
  }
  function growthDetail(d) {
    const cs = d.case || {},
      a = cs.analysis || {},
      p = cs.profile || {},
      cust = cs.admin_snapshot?.customer || {},
      updates = d.updates || [],
      o = d.order || null;
    let h = tr("adminAuto270");
    h += section(
      tr("adminAuto271"),
      tr("adminAuto272") +
        esc(cust.name || tr("adminAuto214")) +
        tr("adminAuto273") +
        esc(cust.email || "") +
        tr("adminAuto274") +
        esc(cust.phone || "") +
        tr("adminAuto275") +
        esc(o?.order_no || tr("adminAuto276")) +
        (o ? " · " + esc(o.status || "") : "") +
        "</p>",
    );
    h += section(
      tr("adminAuto277"),
      ptxt(a.headline) + ptxt(a.business_snapshot),
    );
    const labels = {
      gender: tr("homeIosNavLockCopy050"),
      age: tr("homeIosNavLockCopy053"),
      experience: tr("adminAuto278"),
      digital: tr("adminAuto279"),
      owner_time: tr("adminAuto280"),
      shop_type: tr("adminAuto281"),
      stores: tr("adminAuto282"),
      manager: tr("adminAuto283"),
      hours: tr("adminAuto284"),
      region: tr("adminAuto285"),
      population: tr("adminAuto286"),
      people: tr("adminAuto287"),
      radius: tr("adminAuto288"),
      competitors: tr("adminAuto289"),
      trend: tr("adminAuto290"),
      customers: tr("adminAuto291"),
      income: tr("adminAuto292"),
      peak: tr("adminAuto293"),
      repeat: tr("adminAuto294"),
      recommend: tr("adminAuto295"),
      best: tr("adminAuto296"),
      push: tr("adminAuto297"),
      reason: tr("adminAuto298"),
      why_choose: tr("adminAuto299"),
      problems: tr("adminAuto300"),
      priority: tr("adminAuto301"),
      tried: tr("adminAuto302"),
      effect: tr("adminAuto303"),
      resources: tr("adminAuto304"),
      avoid: tr("adminAuto305"),
      daily_time: tr("adminAuto306"),
      weekly_days: tr("adminAuto307"),
      expect: tr("adminAuto308"),
    };
    h += section(
      tr("adminAuto309"),
      Object.keys(labels)
        .filter((k) => Object.prototype.hasOwnProperty.call(p, k))
        .map(
          (k) =>
            '<div style="padding:8px 0;border-bottom:1px solid #eef2f6"><b>' +
            esc(labels[k]) +
            "</b>" +
            ptxt(p[k]) +
            "</div>",
        )
        .join(""),
    );
    if (Array.isArray(a.field_analysis) && a.field_analysis.length)
      h += section(
        tr("adminAuto310"),
        a.field_analysis
          .map(
            (x, i) =>
              '<div style="padding:12px 0;border-bottom:1px solid #eef2f6"><b>' +
              (i + 1) +
              ". " +
              esc(x.field || tr("adminAuto311")) +
              "：" +
              esc(x.value || "") +
              "</b>" +
              ptxt(tr("adminAuto312") + (x.finding || "")) +
              ptxt(tr("adminAuto313") + (x.risk || "")) +
              ptxt(tr("adminAuto314") + (x.action || "")) +
              "</div>",
          )
          .join(""),
      );
    if (Array.isArray(a.key_problems) && a.key_problems.length)
      h += section(
        tr("adminAuto315"),
        a.key_problems
          .map(
            (x, i) =>
              '<div style="padding:12px 0;border-bottom:1px solid #eef2f6"><b>' +
              (i + 1) +
              ". " +
              esc(x.problem || tr("adminAuto316")) +
              "</b>" +
              ptxt(tr("adminAuto317") + (x.evidence || "")) +
              ptxt(tr("adminAuto318") + (x.impact || "")) +
              ptxt(tr("adminAuto319") + (x.root_cause || "")) +
              ptxt(tr("adminAuto320") + (x.solution || "")) +
              ptxt(tr("adminAuto321") + (x.priority || "")) +
              "</div>",
          )
          .join(""),
      );
    h += section(
      tr("adminAuto322"),
      ptxt(tr("adminAuto323") + (a.priority || "")) +
        ptxt(a.strategy || a.recommended_direction),
    );
    if (Array.isArray(a.action_program) && a.action_program.length)
      h += section(
        tr("adminAuto324"),
        a.action_program
          .map(
            (x, i) =>
              '<div style="padding:12px 0;border-bottom:1px solid #eef2f6"><b>' +
              (i + 1) +
              ". " +
              esc(x.title || tr("adminAuto325")) +
              "</b>" +
              ptxt(tr("adminAuto326") + (x.reason || "")) +
              ptxt(tr("adminAuto327") + show(x.steps)) +
              ptxt(tr("adminAuto328") + (x.success_metric || "")) +
              "</div>",
          )
          .join(""),
      );
    if (a.plans)
      h += section(
        tr("adminAuto329"),
        ["15", "21", "35"]
          .map((day) => {
            const pl = a.plans[day];
            if (!pl) return "";
            return (
              '<div style="padding:10px 0"><b>' +
              day +
              tr("adminAuto330") +
              esc(pl.goal || "") +
              "</b>" +
              (pl.phases || [])
                .map((x) =>
                  ptxt(
                    (x.days || "") +
                      "｜" +
                      (x.name || "") +
                      "：" +
                      (x.focus || ""),
                  ),
                )
                .join("") +
              "</div>"
            );
          })
          .join(""),
      );
    if (updates.length)
      h += section(
        tr("adminAuto331"),
        updates
          .map((u) => {
            const pl = u.action_plan || {},
              tasks = Array.isArray(pl.tasks)
                ? pl.tasks
                : Array.isArray(pl.actions)
                  ? pl.actions
                  : [],
              fb = u.customer_feedback || {};
            return (
              tr("adminAuto332") +
              esc(u.day_no) +
              tr("adminAuto333") +
              esc(u.status || "") +
              "</h4>" +
              ptxt(tr("adminAuto334") + (pl.objective || pl.focus || "")) +
              tasks
                .map(
                  (x, i) =>
                    '<div style="margin:10px 0;padding:10px;border-radius:10px;background:#f8fafc"><b>' +
                    (i + 1) +
                    ". " +
                    esc(x.task || tr("adminAuto335")) +
                    "</b>" +
                    ptxt(tr("adminAuto326") + (x.why || "")) +
                    ptxt(tr("adminAuto336") + (x.how || "")) +
                    ptxt(tr("adminAuto337") + (x.expected_result || "")) +
                    ptxt(tr("adminAuto328") + (x.done_when || "")) +
                    "</div>",
                )
                .join("") +
              (Object.keys(fb).length
                ? tr("adminAuto338") +
                  Object.values(fb)
                    .map((v, i) => ptxt(i + 1 + ". " + show(v)))
                    .join("") +
                  "</div>"
                : tr("adminAuto339")) +
              "</div>"
            );
          })
          .join(""),
      );
    return h;
  }
  async function openGrowth(id) {
    const box = $("#businessBody");
    box.innerHTML = tr("adminAuto340");
    try {
      const j = await call({ action: "growth_detail", id });
      box.innerHTML = growthDetail(j.data || {});
      $("#growthBack").onclick = () => load("growth");
    } catch (e) {
      box.innerHTML = '<div class="empty">' + esc(e.message) + "</div>";
    }
  }
  async function load(type) {
    const box = $("#businessBody");
    box.innerHTML = tr("adminAuto341");
    try {
      if (type === "growth") {
        const j = await call({
          action: "list",
          resource: "growthcases",
          limit: 300,
        });
        box.innerHTML = growthList(j.data || []);
        box
          .querySelectorAll("[data-growth-detail]")
          .forEach(
            (b) => (b.onclick = () => openGrowth(b.dataset.growthDetail)),
          );
        return;
      }
      const j = await call({ action: "list", resource: type, limit: 300 });
      box.innerHTML = table(j.data || [], type);
      box.querySelectorAll("[data-bizdel]").forEach(
        (b) =>
          (b.onclick = async () => {
            if (!confirm(tr("adminAuto342"))) return;
            try {
              await call({
                action: "delete",
                resource: type,
                id: b.dataset.bizdel,
              });
              load(type);
            } catch (e) {
              alert(e.message);
            }
          }),
      );
    } catch (e) {
      box.innerHTML = '<div class="empty">' + esc(e.message) + "</div>";
    }
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", nav, { once: true });
  else setTimeout(nav, 0);
})();
