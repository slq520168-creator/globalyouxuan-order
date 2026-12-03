(() => {
  "use strict";
  const db = window.gyxSupabase,
    I = window.GYXI18N;
  if (!db || !I) return;
  const cases = new Map(),
    details = new Map(),
    orders = new Map();

  const esc = (v) =>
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
    );
  function val(v) {
    if (Array.isArray(v))
      return (
        v.filter((x) => String(x ?? "").trim()).join("、") ||
        window.GYXI18N.t("memberGrowthFavoriteCopy001")
      );
    if (v && typeof v === "object")
      return (
        Object.values(v)
          .filter((x) => String(x ?? "").trim())
          .join("、") || window.GYXI18N.t("memberGrowthFavoriteCopy001")
      );
    const s = String(v ?? "").trim();
    return s || window.GYXI18N.t("memberGrowthFavoriteCopy001");
  }
  const labels = {
    gender: "growthProfile.gender",
    age: "growthProfile.age",
    experience: "growthProfile.experience",
    digital: "growthProfile.digital",
    owner_time: "growthProfile.owner_time",
    shop_type: "growthProfile.shop_type",
    stores: "growthProfile.stores",
    manager: "growthProfile.manager",
    hours: "growthProfile.hours",
    region: "growthProfile.region",
    population: "growthProfile.population",
    people: "growthProfile.people",
    radius: "growthProfile.radius",
    competitors: "growthProfile.competitors",
    trend: "growthProfile.trend",
    customers: "growthProfile.customers",
    income: "growthProfile.income",
    peak: "growthProfile.peak",
    repeat: "growthProfile.repeat",
    recommend: "growthProfile.recommend",
    best: "growthProfile.best",
    push: "growthProfile.push",
    reason: "growthProfile.reason",
    why_choose: "growthProfile.why_choose",
    problems: "growthProfile.problems",
    priority: "growthProfile.priority",
    tried: "growthProfile.tried",
    effect: "growthProfile.effect",
    resources: "growthProfile.resources",
    avoid: "growthProfile.avoid",
    daily_time: "growthProfile.daily_time",
    weekly_days: "growthProfile.weekly_days",
    expect: "growthProfile.expect",
  };
  function close() {
    document.getElementById("gyxGrowthFavModal")?.remove();
    document.getElementById("gyxGrowthProfileModal")?.remove();
    document.body.classList.remove("modal-open");
    document.body.style.overflow = "";
  }
  function profileModal(caseId) {
    close();
    const d = details.get(caseId) || {},
      p = d.profile || {},
      m = document.createElement("div");
    m.id = "gyxGrowthProfileModal";
    m.className = "modal show open";
    m.setAttribute("aria-hidden", "false");
    const rows = Object.keys(labels)
      .filter((k) => Object.prototype.hasOwnProperty.call(p, k))
      .map((k) => {
        const key = labels[k];
        return `<div style="padding:11px 0;border-bottom:1px solid rgba(120,130,150,.14)"><b style="display:block;margin-bottom:5px">${esc(I.t(key))}</b><span style="line-height:1.65">${esc(val(p[k]))}</span></div>`;
      })
      .join("");
    const next = `<button class="btn" type="button" data-growth-next style="margin-top:14px;width:100%;position:sticky;bottom:calc(82px + env(safe-area-inset-bottom));z-index:4">${esc(window.GYXI18N.t("fixedModulesCopy003"))}</button>`;
    m.innerHTML = `<div class="modal-card" style="max-height:84vh;overflow:auto;padding-bottom:calc(96px + env(safe-area-inset-bottom))"><div class="modal-head" style="position:sticky;top:0;background:inherit;z-index:2"><div><h2>${esc(window.GYXI18N.t("memberGrowthFavoriteCopy002"))}</h2></div><button class="icon-btn" type="button" data-growth-close>✕</button></div><div>${rows || esc(window.GYXI18N.t("memberGrowthFavoriteCopy003"))}</div>${next}</div>`;
    document.body.appendChild(m);
    document.body.classList.add("modal-open");
    document.body.style.overflow = "hidden";
    m.querySelector("[data-growth-close]").onclick = close;
    m.addEventListener("click", (e) => {
      if (e.target === m) close();
    });
    m.querySelector("[data-growth-next]").addEventListener("click", () =>
      orderModal(caseId),
    );
  }
  function orderModal(caseId) {
    close();
    let selectedDays = 0,
      selectedPrice = 0,
      submitting = false;
    const m = document.createElement("div");
    m.id = "gyxGrowthFavModal";
    m.className = "modal show open";
    m.setAttribute("aria-hidden", "false");
    const option = (days, price) =>
      `<label data-growth-option style="display:flex;align-items:center;gap:14px;min-height:72px;padding:0 18px;border-radius:16px;background:linear-gradient(135deg,#7b3cff,#7c43ff);color:#fff;font-size:20px;font-weight:900;box-shadow:0 8px 18px rgba(94,57,255,.18);cursor:pointer"><input type="radio" name="gyxGrowthPlan" value="${days}" data-price="${price}" style="width:26px;height:26px;flex:0 0 auto;accent-color:#ffffff"><span style="flex:1;text-align:center">${days} ${esc(window.GYXI18N.t("memberGrowthFavoriteCopy004"))} · ${price.toFixed(2)} USDT</span></label>`;
    m.innerHTML = `<div class="modal-card" style="max-height:84vh;overflow:auto;padding-bottom:calc(176px + env(safe-area-inset-bottom))"><div class="modal-head"><div><h2>${esc(window.GYXI18N.t("memberGrowthFavoriteCopy005"))}</h2><p>${esc(window.GYXI18N.t("memberGrowthFavoriteCopy006"))}</p></div><button class="icon-btn" type="button" data-growth-close>✕</button></div><div class="form-stack" style="gap:18px">${option(3, 29.99)}${option(7, 59.99)}${option(15, 99.99)}<label style="display:flex;gap:12px;align-items:flex-start;padding:15px;border-radius:14px;background:#f6f8fb;font-weight:800;line-height:1.55"><input id="gyxGrowthConsent" type="checkbox" style="width:24px;height:24px;margin-top:1px;flex:0 0 auto"><span>${esc(window.GYXI18N.t("memberGrowthFavoriteCopy007"))}</span></label><div class="form-message" id="gyxGrowthFavMsg"></div><button class="btn" type="button" data-growth-create disabled style="min-height:66px;width:100%;font-size:21px;font-weight:900;border-radius:16px;position:sticky;bottom:calc(82px + env(safe-area-inset-bottom));z-index:4">${esc(window.GYXI18N.t("fixedModulesCopy003"))}</button></div></div>`;
    document.body.appendChild(m);
    document.body.classList.add("modal-open");
    document.body.style.overflow = "hidden";
    m.querySelector("[data-growth-close]").onclick = close;
    m.addEventListener("click", (e) => {
      if (e.target === m) close();
    });
    const radios = [...m.querySelectorAll('input[name="gyxGrowthPlan"]')],
      options = [...m.querySelectorAll("[data-growth-option]")],
      consent = m.querySelector("#gyxGrowthConsent"),
      create = m.querySelector("[data-growth-create]"),
      msg = m.querySelector("#gyxGrowthFavMsg");
    function refresh() {
      create.disabled = !(selectedDays && consent?.checked) || submitting;
    }
    radios.forEach((r) =>
      r.addEventListener("change", () => {
        selectedDays = Number(r.value);
        selectedPrice = Number(r.dataset.price);
        options.forEach((o) => {
          const x = o.querySelector('input[type="radio"]'),
            on = x?.checked;
          o.style.outline = on ? "4px solid rgba(255,255,255,.95)" : "none";
          o.style.boxShadow = on
            ? "0 0 0 4px rgba(87,45,255,.22),0 10px 24px rgba(94,57,255,.24)"
            : "0 8px 18px rgba(94,57,255,.18)";
          o.style.transform = on ? "scale(1.01)" : "none";
        });
        msg.textContent = window.GYXI18N.t("memberGrowthFavoriteCopy008", {
          v1: selectedDays,
          v2: selectedPrice.toFixed(2),
        });
        msg.className = "form-message show";
        refresh();
      }),
    );
    consent?.addEventListener("change", refresh);
    create.onclick = async () => {
      if (submitting) return;
      if (!selectedDays || !selectedPrice) {
        msg.textContent = window.GYXI18N.t("memberGrowthFavoriteCopy009");
        msg.className = "form-message show";
        return;
      }
      if (!consent?.checked) {
        msg.textContent = window.GYXI18N.t("memberGrowthFavoriteCopy010");
        msg.className = "form-message show";
        return;
      }
      submitting = true;
      refresh();
      create.textContent = window.GYXI18N.t("creatingOrder");
      try {
        if (!window.GYX_ORDER?.create) throw new Error("ORDER_ENTRY_NOT_READY");
        const opened = await window.GYX_ORDER.create("business-growth", {
          case_id: caseId,
          days: selectedDays,
          price_usdt: selectedPrice,
          execution_consent: true,
        });
        if (!opened) throw new Error("ORDER_ENTRY_FAILED");
        close();
      } catch (err) {
        submitting = false;
        refresh();
        create.textContent = window.GYXI18N.t("fixedModulesCopy003");
        msg.textContent = window.GYXI18N.t("memberGrowthFavoriteCopy011");
        msg.className = "form-message show";
      }
    };
  }
  async function sync() {
    let u = null;
    try {
      u = (await window.gyxGetVerifiedUser?.()) || null;
    } catch (e) { window.gyxWarn?.(e); }
    if (!u) return;
    const r = await db
      .from("answer_favorites")
      .select("id,source_case_id")
      .eq("user_id", u.id)
      .eq("product_id", "business-growth");
    if (r.error) return;
    cases.clear();
    details.clear();
    orders.clear();
    (r.data || []).forEach((x) => {
      if (x.source_case_id) cases.set(String(x.id), String(x.source_case_id));
    });
    const ids = [...new Set(cases.values())];
    if (ids.length) {
      const cr = await db
        .from("business_growth_cases")
        .select("id,profile,created_at,status,order_id")
        .eq("user_id", u.id)
        .in("id", ids);
      if (!cr.error) {
        (cr.data || []).forEach((x) => details.set(String(x.id), x));
        const orderIds = [
          ...new Set(
            (cr.data || [])
              .map((x) => Number(x.order_id))
              .filter(Number.isFinite),
          ),
        ];
        if (orderIds.length) {
          const or = await db
            .from("orders")
            .select("id,status,order_no")
            .eq("user_id", u.id)
            .in("id", orderIds);
          if (!or.error)
            (or.data || []).forEach((x) => orders.set(Number(x.id), x));
        }
      }
    }
  }
  window.GYX_GROWTH_FAVORITE = {
    openProfileByFavorite(favId) {
      const caseId = cases.get(String(favId || ""));
      if (caseId) profileModal(caseId);
    },
    sync,
  };
  let syncTimer = 0;
  function schedule(ms = 50) {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(sync, ms);
  }
  window.addEventListener("gyx:member-counts", () => schedule(30));
  window.addEventListener("gyx:payment-state-synced", () => schedule(30));
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", () => schedule(120), {
      once: true,
    });
  else schedule(80);
})();
