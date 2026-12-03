(() => {
  "use strict";
  const I = window.GYXI18N;
  if (!I) return;
  const root = document.documentElement,
    t = (k, v) => I.t(k, v);

  function theme() {
    try {
      return localStorage.getItem("gyx_theme") === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  }
  function applyTheme(v, p = true) {
    v = v === "dark" ? "dark" : "light";
    root.dataset.theme = v;
    root.style.colorScheme = v;
    if (p)
      try {
        localStorage.setItem("gyx_theme", v);
      } catch (e) { window.gyxWarn?.(e); }
    document
      .querySelectorAll('meta[name="theme-color"]')
      .forEach((m) => (m.content = v === "dark" ? "#071321" : "#f4f8ff"));
    const b = document.getElementById("themeToggle");
    if (b) {
      const d = v === "light";
      b.textContent = d ? "☾" : "☀";
      b.title = t(d ? "themeDark" : "themeLight");
      b.setAttribute("aria-label", b.title);
      b.setAttribute("aria-pressed", String(v === "dark"));
    }
  }
  function support(open) {
    const p = document.getElementById("supportPanel");
    if (!p) return;
    p.classList.toggle("show", open);
    p.setAttribute("aria-hidden", String(!open));
    document
      .querySelectorAll("[data-support-open]")
      .forEach((b) => b.setAttribute("aria-expanded", String(open)));
  }

  const flagOf = (l) => (l === "en" ? "🇺🇸" : l === "km" ? "🇰🇭" : "🇨🇳");
  function syncLangFlag(r) {
    if (!r) return;
    const b = r.querySelector("[data-lang-toggle]"),
      m = r.querySelector("[data-lang-menu]");
    if (b) {
      b.textContent = t("languageShort." + I.locale);
      b.setAttribute("aria-label", t("languageMenu"));
    }
    m?.querySelectorAll("[data-set-lang]").forEach((x) => {
      const l = String(x.dataset.setLang || "").startsWith("zh")
        ? "zh"
        : x.dataset.setLang;
      x.textContent = flagOf(l);
      x.setAttribute("aria-label", t("languageName." + l));
      x.title = x.getAttribute("aria-label");
    });
  }
  function normalizeHomeLang() {
    if (!document.body?.classList.contains("home-page")) return;
    let r = document.querySelector("[data-lang-compact]");
    if (r) return;
    const old = document.querySelector(".home-lang-strip");
    if (!old) return;
    old.className = "lang-compact";
    old.setAttribute("data-lang-compact", "");
    old.innerHTML =
      '<button type="button" class="lang-flag-btn" data-lang-toggle aria-expanded="false"></button><div class="lang-dropdown hidden" data-lang-menu><button type="button" data-set-lang="zh">🇨🇳</button><button type="button" data-set-lang="en">🇺🇸</button><button type="button" data-set-lang="km">🇰🇭</button></div>';
  }
  function langMenu() {
    normalizeHomeLang();
    const r = document.querySelector("[data-lang-compact]");
    if (!r) return;
    const b = r.querySelector("[data-lang-toggle]"),
      m = r.querySelector("[data-lang-menu]");
    syncLangFlag(r);
    b?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const o = m.classList.contains("hidden");
      m.classList.toggle("hidden", !o);
      b.setAttribute("aria-expanded", String(o));
    });
    m?.querySelectorAll("[data-set-lang]").forEach((x) =>
      x.addEventListener("click", async (e) => {
        e.preventDefault();
        e.stopPropagation();
        await I.changeLanguage(x.dataset.setLang, { reload: false });
        m.classList.add("hidden");
        b?.setAttribute("aria-expanded", "false");
        syncLangFlag(r);
      }),
    );
    document.addEventListener("click", (e) => {
      if (!r.contains(e.target)) {
        m?.classList.add("hidden");
        b?.setAttribute("aria-expanded", "false");
      }
    });
    window.addEventListener("gyx:languagechange", () => syncLangFlag(r));
  }
  function authHints(path) {
    if (!(path.endsWith("/login.html") || path === "login.html")) return;
    const p = document.getElementById("authPassword"),
      p2 = document.getElementById("confirmPassword");
    if (p) p.placeholder = t("passwordHint");
    if (p2) p2.placeholder = t("confirmPasswordHint");
  }
  function runtime() {
    let s = document.getElementById("gyx-runtime-fixes");
    if (!s) {
      s = document.createElement("style");
      s.id = "gyx-runtime-fixes";
      document.head.appendChild(s);
    }
    const path = (location.pathname || "").toLowerCase(),
      languagePage =
        document.body?.classList.contains("home-page") ||
        path.endsWith("/login.html") ||
        path === "login.html";
    s.textContent =
      '.home-page #accountLink{display:none!important}.site-footer-icons{display:none!important}.kd-lang{display:none!important}.home-page .lang-compact{position:relative;display:block!important;width:32px;height:32px}.home-page .lang-flag-btn{width:32px;height:32px;display:grid;place-items:center;padding:0;border:1px solid rgba(31,103,180,.14);border-radius:9px;background:rgba(255,255,255,.86);font-size:18px;line-height:1}.home-page .lang-dropdown{position:absolute;top:36px;right:0;z-index:120;display:flex;flex-direction:column;align-items:center;gap:3px;width:32px;padding:3px 0;border:1px solid rgba(31,103,180,.14);border-radius:9px;background:rgba(255,255,255,.96);box-shadow:0 8px 20px rgba(45,89,130,.14)}.home-page .lang-dropdown.hidden{display:none!important}.home-page .lang-dropdown button{width:28px;height:26px;display:grid;place-items:center;padding:0;border:0;border-radius:6px;background:transparent;font-size:17px;line-height:1}html[data-theme="dark"] .home-page .lang-flag-btn,html[data-theme="dark"] .home-page .lang-dropdown{border-color:rgba(137,174,255,.2);background:rgba(8,19,43,.94)}' +
      (languagePage
        ? ""
        : ".language-select,[data-lang-compact]{display:none!important}");
    const n = document.querySelector(".payment-note");
    if (n) n.textContent = t("paymentNote");
    I.render(document);
    authHints(path);
    document.querySelectorAll("[data-lang-compact]").forEach(syncLangFlag);
  }
  function init() {
    applyTheme(theme(), false);
    runtime();
    document
      .getElementById("themeToggle")
      ?.addEventListener("click", () =>
        applyTheme(root.dataset.theme === "dark" ? "light" : "dark"),
      );
    const homeOwnsSupport = document.body?.classList.contains("home-page");
    if (!homeOwnsSupport) {
      document
        .querySelectorAll("[data-support-open]")
        .forEach((b) => b.addEventListener("click", () => support(true)));
      document
        .querySelectorAll("[data-support-close]")
        .forEach((b) => b.addEventListener("click", () => support(false)));
      document.addEventListener("click", (e) => {
        const p = document.getElementById("supportPanel");
        if (
          p?.classList.contains("show") &&
          !p.contains(e.target) &&
          !e.target.closest?.("[data-support-open]")
        )
          support(false);
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") support(false);
      });
      if (document.getElementById("supportPanel")) {
        const qs = new URLSearchParams(location.search);
        if (qs.has("support")) setTimeout(() => support(true), 80);
      }
    }
    window.addEventListener("gyx:languagechange", () => {
      applyTheme(root.dataset.theme, false);
      runtime();
    });
    const path = (location.pathname || "").toLowerCase();
    if (!path.includes("reset-password")) {
      const h = location.hash || "",
        q = location.search || "",
        rec =
          h.includes("type=recovery") ||
          h.includes("access_token") ||
          q.includes("type=recovery") ||
          q.includes("code=") ||
          q.includes("token_hash=");
      if (rec && sessionStorage.getItem("gyx_reset_jump") !== "1") {
        sessionStorage.setItem("gyx_reset_jump", "1");
        location.replace("reset-password.html" + q + h);
        return;
      }
      window.gyxSupabase?.auth.onAuthStateChange((e) => {
        if (
          e === "PASSWORD_RECOVERY" &&
          sessionStorage.getItem("gyx_reset_jump") !== "1"
        ) {
          sessionStorage.setItem("gyx_reset_jump", "1");
          location.replace("reset-password.html");
        }
      });
    }
  }
  if (document.readyState === "loading")
    document.addEventListener(
      "DOMContentLoaded",
      () => {
        init();
        langMenu();
      },
      { once: true },
    );
  else {
    init();
    langMenu();
  }
  window.GYXUI = { applyTheme, setSupport: support };
})();
