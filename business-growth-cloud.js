(() => {
  "use strict";
  const FN = "business-growth-plan",
    $ = (s, r = document) => r.querySelector(s),
    I = window.GYXI18N;
  let savedCase = null,
    selected = null;

  const t = (k) => (I?.t ? I.t(k) : k);
  function client() {
    return (
      window.supabaseClient ||
      window.supabase ||
      window.sb ||
      window.gyxSupabase ||
      null
    );
  }
  async function getClient() {
    const c = client();
    if (c?.functions?.invoke) return c;
    for (const k of Object.keys(window)) {
      try {
        const x = window[k];
        if (x?.functions?.invoke && x?.auth?.getSession) return x;
      } catch (e) { window.gyxWarn?.(e); }
    }
    throw new Error("CLIENT_NOT_READY");
  }
  function esc(v) {
    return String(v ?? "").replace(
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
  }
  function savedView(host, data) {
    savedCase = data?.case_id || savedCase;
    selected = null;
    host.innerHTML = `<div class="gyx-profile-card gyx-save-result"><h2 class="gyx-profile-title">${esc(t("growthSaved"))}</h2><div class="gyx-profile-alert">${esc(t("growthSavedLead"))}</div><h3 class="gyx-order-title">${esc(t("growthChoosePlan"))}</h3><div class="gyx-order-plans"><button type="button" data-days="3" data-price="29.99"><b>3 ${t("daysUnit")}</b><strong>29.99 U</strong></button><button type="button" data-days="7" data-price="59.99"><b>7 ${t("daysUnit")}</b><strong>59.99 U</strong></button><button type="button" data-days="15" data-price="99.99"><b>15 ${t("daysUnit")}</b><strong>99.99 U</strong></button></div><label class="gyx-order-agree"><input type="checkbox" class="gyx-order-check"><span>${esc(t("growthAgree"))}</span></label><button type="button" class="gyx-order-create" disabled>${esc(t("growthCreateOrder"))}</button><button type="button" class="gyx-favorite-link">${esc(t("growthGoFavorites"))}</button><div class="gyx-order-inline-msg" aria-live="polite"></div></div>`;
    $(".gyx-favorite-link", host).onclick = () =>
      (location.href = "member.html#favorites");
    host.querySelectorAll(".gyx-order-plans button").forEach(
      (b) =>
        (b.onclick = () => {
          host
            .querySelectorAll(".gyx-order-plans button")
            .forEach((x) => x.classList.remove("is-selected"));
          b.classList.add("is-selected");
          selected = {
            days: Number(b.dataset.days),
            price: Number(b.dataset.price),
          };
          syncCreate(host);
        }),
    );
    $(".gyx-order-check", host).onchange = () => syncCreate(host);
    $(".gyx-order-create", host).onclick = () => createOrder(host);
  }
  function syncCreate(host) {
    const check = $(".gyx-order-check", host),
      btn = $(".gyx-order-create", host);
    if (btn) btn.disabled = !(savedCase && selected && check?.checked);
  }
  async function createOrder(host) {
    if (!savedCase || !selected || !$(".gyx-order-check", host)?.checked)
      return;
    const btn = $(".gyx-order-create", host),
      msg = $(".gyx-order-inline-msg", host);
    btn.disabled = true;
    btn.textContent = t("growthCreating");
    msg.textContent = "";
    try {
      const match = {
        case_id: savedCase,
        days: selected.days,
        price_usdt: selected.price,
        execution_consent: true,
      };
      if (!window.GYX_ORDER?.create) throw new Error("ORDER_ENTRY_NOT_READY");
      const opened = await window.GYX_ORDER.create("business-growth", match);
      if (!opened) throw new Error("ORDER_ENTRY_FAILED");
      $(".gyx-save-result", host)?.remove();
    } catch (e) {
      btn.disabled = false;
      btn.textContent = t("growthCreateOrder");
      msg.textContent = t("growthOrderHold");
    }
  }
  function setSubmitState(host, busy, msg = "") {
    const btn = $(".gyx-profile-submit", host);
    if (btn) {
      btn.disabled = busy;
      btn.dataset.originalText = btn.dataset.originalText || btn.textContent;
      if (busy) btn.textContent = t("growthSaving");
      else btn.textContent = btn.dataset.originalText || btn.textContent;
    }
    let note = $(".gyx-submit-inline-msg", host);
    if (!note && btn) {
      note = document.createElement("div");
      note.className = "gyx-submit-inline-msg";
      btn.insertAdjacentElement("afterend", note);
    }
    if (note) note.textContent = msg;
  }
  async function recoverSaved(c, since) {
    try {
      const { data: u } = await c.auth.getUser();
      if (!u?.user?.id) return null;
      const r = await c
        .from("answer_favorites")
        .select("id,source_case_id,created_at")
        .eq("user_id", u.user.id)
        .eq("product_id", "business-growth")
        .gte("created_at", since)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (r.error || !r.data?.source_case_id) return null;
      return {
        ok: true,
        case_id: r.data.source_case_id,
        favorite_id: r.data.id,
        status: "saved",
        recovered: true,
      };
    } catch {
      return null;
    }
  }
  async function submit(detail) {
    const host = $(".gyx-gate") || $(".gyx-profile");
    if (!host) return;
    const c = await getClient(),
      { data: s } = await c.auth.getSession();
    if (!s?.session) throw new Error("LOGIN_REQUIRED");
    setSubmitState(host, true, "");
    const started = new Date(Date.now() - 5000).toISOString();
    const { data, error } = await c.functions.invoke(FN, {
      body: {
        profile: detail.profile || detail.answers || detail,
        gate_answers: detail.gate_answers || detail.gate || [],
        locale: I?.locale || "zh",
      },
    });
    if (error || !data?.ok) {
      const recovered = await recoverSaved(c, started);
      if (recovered) {
        savedView(host, recovered);
        return;
      }
      setSubmitState(host, false, "");
      throw error || new Error(data?.error || "SAVE_FAILED");
    }
    savedView(host, data);
  }
  window.addEventListener("gyx:growth-profile-submit", async (e) => {
    const detail = e.detail || {};
    try {
      await submit(detail);
    } catch (err) {
      const host = $(".gyx-gate") || $(".gyx-profile");
      if (!host) return;
      if (err?.message === "LOGIN_REQUIRED") {
        setSubmitState(host, false, t("growthLogin"));
        const note = $(".gyx-submit-inline-msg", host);
        if (note)
          note.innerHTML = `${esc(t("growthLogin"))} <a href="login.html?next=shop.html">${esc(t("goLogin"))}</a>`;
        return;
      }
      setSubmitState(host, false, "");
    }
  });
  const st = document.createElement("style");
  st.textContent =
    '.gyx-fullscreen main{padding-bottom:calc(110px + env(safe-area-inset-bottom,0px))!important}.gyx-profile-card{padding-bottom:26px!important}.gyx-profile-actions{position:static!important;bottom:auto!important;z-index:auto!important;margin-top:18px!important;padding:10px 0 calc(90px + env(safe-area-inset-bottom,0px))!important;background:none!important}.gyx-profile-submit{display:block!important;visibility:visible!important;opacity:1!important;position:relative!important;z-index:2!important;min-height:58px!important}.gyx-profile-submit:disabled{opacity:.65!important}.gyx-field:last-of-type{margin-bottom:14px!important}.gyx-save-result{position:fixed!important;inset:0!important;z-index:2147483644!important;width:100%!important;max-width:none!important;min-height:100dvh!important;margin:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;overflow-y:auto!important;padding:calc(env(safe-area-inset-top,0px) + 72px) 20px calc(120px + env(safe-area-inset-bottom,0px))!important;background:#fff!important}.gyx-favorite-link,.gyx-order-create{width:100%;min-height:52px;border:0;border-radius:14px;font-size:16px;font-weight:900}.gyx-favorite-link{background:#eef2f7;color:#182230;margin-top:10px}.gyx-order-title{margin:6px 0 12px;color:#182230}.gyx-order-plans{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.gyx-order-plans button{min-height:82px;border:1px solid #d8e0ea;border-radius:14px;background:#fff;color:#182230;display:grid;place-items:center;padding:10px 6px}.gyx-order-plans button b{font-size:15px}.gyx-order-plans button strong{font-size:22px}.gyx-order-plans button.is-selected{background:#182230;color:#fff;outline:2px solid #182230}.gyx-order-agree{display:flex;gap:10px;align-items:flex-start;margin:16px 0;padding:13px;border-radius:13px;background:#f5f7fa;color:#182230;font-size:13px;font-weight:800;line-height:1.55}.gyx-order-agree input{width:22px;height:22px;flex:0 0 auto;margin:0}.gyx-order-create{background:#182230;color:#fff}.gyx-order-create:disabled{opacity:.38}.gyx-order-inline-msg,.gyx-submit-inline-msg{min-height:20px;margin-top:9px;color:#667085;font-size:13px;line-height:1.5;text-align:center}.gyx-submit-inline-msg a{font-weight:900}html[data-theme="dark"] .gyx-save-result{background:#0d1b30!important}html[data-theme="dark"] .gyx-order-title,html[data-theme="dark"] .gyx-order-agree{color:#f8fafc}html[data-theme="dark"] .gyx-order-plans button,html[data-theme="dark"] .gyx-order-agree{background:#101f35;color:#f8fafc;border-color:#26364c}html[data-theme="dark"] .gyx-extra-strip{background:linear-gradient(145deg,#0d1b30,#101f35)!important;color:#f8fafc!important;border-color:rgba(122,180,255,.20)!important;box-shadow:0 10px 26px rgba(0,0,0,.18)!important}html[data-theme="dark"] .gyx-extra-strip strong,html[data-theme="dark"] .gyx-extra-strip span{color:#f8fafc!important}';
  document.head.appendChild(st);
})();
