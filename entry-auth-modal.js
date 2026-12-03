(() => {
  "use strict";

  const countries = [
    ["CN", "+86"],
    ["KH", "+855"],
    ["US", "+1"],
    ["GB", "+44"],
    ["AU", "+61"],
    ["SG", "+65"],
    ["MY", "+60"],
    ["TH", "+66"],
    ["VN", "+84"],
    ["PH", "+63"],
    ["ID", "+62"],
    ["JP", "+81"],
    ["KR", "+82"],
    ["IN", "+91"],
    ["AE", "+971"],
    ["FR", "+33"],
    ["DE", "+49"],
    ["IT", "+39"],
    ["ES", "+34"],
    ["BR", "+55"],
    ["MX", "+52"],
    ["ZA", "+27"],
    ["NG", "+234"],
    ["OTHER", ""],
  ];
  function style() {
    if (document.getElementById("gyx-entry-style")) return;
    const s = document.createElement("style");
    s.id = "gyx-entry-style";
    s.textContent = `.gyx-entry-mask{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:3vh 4vw;background:radial-gradient(circle at 14% 10%,rgba(56,137,255,.46),transparent 32%),radial-gradient(circle at 90% 82%,rgba(116,72,255,.38),transparent 34%),linear-gradient(145deg,#0a2147e8,#121b46d9);backdrop-filter:blur(9px);-webkit-backdrop-filter:blur(9px)}.gyx-entry-card{position:relative;overflow:auto;width:min(91vw,560px);max-height:min(82dvh,700px);border-radius:25px;color:#17233a;background:linear-gradient(145deg,#fff 0%,#f2f7ff 54%,#edf1ff 100%);box-shadow:0 26px 86px rgba(0,16,55,.42);border:1px solid rgba(255,255,255,.8);padding:20px 20px 16px;box-sizing:border-box}.gyx-entry-top{display:flex;align-items:center;justify-content:space-between;gap:12px}.gyx-entry-brand{font-weight:850;letter-spacing:.07em;font-size:15px;color:#1b3154}.gyx-entry-langs{display:flex;gap:5px}.gyx-entry-langs button{border:1px solid rgba(85,119,171,.22);background:rgba(255,255,255,.72);color:#52637e;border-radius:9px;padding:5px 8px;font-size:11px;font-weight:800}.gyx-entry-langs button.active{background:#286fe8;color:#fff;border-color:#286fe8}.gyx-entry-main{position:relative;margin-top:12px;display:flex;flex-direction:column;align-items:center;text-align:center}.gyx-entry-main h2{max-width:500px;margin:10px auto 0;font-size:clamp(29px,7.4vw,40px);line-height:1.22;color:#15233c;letter-spacing:-.03em;text-wrap:balance}.gyx-entry-lead{max-width:420px;margin:12px auto 8px;color:#66758b;font-size:13px;line-height:1.7}.gyx-entry-one-line{width:min(100%,430px);margin:4px auto 18px;padding:12px 14px;border-radius:14px;background:rgba(34,111,232,.07);color:#27466f;font-size:13px;line-height:1.55;text-align:center}.gyx-entry-register{width:min(100%,430px);padding:13px 18px;border:0;border-radius:14px;background:linear-gradient(100deg,#1f63e9,#338cff);color:#fff;font-size:16px;font-weight:850;box-shadow:0 10px 24px rgba(31,99,233,.23)}.gyx-entry-foot{display:flex;justify-content:space-between;gap:12px;margin-top:14px;padding-top:12px;border-top:1px solid rgba(112,139,178,.14)}.gyx-entry-foot button{border:0;background:transparent;color:#53647e;padding:7px 2px;font-size:12px;font-weight:800}.gyx-entry-foot button:first-child{color:#2869cc}.gyx-entry-foot button:last-child{margin-left:auto}.gyx-register-only{width:min(94vw,560px);max-height:88dvh;padding:18px}.gyx-register-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}.gyx-register-head b{font-size:16px}.gyx-register-head .gyx-entry-langs{margin-left:auto}.gyx-register-close{border:0;background:#edf4ff;color:#2869cc;border-radius:10px;width:36px;height:36px;font-size:24px}.gyx-register-form{display:grid;gap:10px}.gyx-register-field{display:grid;gap:5px;text-align:left}.gyx-register-field label{font-size:13px;font-weight:800;color:#223554}.gyx-register-field input,.gyx-register-field select{width:100%;height:48px;border:1px solid #d3deef;border-radius:12px;background:#fff;color:#17233a;padding:0 13px;font-size:16px;box-sizing:border-box}.gyx-register-pass{position:relative}.gyx-register-pass input{padding-right:62px}.gyx-register-show{position:absolute;right:7px;top:6px;height:36px;border:0;border-radius:9px;background:#edf4ff;color:#2877f3;font-weight:800}.gyx-register-help{font-size:11px;color:#73829a}.gyx-register-submit{height:50px;border:0;border-radius:13px;background:linear-gradient(100deg,#1f63e9,#6547ff);color:#fff;font-size:16px;font-weight:850}.gyx-register-msg{min-height:18px;font-size:12px;text-align:center;color:#d63c3c}.gyx-register-msg.ok{color:#16885f}@media(max-width:390px){.gyx-entry-main h2{font-size:28px;max-width:330px}}@media(max-height:700px){.gyx-entry-card{max-height:88dvh}.gyx-register-only{max-height:92dvh;padding:14px}.gyx-register-form{gap:8px}.gyx-register-field input,.gyx-register-field select{height:44px}}`;
    document.head.appendChild(s);
  }

  function langButtons(I, onChange) {
    const box = document.createElement("div");
    box.className = "gyx-entry-langs";
    box.innerHTML = ["zh", "en", "km"]
      .map(
        (l) =>
          `<button type="button" data-reg-lang="${l}">${I.t("languageShort." + l)}</button>`,
      )
      .join("");
    box.querySelectorAll("[data-reg-lang]").forEach((b) => {
      b.classList.toggle("active", b.dataset.regLang === I.locale);
      b.onclick = async () => {
        const l = b.dataset.regLang;
        if (l === I.locale) return;
        await I.changeLanguage(l, { reload: false });
        onChange?.();
      };
    });
    return box;
  }
  function openRegister() {
    location.href = "login.html?mode=register&next=shop.html";
  }
  function renderEntry(mask, I) {
    const t = (k) => I.t(k),
      card = mask.querySelector(".gyx-entry-card");
    if (!card || card.classList.contains("gyx-register-only")) return;
    const h = card.querySelector(".gyx-entry-main h2"),
      lead = card.querySelector(".gyx-entry-lead"),
      line = card.querySelector(".gyx-entry-one-line strong"),
      reg = card.querySelector("[data-entry-register]"),
      login = card.querySelector("[data-entry-login]"),
      guest = card.querySelector("[data-entry-guest]");
    if (h) h.textContent = t("entryTitle");
    if (lead) lead.textContent = t("entryLead");
    if (line) line.textContent = t("entryLine");
    if (reg) reg.textContent = t("entryRegister");
    if (login) login.textContent = t("entryLogin");
    if (guest) guest.textContent = t("entryGuest");
    card
      .querySelectorAll("[data-lang]")
      .forEach((b) =>
        b.classList.toggle("active", b.dataset.lang === I.locale),
      );
  }
  async function init(force = false) {
    let logged = false;
    try {
      logged = !!(await window.gyxGetVerifiedUser?.());
    } catch (e) { window.gyxWarn?.(e); }
    if (logged) return false;
    const I = window.GYXI18N;
    if (!I) return false;
    style();
    document.querySelector(".gyx-entry-mask")?.remove();
    const t = (k) => I.t(k),
      m = document.createElement("div");
    m.className = "gyx-entry-mask";
    m.setAttribute("role", "dialog");
    m.setAttribute("aria-modal", "true");
    m.innerHTML = `<section class="gyx-entry-card"><div class="gyx-entry-top"><div class="gyx-entry-brand" translate="no">GlobalYouXuan</div><div class="gyx-entry-langs"><button type="button" data-lang="zh">${t("languageShort.zh")}</button><button type="button" data-lang="en">${t("languageShort.en")}</button><button type="button" data-lang="km">${t("languageShort.km")}</button></div></div><div class="gyx-entry-main"><h2>${t("entryTitle")}</h2><p class="gyx-entry-lead">${t("entryLead")}</p><div class="gyx-entry-one-line"><strong>${t("entryLine")}</strong></div><button class="gyx-entry-register" type="button" data-entry-register>${t("entryRegister")}</button></div><div class="gyx-entry-foot"><button type="button" data-entry-login>${t("entryLogin")}</button><button type="button" data-entry-guest>${t("entryGuest")}</button></div></section>`;
    document.body.appendChild(m);
    const card = m.querySelector(".gyx-entry-card");
    m.querySelectorAll("[data-lang]").forEach((b) => {
      b.classList.toggle("active", b.dataset.lang === I.locale);
      b.addEventListener("click", async () => {
        await I.changeLanguage(b.dataset.lang, { reload: false });
        renderEntry(m, I);
      });
    });
    m.querySelector("[data-entry-register]").onclick = () =>
      openRegister(m, card, I);
    m.querySelector("[data-entry-login]").onclick = () =>
      (location.href = "login.html?next=shop.html");
    m.querySelector("[data-entry-guest]").onclick = () => m.remove();
    const refresh = () => {
      if (document.body.contains(m)) renderEntry(m, I);
    };
    window.addEventListener("gyx:languagechange", refresh);
    window.addEventListener("gyx:localechange", refresh);
    if (force) m.querySelector("[data-entry-register]")?.click();
    return true;
  }
  window.GYX_OPEN_REGISTER_INLINE = () => init(true);
  window.GYX_ENTRY_AUTH = {
    open(mode = "register") {
      return mode === "login"
        ? (location.href = "login.html?next=shop.html")
        : init(true);
    },
  };
  // Public-site mode: never force registration/login on page load.
})();
