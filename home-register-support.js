(() => {
  "use strict";
  if (window.__GYX_HOME_REGISTER_SUPPORT__) return;
  window.__GYX_HOME_REGISTER_SUPPORT__ = true;
  const panel = document.getElementById("supportPanel");
  if (!panel) return;
  const db = window.gyxSupabase,
    I = window.GYXI18N,
    t = (key, vars) => I.t(key, vars);
  let warnings = 0,
    lastTopic = "",
    rounds = 0,
    lastLearnId = null;
  const esc = (s) =>
    String(s || "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot",
          "'": "&#39;",
        })[c],
    );
  let backdrop = null;
  function ensureStyle() {
    if (document.getElementById("gyxHomeRegisterSupportStyle")) return;
    const s = document.createElement("style");
    s.id = "gyxHomeRegisterSupportStyle";
    s.textContent = `#gyxRegisterSupportBackdrop{position:fixed;inset:0;z-index:144;background:rgba(9,24,43,.28);backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);opacity:0;visibility:hidden;pointer-events:none;transition:.16s ease}#gyxRegisterSupportBackdrop.show{opacity:1;visibility:visible;pointer-events:auto}#supportPanel.gyx-register-support{left:50%!important;right:auto!important;top:50%!important;bottom:auto!important;transform:translate(-50%,-50%)!important;width:min(calc(100% - 32px),430px)!important;height:auto!important;max-height:min(78dvh,640px)!important;overflow:auto!important;padding:20px!important;border-radius:20px!important;display:block!important;z-index:145!important;box-shadow:0 24px 70px rgba(22,54,88,.28)!important}#supportPanel.gyx-register-support:not(.show):not(.open):not(.active){visibility:hidden!important;opacity:0!important;pointer-events:none!important}#supportPanel.gyx-register-support.show,#supportPanel.gyx-register-support.open,#supportPanel.gyx-register-support.active{visibility:visible!important;opacity:1!important;pointer-events:auto!important}#supportPanel.gyx-register-support .eyebrow{margin:0 0 8px!important}#supportPanel.gyx-register-support h2{margin:0 44px 12px 0!important;font-size:24px!important;line-height:1.2!important}#supportPanel.gyx-register-support .support-ai-list{display:grid!important;gap:8px!important;max-height:280px!important;min-height:0!important;overflow:auto!important;margin:0 0 12px!important;padding:0!important}#supportPanel.gyx-register-support .support-ai-msg{width:fit-content!important;max-width:82%!important;padding:10px 12px!important;border-radius:14px!important;line-height:1.5!important;font-size:14px!important;text-align:left!important;word-break:break-word!important}#supportPanel.gyx-register-support .support-ai-msg.assistant{justify-self:start!important;background:#eef4fb!important;color:#17304f!important;border-bottom-left-radius:5px!important}#supportPanel.gyx-register-support .support-ai-msg.user{justify-self:end!important;background:linear-gradient(135deg,#2478ff,#6551ff)!important;color:#fff!important;border-bottom-right-radius:5px!important}#supportPanel.gyx-register-support .support-ai-msg b{display:block!important;margin-bottom:3px!important;font-size:12px!important}#supportPanel.gyx-register-support .support-ai-msg.user b{color:rgba(255,255,255,.84)!important;text-align:right!important}#supportPanel.gyx-register-support .support-ai-msg.assistant b{color:#55708f!important}#supportPanel.gyx-register-support .support-ai-form{display:grid!important;grid-template-columns:1fr auto!important;gap:8px!important;align-items:end!important;margin:0!important}#supportPanel.gyx-register-support .support-ai-input{min-height:52px!important;height:52px!important;max-height:96px!important;resize:none!important;padding:11px 12px!important;font-size:16px!important}#supportPanel.gyx-register-support .support-ai-send{min-width:72px!important;min-height:44px!important;padding:0 14px!important}#supportPanel.gyx-register-support #homeRegisterSupportAction{min-height:46px!important;margin-top:10px!important}#supportPanel.gyx-register-support .support-close{top:12px!important;right:12px!important}@media(max-width:640px){#supportPanel.gyx-register-support{width:calc(100% - 28px)!important;padding:16px!important;max-height:min(76dvh,600px)!important}#supportPanel.gyx-register-support h2{font-size:22px!important;margin-bottom:10px!important}#supportPanel.gyx-register-support .support-ai-list{max-height:240px!important}#supportPanel.gyx-register-support .support-ai-input{min-height:52px!important;height:52px!important}}`;
    document.head.appendChild(s);
  }
  function ensureBackdrop() {
    if (backdrop && document.body.contains(backdrop)) return backdrop;
    backdrop = document.getElementById("gyxRegisterSupportBackdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "gyxRegisterSupportBackdrop";
      document.body.appendChild(backdrop);
      backdrop.addEventListener("click", close);
    }
    return backdrop;
  }
  function build() {
    ensureStyle();
    ensureBackdrop();
    panel.classList.add("gyx-register-support");
    panel.innerHTML = `<button class="support-close" type="button" data-support-close>×</button><p class="eyebrow">${esc(t("homeSupportEyebrow"))}</p><h2 id="supportTitle">${esc(t("homeSupportTitle"))}</h2><div id="supportAiList" class="support-ai-list"></div><form id="homeRegisterSupportForm" class="support-ai-form"><textarea id="homeRegisterSupportInput" class="textarea support-ai-input" rows="2" placeholder="${esc(t("homeSupportPlaceholder"))}"></textarea><button class="btn support-ai-send" type="submit">${esc(t("homeSupportSend"))}</button></form><a id="homeRegisterSupportAction" class="btn btn-block" href="login.html?mode=register">${esc(t("homeSupportReg"))}</a>`;
    panel
      .querySelector("[data-support-close]")
      ?.addEventListener("click", close);
    panel
      .querySelector("#homeRegisterSupportForm")
      ?.addEventListener("submit", handle, true);
  }
  function add(role, text) {
    try {
      let list = panel.querySelector("#supportAiList");
      if (!list) {
        build();
        list = panel.querySelector("#supportAiList");
      }
      if (!list) return;
      const d = document.createElement("div");
      d.className = "support-ai-msg " + role;
      d.innerHTML = `<b>${role === "user" ? t("homeSupportUserRole") : t("homeSupportAgentRole")}</b><div>${esc(text)}</div>`;
      list.appendChild(d);
      list.scrollTop = list.scrollHeight;
    } catch (err) {
      console.error("home register support add failed", err);
    }
  }
  async function isMember() {
    try {
      return !!(await db?.auth?.getUser())?.data?.user;
    } catch {
      return false;
    }
  }
  function restoreViewport() {
    panel.style.removeProperty("top");
    panel.style.removeProperty("bottom");
    panel.style.removeProperty("max-height");
    panel.style.removeProperty("height");
    panel.style.removeProperty("transform");
  }
  function close() {
    restoreViewport();
    panel.classList.remove("show", "open", "active");
    panel.setAttribute("aria-hidden", "true");
    backdrop?.classList.remove("show");
  }
  async function open() {
    build();
    warnings = 0;
    lastTopic = "";
    rounds = 0;
    lastLearnId = null;
    panel.classList.add("show", "open", "active");
    panel.setAttribute("aria-hidden", "false");
    backdrop?.classList.add("show");
    const member = await isMember(),
      title = panel.querySelector("#supportTitle"),
      form = panel.querySelector("#homeRegisterSupportForm"),
      action = panel.querySelector("#homeRegisterSupportAction");
    if (member) {
      if (title) title.textContent = t("homeSupportMemberTitle");
      form?.remove();
      add("assistant", t("homeSupportAlready"));
      if (action) {
        action.href = "member.html";
        action.textContent = t("homeSupportMember");
      }
    } else {
      if (title) title.textContent = t("homeSupportTitle");
      add("assistant", t("homeSupportHello"));
      if (action) {
        action.href = "login.html?mode=register";
        action.textContent = t("homeSupportReg");
      }
    }
  }
  function topicOf(m) {
    if (/手机号|手机号码|电话号码|电话|phone|mobile|tel/i.test(m))
      return "phone";
    if (/地区|国家|区号|country|region|area|dial/i.test(m)) return "region";
    if (
      /邮箱|邮件|验证码|验证|收不到|没收到|垃圾邮件|email|mail|code|verify|verification/i.test(
        m,
      )
    )
      return "email";
    if (/密码|两次.*不一致|忘记密码|password|passcode/i.test(m))
      return "password";
    if (
      /提交|点.*没反应|没反应|卡住|转圈|失败|报错|错误|无法注册|不能注册|submit|failed|error|stuck/i.test(
        m,
      )
    )
      return "submit";
    if (
      /注册成功.*进不去|注册后.*进不去|登录不了|不能登录|进不去|login|sign\s*in/i.test(
        m,
      )
    )
      return "login";
    if (/账号名|用户名|名字|姓名|昵称|name|username/i.test(m)) return "name";
    if (/已注册|重复注册|邮箱.*注册过|already registered|duplicate/i.test(m))
      return "duplicate";
    if (
      /资料|信息|填写|微信|whatsapp|telegram|information|details|profile/i.test(
        m,
      )
    )
      return "info";
    if (
      /怎么.*注册|如何.*注册|注册流程|注册步骤|开始注册|立即注册|register|sign\s*up/i.test(
        m,
      )
    )
      return "how";
    return "";
  }
  function followUp(m) {
    return /^(还是|仍然|依然|然后呢|怎么办|不行|没有|没用|还是不行|还是没有|还是收不到|still|same|not working|no|again|ចឹង|មិនបាន)/i.test(
      m.trim(),
    );
  }
  function replyFor(topic) {
    switch (topic) {
      case "phone":
        return window.GYXI18N.t("homeRegisterSupportCopy001");
      case "region":
        return window.GYXI18N.t("homeRegisterSupportCopy002");
      case "email":
        return window.GYXI18N.t("homeRegisterSupportCopy003");
      case "password":
        return t("homeSupportPassword");
      case "submit":
        return window.GYXI18N.t("homeRegisterSupportCopy004");
      case "login":
        return window.GYXI18N.t("homeRegisterSupportCopy005");
      case "name":
        return window.GYXI18N.t("homeRegisterSupportCopy006");
      case "duplicate":
        return window.GYXI18N.t("homeRegisterSupportCopy007");
      case "info":
        return t("homeSupportInfo");
      case "how":
        return t("homeSupportHow");
      default:
        return "";
    }
  }
  function endSession() {
    const form = panel.querySelector("#homeRegisterSupportForm");
    if (form) form.remove();
    add("assistant", t("homeSupportForced"));
  }
  async function handle(e) {
    e.preventDefault();
    e.stopImmediatePropagation();
    const input = panel.querySelector("#homeRegisterSupportInput"),
      m = input?.value.trim();
    if (!m) return;
    if (rounds >= 6) return;
    rounds++;
    input.value = "";
    add("user", m);
    if (await isMember()) {
      add("assistant", t("homeSupportAlready"));
      return;
    }
    const PAY = window.GYXSupportPay;
    if (PAY?.isPaymentIntent?.(m)) {
      warnings = 0;
      lastTopic = "";
      try {
        const r = await PAY.open();
        add("assistant", r.text);
      } catch (err) {
        console.error("support payment open failed", err);
      }
      learnLog(m, "payment", "rule", null, true);
      if (rounds >= 6) endSession();
      return;
    }
    const L = window.GYXLearn,
      fu = followUp(m);
    if (fu && lastLearnId) {
      L?.markUnhelpful?.(lastLearnId);
      lastLearnId = null;
    }
    let topic = topicOf(m);
    if (!topic && lastTopic && fu) topic = lastTopic;
    if (topic) {
      lastTopic = topic;
      warnings = 0;
      add("assistant", replyFor(topic));
      if (!fu) learnLog(m, topic, "rule", null, true);
    } else {
      const kb = fu ? null : await L?.supportLookup?.(m, "home");
      if (kb) {
        warnings = 0;
        add("assistant", kb.answer);
        learnLog(m, "", "kb", kb.kbId, true);
      } else {
        warnings++;
        add(
          "assistant",
          warnings === 1 ? t("homeSupportOther1") : t("homeSupportOther2"),
        );
        if (!fu) learnLog(m, "", "none", null, false);
      }
    }
    if (rounds >= 6) endSession();
  }
  function learnLog(question, topic, source, kbId, answered) {
    try {
      const p = window.GYXLearn?.logSupport?.({
        channel: "home",
        question,
        topic,
        source,
        kbId,
        answered,
      });
      lastLearnId = null;
      p?.then?.((id) => {
        if (id) lastLearnId = id;
      });
    } catch (e) { window.gyxWarn?.(e); }
  }
  const viewport = window.visualViewport;
  function adjustViewport() {
    if (!viewport) return;
    const opened =
      panel.classList.contains("show") || panel.classList.contains("open");
    if (!opened) return;
    const focused = document.activeElement?.matches?.(
      "#homeRegisterSupportInput,.support-ai-input",
    );
    if (!focused) {
      restoreViewport();
      return;
    }
    const available = Math.max(300, viewport.height - 24);
    panel.style.setProperty(
      "max-height",
      Math.min(600, available) + "px",
      "important",
    );
    panel.style.setProperty(
      "top",
      viewport.offsetTop + viewport.height / 2 + "px",
      "important",
    );
    panel.style.setProperty("bottom", "auto", "important");
    panel.style.setProperty("transform", "translate(-50%,-50%)", "important");
    panel.style.removeProperty("height");
    const list = panel.querySelector("#supportAiList");
    if (list) list.scrollTop = list.scrollHeight;
  }
  if (viewport) {
    viewport.addEventListener("resize", adjustViewport, { passive: true });
    viewport.addEventListener("scroll", adjustViewport, { passive: true });
  }
  document.addEventListener(
    "focusin",
    (e) => {
      if (e.target?.matches?.("#homeRegisterSupportInput,.support-ai-input")) {
        setTimeout(adjustViewport, 50);
        setTimeout(adjustViewport, 260);
      }
    },
    true,
  );
  document.addEventListener(
    "focusout",
    (e) => {
      if (e.target?.matches?.("#homeRegisterSupportInput,.support-ai-input"))
        setTimeout(restoreViewport, 80);
    },
    true,
  );
  document.addEventListener(
    "click",
    (e) => {
      if (e.target.closest?.("[data-support-open]")) {
        e.preventDefault();
        e.stopImmediatePropagation();
        open();
      }
    },
    true,
  );
  window.addEventListener("gyx:languagechange", async () => {
    const member = await isMember(),
      eyebrow = panel.querySelector(".eyebrow"),
      title = panel.querySelector("#supportTitle"),
      input = panel.querySelector("#homeRegisterSupportInput"),
      send = panel.querySelector(".support-ai-send"),
      action = panel.querySelector("#homeRegisterSupportAction");
    if (eyebrow) eyebrow.textContent = t("homeSupportEyebrow");
    if (title)
      title.textContent = member
        ? t("homeSupportMemberTitle")
        : t("homeSupportTitle");
    if (input) input.placeholder = t("homeSupportPlaceholder");
    if (send) send.textContent = t("homeSupportSend");
    if (action) {
      action.href = member ? "member.html" : "login.html?mode=register";
      action.textContent = member
        ? t("homeSupportMember")
        : t("homeSupportReg");
    }
  });
  build();
})();
