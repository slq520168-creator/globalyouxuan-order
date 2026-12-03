(() => {
  "use strict";
  const $ = (s) => document.querySelector(s),
    E = (v) =>
      String(v ?? "").replace(
        /[&<>"']/g,
        (m) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot",
            "'": "&#39;",
          })[m],
      ),
    I = window.GYXI18N,
    db = window.gyxSupabase;
  if (!I || !db) return;

  const t = (k, v) => I.t(k, v),
    lang = () => I.locale || "zh",
    day = (n) => t("dayLabel", { count: n }),
    daysLabel = () => t("daysUnit");
  let timer = 0,
    loading = false;
  async function invoke(body) {
    const { data: s } = await db.auth.getSession();
    if (!s?.session) throw Error(t("growthExecLogin"));
    const { data, error } = await db.functions.invoke(
      "business-growth-execution",
      { body: { ...body, locale: lang() } },
    );
    if (error || data?.error)
      throw Error(data?.message || data?.error || "EXECUTION_PENDING");
    return data;
  }
  function planHtml(u) {
    const p = u?.action_plan || {},
      acts = Array.isArray(p.tasks)
        ? p.tasks
        : Array.isArray(p.actions)
          ? p.actions
          : [],
      rec = Array.isArray(p.records)
        ? p.records
        : Array.isArray(p.record)
          ? p.record
          : [],
      qs = Array.isArray(p.customer_questions)
        ? p.customer_questions
        : Array.isArray(p.feedback_questions)
          ? p.feedback_questions
          : [];
    return `<div class="gx-day"><div class="gx-day-head"><b>${E(day(u.day_no))}</b><span>${E(p.focus || t("growthExecToday"))}</span></div>${p.objective ? `<div class="gx-objective"><b>${E(t("growthExecObjective"))}</b><p>${E(p.objective)}</p></div>` : ""}${acts.map((a, i) => `<div class="gx-task"><strong>${i + 1}. ${E(a.task)}</strong>${a.why ? `<div class="gx-task-line"><b>${E(t("growthExecWhy"))}</b><p>${E(a.why)}</p></div>` : ""}<div class="gx-task-line"><b>${E(t("growthExecHow"))}</b><p>${E(a.how || "")}</p></div>${a.expected_result ? `<div class="gx-task-line"><b>${E(t("growthExecExpected"))}</b><p>${E(a.expected_result)}</p></div>` : ""}<small>${E(t("growthExecStandard"))}：${E(a.done_when || "")}</small></div>`).join("")}${rec.length ? `<div class="gx-record"><b>${E(t("growthExecRecord"))}</b>${rec.map((x) => `<span>• ${E(x)}</span>`).join("")}</div>` : ""}${p.warning ? `<div class="gx-warning">${E(t("growthExecWarning"))}：${E(p.warning)}</div>` : ""}<form class="gx-feedback" data-case="${E(u.case_id)}" data-day="${E(u.day_no)}"><b>${E(t("growthExecFeedback"))}</b>${qs.map((q, i) => `<label>${i + 1}. ${E(q)}<textarea name="q${i}" required></textarea></label>`).join("")}<label>${E(t("growthExecExtra"))}<textarea name="note" placeholder="${E(t("growthExecPlaceholder"))}"></textarea></label><button type="submit">${E(t("growthExecSubmit"))}</button><div class="gx-msg"></div></form></div>`;
  }
  function schedule(ms = 8000) {
    clearTimeout(timer);
    timer = setTimeout(() => load().catch(() => {}), ms);
  }
  function bindCaseToggles(root) {
    root.querySelectorAll(".gx-case-toggle").forEach((btn) => {
      btn.onclick = () => {
        const body = btn.closest(".gx-case")?.querySelector(".gx-case-body");
        if (!body) return;
        const open = body.style.display !== "none";
        body.style.display = open ? "none" : "block";
        btn.textContent = open ? t("growthExecView") : t("growthExecHide");
        btn.setAttribute("aria-expanded", String(!open));
      };
    });
  }
  async function load() {
    if (loading) return;
    loading = true;
    try {
      const list = $("#downloadList");
      if (!list) {
        schedule(5000);
        return;
      }
      list
        .querySelectorAll('.gx-case[data-growth-timeline="1"]')
        .forEach((n) => n.remove());
      const {
        data: { user },
      } = await db.auth.getUser();
      if (!user) return;
      const { data: cases, error } = await db
        .from("business_growth_cases")
        .select("id,status,selected_days,current_day,order_id,created_at")
        .eq("user_id", user.id)
        .not("order_id", "is", null)
        .order("created_at", { ascending: false })
        .limit(5);
      if (error) throw error;
      if (!cases?.length) return;
      let needsPoll = false;
      const latestUpdate = (id) =>
        db
          .from("business_growth_updates")
          .select("*")
          .eq("case_id", id)
          .order("day_no", { ascending: false })
          .limit(1)
          .then(
            (r) => r?.data?.[0] || null,
            () => null,
          );
      const [{ data: ordRows }, upList] = await Promise.all([
        db
          .from("orders")
          .select("id,status,order_no")
          .in("id", [...new Set(cases.map((c) => c.order_id))]),
        Promise.all(cases.map((c) => latestUpdate(c.id))),
      ]);
      const ordMap = new Map((ordRows || []).map((r) => [String(r.id), r]));
      for (const [ci, c] of cases.entries()) {
        const o = ordMap.get(String(c.order_id));
        if (!o) continue;
        const paid = ["paid", "delivered", "completed", "active"].includes(
          o.status,
        );
        let u = upList[ci];
        if (paid && !Number(c.current_day)) {
          try {
            await invoke({ action: "start", case_id: c.id });
          } catch (e) { window.gyxWarn?.(e); }
          needsPoll = true;
          u = await latestUpdate(c.id);
        }
        if (!paid) needsPoll = true;
        const card = document.createElement("div");
        card.className = "gx-case";
        card.dataset.growthTimeline = "1";
        card.dataset.createdAt = String(c.created_at || "");
        card.innerHTML = `<div class="gx-case-title"><div><b>${E(t("growthExecTitle"))}</b><span>${E(I.t("orderNo"))} ${E(o.order_no || "")} · ${E(c.selected_days)} ${E(daysLabel())}</span></div><button class="gx-case-toggle" type="button" aria-expanded="false">${E(t("growthExecView"))}</button></div><div class="gx-case-body" style="display:none">${u ? planHtml(u) : `<div class="gx-empty">${E(paid ? t("growthExecPreparing") : t("growthExecPay"))}</div>`}</div>`;
        list.appendChild(card);
      }
      bindCaseToggles(list);
      list.querySelectorAll(".gx-feedback").forEach(
        (f) =>
          (f.onsubmit = async (e) => {
            e.preventDefault();
            const btn = f.querySelector("button"),
              msg = f.querySelector(".gx-msg"),
              fd = new FormData(f),
              answers = {};
            for (const [k, v] of fd.entries()) answers[k] = String(v).trim();
            btn.disabled = true;
            msg.textContent = t("growthExecGenerating");
            try {
              const j = await invoke({
                action: "feedback",
                case_id: f.dataset.case,
                day: Number(f.dataset.day),
                feedback: answers,
              });
              msg.textContent = j.completed
                ? t("growthExecDone")
                : t("growthExecSaved");
              schedule(700);
            } catch {
              msg.textContent = t("growthExecPreparing");
              btn.disabled = false;
            }
          }),
      );
      if (needsPoll) schedule(8000);
    } finally {
      loading = false;
    }
  }
  function install() {
    document.getElementById("growthExecution")?.remove();
    document.getElementById("growthExecutionLive")?.remove();
    const st = document.createElement("style");
    st.textContent =
      '.gx-case{border:1px solid #e1e7ef;border-radius:16px;padding:14px;background:#fff}.gx-case-title{display:flex;justify-content:space-between;align-items:center;gap:10px}.gx-case-title b,.gx-case-title span{display:block}.gx-case-title span{font-size:12px;color:#667085;margin-top:4px}.gx-case-toggle{flex:0 0 auto;min-height:40px;padding:0 14px;border:0;border-radius:10px;background:#172033;color:#fff;font-weight:800}.gx-day{margin-top:14px}.gx-day-head{display:flex;gap:8px;align-items:center;margin-bottom:10px}.gx-day-head b{font-size:20px}.gx-objective,.gx-task,.gx-record,.gx-warning{padding:12px;border-radius:12px;background:#f6f8fb;margin:8px 0}.gx-objective p{margin:6px 0 0;line-height:1.65}.gx-task{padding:14px}.gx-task>strong{display:block;font-size:15px;margin-bottom:9px}.gx-task-line{margin:8px 0}.gx-task-line b{font-size:12px;color:#475467}.gx-task-line p{margin:4px 0;line-height:1.7}.gx-task small,.gx-record span{display:block;color:#667085;line-height:1.65}.gx-warning{background:#fff8e8}.gx-feedback{display:grid;gap:11px;margin-top:14px}.gx-feedback>b{font-size:15px}.gx-feedback label{display:grid;gap:5px;font-size:13px;font-weight:700}.gx-feedback textarea{width:100%;min-height:86px;border:1px solid #d8e0ea;border-radius:11px;padding:10px;font:inherit}.gx-feedback button{min-height:48px;border:0;border-radius:12px;background:#172033;color:white;font-weight:800}.gx-msg,.gx-empty{padding:12px;color:#667085}html[data-theme="dark"] .gx-case{background:#0d1b30;border-color:#26364c}html[data-theme="dark"] .gx-objective,html[data-theme="dark"] .gx-task,html[data-theme="dark"] .gx-record{background:#101f35}html[data-theme="dark"] .gx-warning{background:#302611}';
    document.head.appendChild(st);
    schedule(900);
    document.addEventListener("gyx:languagechange", () => schedule(50));
    document.addEventListener("member:opened", (e) => {
      if (e.target?.id === "downloads") schedule(50);
    });
    document.addEventListener("gyx:member-counts", () => schedule(50));
    window.addEventListener("pageshow", () => schedule(300));
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", install, { once: true });
  else install();
})();
