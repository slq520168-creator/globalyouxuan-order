(() => {
  "use strict";
  const db = window.gyxSupabase,
    I = window.GYXI18N;
  if (!db || !I) return;
  const t = (k, v) => I.t(k, v),
    panel = document.getElementById("fixedPlansPanel"),
    title = document.getElementById("fixedPlansTitle"),
    list = document.getElementById("fixedPlanList"),
    close = document.getElementById("closeFixedPlans"),
    grid = document.querySelector(".fixed-module-section .module-grid");
  if (!panel || !title || !list || !grid) return;
  const style = document.createElement("style");
  style.textContent = `.fixed-plans-head [data-i18n="fixedPlans"]{display:none!important}[data-fixed-module].active{transform:translateY(-2px);box-shadow:0 12px 26px rgba(20,120,255,.14)!important}.fixed-plans-panel.gyx-inline-open{animation:gyxInlinePlans .22s ease both}@keyframes gyxInlinePlans{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}@media(max-width:640px){.fixed-plans-panel.is-open{max-height:none!important;overflow:visible!important;padding:14px 14px calc(104px + env(safe-area-inset-bottom,0px))!important}.fixed-plan-list{grid-template-columns:1fr 1fr!important;gap:10px!important}.fixed-plan{min-height:158px!important;padding:12px 10px!important;gap:7px!important;justify-content:space-between!important;scroll-margin-bottom:110px}.fixed-plan h3{font-size:14px!important;line-height:1.3!important}.fixed-plan-lead{font-size:11px!important;line-height:1.45!important;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.fixed-plan-price{font-size:19px!important}.fixed-plan .btn{min-height:40px!important;font-size:12px!important}.fixed-module-section{padding-bottom:calc(102px + env(safe-area-inset-bottom,0px))!important}}@media(orientation:landscape) and (max-height:520px){.fixed-module-section .module-grid{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:8px!important}.fixed-module-section .module-card{height:72px!important;min-height:72px!important;padding:7px 6px!important;border-radius:14px!important}.fixed-module-section .module-card strong{font-size:11px!important;line-height:1.08!important}.fixed-module-section .module-card .module-subtitle{max-width:72px!important;margin-top:5px!important;font-size:8.5px!important;line-height:1.22!important}.fixed-module-section{margin-top:8px!important}}.fixed-detail-modal{position:fixed;inset:0;z-index:100500;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(5,15,30,.56);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}.fixed-detail-modal.show{display:flex!important}.fixed-detail-card{position:relative;width:min(100%,560px);max-height:min(82vh,720px);overflow:auto;padding:20px;border:1px solid rgba(20,120,255,.2);border-radius:22px;background:rgba(255,255,255,.98);box-shadow:0 28px 80px rgba(20,55,95,.28);color:#15334e;-webkit-overflow-scrolling:touch}.fixed-detail-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding-right:0}.fixed-detail-head h2{margin:0;padding-right:52px;font-size:24px}.fixed-detail-close{position:absolute;right:18px;top:18px;width:38px;height:38px;border:0;border-radius:12px;background:rgba(20,120,255,.08);color:inherit;font-size:25px}.fixed-detail-lead,.fixed-detail-audience{line-height:1.65}.fixed-detail-list{padding-left:20px;line-height:1.7}.fixed-detail-price{position:static;margin:14px 0 0;font-size:25px;font-weight:900;color:#1478ff;white-space:nowrap}.fixed-detail-price small{font-size:11px;color:#70859b}.fixed-detail-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:18px}.fixed-detail-actions .btn{width:100%}html[data-theme="dark"] .fixed-detail-card{color:#f4f8ff;background:rgba(7,19,33,.98);border-color:rgba(100,160,255,.25)}`;
  document.head.appendChild(style);
  const defs = {
    web: {
      title: "moduleWeb",
      ids: ["web-photo", "web-merchant", "web-brand", "web-enterprise"],
    },
    automation: {
      title: "moduleAutomation",
      ids: [
        "automation-trial",
        "automation-small",
        "automation-team",
        "automation-enterprise",
      ],
    },
    ai: {
      title: "moduleAI",
      ids: ["ai-trial", "ai-content", "ai-office", "ai-enterprise"],
    },
    digital: {
      title: "moduleDigital",
      ids: [
        "digital-trial",
        "digital-study",
        "digital-expert",
        "digital-private",
      ],
    },
  };
  const data = (id) => ({
    name: t(`fixed.${id}.name`),
    lead: t(`fixed.${id}.lead`),
    bullets: t(`fixed.${id}.bullets`),
    audience: t(`fixed.${id}.audience`),
  });
  let cache = null,
    busy = false,
    opened = "";
  async function load() {
    if (cache) return cache;
    const r = await db
      .from("products")
      .select("id,product_name,product_price,description")
      .eq("is_active", true);
    if (r.error) throw r.error;
    cache = new Map((r.data || []).map((x) => [x.id, x]));
    return cache;
  }
  function esc(v) {
    return String(v ?? "").replace(
      /[&<>'\"]/g,
      (s) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          "'": "&#39;",
          '\"': "&quot;",
        })[s],
    );
  }
  async function user() {
    const u = await window.gyxGetVerifiedUser?.();
    if (!u) {
      location.href = "login.html?next=" + encodeURIComponent("shop.html");
      return null;
    }
    return u;
  }
  function compactCard(p) {
    const d = data(p.id);
    return `<article class="fixed-plan"><h3>${esc(d.name)}</h3><p class="fixed-plan-lead">${esc(d.lead)}</p><div class="fixed-plan-price">${Number(p.product_price).toFixed(Number(p.product_price) % 1 ? 2 : 0)} <small>USDT</small></div><button type="button" class="btn fixed-plan-view" data-product-id="${esc(p.id)}">${esc(window.GYXI18N.t("fixedModulesCopy001"))}</button></article>`;
  }
  function resetModule() {
    panel.classList.remove("is-open", "gyx-inline-open");
    panel.classList.add("hidden");
    opened = "";
    document.body.classList.remove("fixed-plans-active", "fixed-detail-active");
    document.querySelectorAll("[data-fixed-module]").forEach((x) => {
      x.setAttribute("aria-expanded", "false");
      x.classList.remove("active");
    });
    document.getElementById("fixedDetailModal")?.classList.remove("show");
    document.body.style.overflow = "";
  }
  function ensureDetail() {
    let m = document.getElementById("fixedDetailModal");
    if (m) return m;
    m = document.createElement("div");
    m.id = "fixedDetailModal";
    m.className = "fixed-detail-modal";
    m.innerHTML =
      '<section class="fixed-detail-card" role="dialog" aria-modal="true"><div class="fixed-detail-head"><h2 id="fixedDetailTitle"></h2><button type="button" class="fixed-detail-close">×</button></div><p id="fixedDetailLead" class="fixed-detail-lead"></p><ul id="fixedDetailList" class="fixed-detail-list"></ul><p id="fixedDetailAudience" class="fixed-detail-audience"></p><div id="fixedDetailPrice" class="fixed-detail-price"></div><div class="fixed-detail-actions"><button type="button" id="fixedDetailFavorite" class="btn btn-secondary"></button><button type="button" id="fixedDetailOrder" class="btn"></button></div></section>';
    document.body.appendChild(m);
    m.addEventListener("click", (e) => {
      if (e.target === m || e.target.closest(".fixed-detail-close")) {
        m.classList.remove("show");
        document.body.classList.remove("fixed-detail-active");
        document.body.style.overflow = "";
      }
    });
    document
      .getElementById("fixedDetailFavorite")
      .addEventListener("click", favoriteCurrent);
    document
      .getElementById("fixedDetailOrder")
      .addEventListener("click", openCheckout);
    return m;
  }
  function showDetail(p) {
    const d = data(p.id),
      m = ensureDetail();
    m.dataset.productId = p.id;
    document.getElementById("fixedDetailTitle").textContent = d.name;
    document.getElementById("fixedDetailLead").textContent = d.lead;
    const ul = document.getElementById("fixedDetailList");
    ul.replaceChildren();
    (Array.isArray(d.bullets) ? d.bullets : []).forEach((x) => {
      const li = document.createElement("li");
      li.textContent = x;
      ul.appendChild(li);
    });
    document.getElementById("fixedDetailAudience").textContent =
      d.audience || "";
    document.getElementById("fixedDetailPrice").innerHTML =
      `${Number(p.product_price).toFixed(Number(p.product_price) % 1 ? 2 : 0)} <small>USDT</small>`;
    const fav = document.getElementById("fixedDetailFavorite");
    fav.disabled = false;
    fav.textContent = window.GYXI18N.t("fixedModulesCopy002");
    const order = document.getElementById("fixedDetailOrder");
    order.disabled = false;
    order.textContent = window.GYXI18N.t("fixedModulesCopy003");
    document.body.classList.add("fixed-detail-active");
    document.body.style.overflow = "hidden";
    m.classList.add("show");
  }
  async function favoriteCurrent() {
    const m = document.getElementById("fixedDetailModal"),
      p = cache?.get(m?.dataset.productId);
    if (!p) return;
    const u = await user();
    if (!u) return;
    const btn = document.getElementById("fixedDetailFavorite"),
      d = data(p.id);
    if (btn.disabled) return;
    btn.disabled = true;
    btn.textContent = window.GYXI18N.t("fixedModulesCopy004");
    const payload = {
      user_id: u.id,
      answer_id: null,
      question: d.name,
      selections: [],
      tier: "fixed",
      product_id: p.id,
      quoted_price: Number(p.product_price || 0),
      matched_title: d.name,
      matched_summary: d.lead,
      updated_at: new Date().toISOString(),
    };
    let timer;
    try {
      const timeout = new Promise((resolve) => {
        timer = setTimeout(
          () => resolve({ error: { message: "timeout" } }),
          3500,
        );
      });
      const r = await Promise.race([
        db.from("answer_favorites").insert(payload),
        timeout,
      ]);
      clearTimeout(timer);
      if (r?.error) {
        const msg = String(r.error.message || "");
        if (/duplicate|unique|already exists/i.test(msg)) {
          btn.textContent = window.GYXI18N.t("fixedModulesCopy005");
          btn.disabled = true;
          return;
        }
        btn.disabled = false;
        btn.textContent = window.GYXI18N.t("fixedModulesCopy002");
        if (msg !== "timeout") alert(window.GYXI18N.t("fixedModulesCopy006"));
        return;
      }
      btn.textContent = window.GYXI18N.t("fixedModulesCopy005");
      btn.disabled = true;
    } catch (e) {
      clearTimeout(timer);
      btn.disabled = false;
      btn.textContent = window.GYXI18N.t("fixedModulesCopy002");
    }
  }
  async function openCheckout() {
    const m = document.getElementById("fixedDetailModal"),
      p = cache?.get(m?.dataset.productId);
    if (!p) return;
    const u = await user();
    if (!u) return;
    if (!window.GYX_ORDER?.create) {
      alert(window.GYXI18N.t("fixedModulesCopy007"));
      return;
    }
    const d = data(p.id);
    m.classList.remove("show");
    document.body.classList.remove("fixed-detail-active");
    document.body.style.overflow = "";
    window.GYX_ORDER.create(p.id, {
      question: d.name,
      selections: [],
      tier: "fixed",
      answer: { title: d.name, answer_summary: d.lead },
    });
  }
  async function openModule(key, btn) {
    if (busy || !defs[key]) return;
    if (opened === key && !panel.classList.contains("hidden")) {
      resetModule();
      return;
    }
    busy = true;
    opened = key;
    document.body.classList.add("fixed-plans-active");
    document.querySelectorAll("[data-fixed-module]").forEach((x) => {
      x.setAttribute("aria-expanded", "false");
      x.classList.remove("active");
    });
    btn?.setAttribute("aria-expanded", "true");
    btn?.classList.add("active");
    grid.insertAdjacentElement("afterend", panel);
    title.textContent = t(defs[key].title);
    list.innerHTML = `<div class="loading-card">${esc(t("fixedLoading"))}</div>`;
    panel.classList.remove("hidden", "gyx-inline-open");
    requestAnimationFrame(() =>
      panel.classList.add("is-open", "gyx-inline-open"),
    );
    try {
      const mm = await load();
      const items = defs[key].ids.map((id) => mm.get(id)).filter(Boolean);
      list.innerHTML = items.length
        ? items.map(compactCard).join("")
        : `<div class="empty-state">${esc(t("fixedEmpty"))}</div>`;
    } catch {
      list.innerHTML = `<div class="empty-state">${esc(t("fixedLoadFailed"))}</div>`;
    } finally {
      busy = false;
    }
  }
  document.addEventListener(
    "click",
    (e) => {
      const b = e.target.closest("[data-fixed-module]");
      if (b) {
        e.preventDefault();
        openModule(b.dataset.fixedModule, b);
        return;
      }
      const view = e.target.closest(".fixed-plan-view");
      if (view) {
        e.preventDefault();
        e.stopPropagation();
        const p = cache?.get(view.dataset.productId);
        if (p) showDetail(p);
      }
    },
    true,
  );
  close?.addEventListener("click", (e) => {
    e.preventDefault();
    resetModule();
  });
})();
