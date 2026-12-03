(() => {
  "use strict";
  if (window.__GYX_MEMBER_PROFILE_SUPPORT_V4__) return;
  window.__GYX_MEMBER_PROFILE_SUPPORT_V4__ = true;
  const db = window.gyxSupabase,
    panel = document.getElementById("supportPanel"),
    list = document.getElementById("supportAiList"),
    form = document.getElementById("supportAiForm"),
    input = document.getElementById("supportAiInput");
  if (!db || !panel || !list || !form || !input) return;
  if (
    !window.GYXSupportPay &&
    !document.querySelector("script[data-gyx-support-pay]")
  ) {
    const sp = document.createElement("script");
    sp.src = "support-payment-intent.js?v=b375f5c84a";
    sp.defer = true;
    sp.dataset.gyxSupportPay = "1";
    document.head.appendChild(sp);
  }
  if (!window.GYXLearn && !document.querySelector("script[data-gyx-learn]")) {
    const sc = document.createElement("script");
    sc.src = "learning-loop.js?v=678a85ad4f";
    sc.defer = true;
    sc.dataset.gyxLearn = "1";
    document.head.appendChild(sc);
  }
  const I = window.GYXI18N,
    t = (key, vars) => I.t(key, vars);
  const F = [
    [/微信|wechat/i, "memberProfileSupportWechat", "wechat"],
    [/电话|手机号|phone/i, "memberProfileSupportPhone", "phone"],
    [/telegram/i, "memberProfileSupportTelegram", "telegram"],
    [/whatsapp/i, "memberProfileSupportWhatsapp", "whatsapp"],
    [/邮箱|email/i, "memberProfileSupportEmail", "email"],
    [/姓名|名字|name/i, "memberProfileSupportName", "display_name"],
    [/语言|language|ភាសា/i, "memberProfileSupportLanguage", "locale"],
  ];
  let state = { stage: "choose", label: "", key: "", value: "", requestId: "" },
    submitting = false;
  const esc = (s) =>
    String(s ?? "").replace(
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
  function add(role, text, buttons = false) {
    const m = document.createElement("div");
    m.className = "support-ai-msg " + role;
    m.innerHTML = `<b>${role === "user" ? t("memberProfileSupportUserRole") : t("memberProfileSupportAgentRole")}</b><div>${esc(text).replace(/\n/g, "<br>")}</div>`;
    if (buttons) {
      const a = document.createElement("div");
      a.className = "member-profile-actions-final";
      a.innerHTML = `<button type="button" data-profile-action="edit" class="edit">${t("memberProfileSupportEdit")}</button><button type="button" data-profile-action="cancel" class="cancel">${t("memberProfileSupportCancel")}</button><button type="button" data-profile-action="confirm" class="confirm">${t("memberProfileSupportOk")}</button>`;
      m.appendChild(a);
    }
    list.appendChild(m);
    list.scrollTop = list.scrollHeight;
  }
  function show() {
    panel.classList.add("show", "open");
    panel.setAttribute("aria-hidden", "false");
    panel.dataset.mode = "member-profile-only";
    const h = panel.querySelector("h2");
    if (h) h.textContent = t("memberProfileSupportTitle");
  }
  function field(s) {
    for (const [r, label, key] of F)
      if (r.test(String(s))) return { label: t(label), key };
    return null;
  }
  function valid(k, v) {
    v = String(v || "").trim();
    if (v.length < 2 || v.length > 120 || /[\uFFFD]/.test(v)) return false;
    if (k === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    if (k === "phone") return /^\+?[0-9 ()-]{6,25}$/.test(v);
    if (["wechat", "telegram"].includes(k))
      return /^[\p{L}\p{N}@._-]{2,64}$/u.test(v);
    return true;
  }
  async function user() {
    return await window.gyxGetVerifiedUser?.();
  }
  async function latest() {
    const u = await user();
    if (!u) return null;
    const r = await db
      .from("member_profile_change_requests")
      .select("id,status,created_at")
      .eq("user_id", u.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    return r.error ? null : r.data;
  }
  async function submitOnce() {
    if (submitting || state.stage !== "confirm") return;
    submitting = true;
    const box = panel.querySelector(".member-profile-actions-final");
    box?.querySelectorAll("button").forEach((b) => (b.disabled = true));
    try {
      const u = await user();
      if (!u) throw 0;
      const pr = await db
        .from("profiles")
        .select(
          "display_name,phone,wechat,telegram,whatsapp,locale,member_level,valid_order_count,total_spent,created_at",
        )
        .eq("user_id", u.id)
        .maybeSingle();
      if (pr.error) throw pr.error;
      const changes = {},
        requestedEmail = state.key === "email" ? state.value : null;
      if (state.key !== "email") changes[state.key] = state.value;
      const ins = await db
        .from("member_profile_change_requests")
        .insert({
          user_id: u.id,
          support_session_id: "member-profile-" + Date.now(),
          raw_request: `${state.label}: ${state.value}`,
          current_email: u.email || null,
          requested_email: requestedEmail,
          current_profile: pr.data || {},
          requested_changes: changes,
          status: "pending",
        })
        .select("id")
        .single();
      if (ins.error) throw ins.error;
      state = {
        stage: "waiting",
        label: "",
        key: "",
        value: "",
        requestId: ins.data.id,
      };
      box?.remove();
      add("assistant", t("memberProfileSupportSubmitted"));
    } catch (e) {
      console.error(e);
      box?.querySelectorAll("button").forEach((b) => (b.disabled = false));
      add("assistant", t("memberProfileSupportFail"));
    } finally {
      submitting = false;
    }
  }
  async function open() {
    show();
    list.innerHTML = "";
    const r = await latest();
    if (r?.status === "pending") {
      state = {
        stage: "waiting",
        label: "",
        key: "",
        value: "",
        requestId: r.id,
      };
      add("assistant", t("memberProfileSupportWaiting"));
    } else if (r?.status === "approved") {
      state = { stage: "choose", label: "", key: "", value: "", requestId: "" };
      add("assistant", t("memberProfileSupportApproved"));
      window.dispatchEvent(new CustomEvent("gyx:profile-updated"));
    } else if (r?.status === "rejected") {
      state = { stage: "choose", label: "", key: "", value: "", requestId: "" };
      add("assistant", t("memberProfileSupportRejected"));
    } else {
      state = { stage: "choose", label: "", key: "", value: "", requestId: "" };
      add("assistant", t("memberProfileSupportHello"));
    }
    input.placeholder =
      state.stage === "waiting"
        ? t("memberProfileSupportWaiting")
        : t("memberProfileSupportChoose");
    setTimeout(() => input.focus(), 50);
  }
  async function learnUnknown(m) {
    const L = window.GYXLearn;
    let kb = null;
    try {
      kb = await L?.supportLookup?.(m, "member");
    } catch (e) { window.gyxWarn?.(e); }
    if (kb) add("assistant", kb.answer);
    add("assistant", t("memberProfileSupportChoose"));
    try {
      L?.logSupport?.({
        channel: "member",
        question: m,
        source: kb ? "kb" : "none",
        kbId: kb?.kbId || null,
        answered: !!kb,
      });
    } catch (e) { window.gyxWarn?.(e); }
  }
  window.GYX_OPEN_PROFILE_SUPPORT = open;
  form.addEventListener(
    "submit",
    (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      const m = input.value.trim();
      if (!m) return;
      input.value = "";
      add("user", m);
      const PAY = window.GYXSupportPay;
      if (
        (state.stage === "choose" || state.stage === "waiting") &&
        PAY?.isPaymentIntent?.(m)
      ) {
        PAY.open()
          .then((r) => add("assistant", r.text))
          .catch((err) => console.error("support payment open failed", err));
        try {
          window.GYXLearn?.logSupport?.({
            channel: "member",
            question: m,
            topic: "payment",
            source: "rule",
            kbId: null,
            answered: true,
          });
        } catch (e) { window.gyxWarn?.(e); }
        return;
      }
      if (state.stage === "waiting") {
        add("assistant", t("memberProfileSupportWaiting"));
        return;
      }
      if (state.stage === "choose") {
        const f = field(m);
        if (!f) {
          learnUnknown(m);
          return;
        }
        state = {
          stage: "value",
          label: f.label,
          key: f.key,
          value: "",
          requestId: "",
        };
        add("assistant", t("memberProfileSupportNeed", { field: f.label }));
        return;
      }
      if (state.stage === "value" || state.stage === "edit") {
        if (!valid(state.key, m)) {
          add("assistant", t("memberProfileSupportInvalid"));
          return;
        }
        state.value = m;
        state.stage = "confirm";
        add(
          "assistant",
          t("memberProfileSupportCheck", { field: state.label, value: m }),
          true,
        );
      }
    },
    true,
  );
  panel.addEventListener(
    "click",
    (e) => {
      const b = e.target.closest("[data-profile-action]");
      if (!b) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const a = b.dataset.profileAction;
      if (a === "edit") {
        b.parentElement.remove();
        state.stage = "edit";
        input.focus();
      } else if (a === "cancel") {
        b.parentElement.remove();
        state = {
          stage: "choose",
          label: "",
          key: "",
          value: "",
          requestId: "",
        };
        add("assistant", t("memberProfileSupportCancelTip"));
      } else if (a === "confirm") submitOnce();
    },
    true,
  );
  document.addEventListener(
    "click",
    (e) => {
      const b = e.target.closest?.(".member-v2-edit");
      if (!b) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      open();
    },
    true,
  );
  const st = document.createElement("style");
  st.textContent = `#supportPanel .member-profile-actions-final{display:grid;grid-template-columns:1fr;gap:10px;margin-top:14px}#supportPanel .member-profile-actions-final button{min-height:48px;border-radius:12px;font-size:16px;font-weight:800;border:2px solid transparent}#supportPanel .member-profile-actions-final .edit{background:#eaf3ff;color:#135fb8;border-color:#7db4f4}#supportPanel .member-profile-actions-final .cancel{background:#fff0f0;color:#b42318;border-color:#f0a3a3}#supportPanel .member-profile-actions-final .confirm{background:#16794b;color:#fff;border-color:#16794b}`;
  document.head.appendChild(st);
})();
