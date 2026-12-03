(() => {
  "use strict";
  if (window.GYXFoundation) return;
  // 统一非致命错误汇聚：同类错误 10 秒内只输出一次，避免异常被静默吞掉
  if (!window.gyxWarn) {
    const seen = new Map();
    window.gyxWarn = (err, where) => {
      try {
        const msg = String((err && err.message) || err || "unknown");
        const key = (where || "") + "|" + msg.slice(0, 100);
        const now = Date.now();
        if ((seen.get(key) || 0) > now - 10000) return;
        seen.set(key, now);
        console.warn("[gyx]", where || "caught", err);
      } catch (_) {
        /* 日志本身失败时保持静默，避免递归 */
      }
    };
    window.addEventListener("unhandledrejection", (e) =>
      window.gyxWarn(e.reason, "unhandledrejection"),
    );
  }
  // Reload rule: browser refresh on any normal page must return to homepage.
  (function forceHomeOnReload() {
    try {
      const nav =
        performance.getEntriesByType &&
        performance.getEntriesByType("navigation");
      const type =
        nav && nav[0]
          ? nav[0].type
          : performance.navigation && performance.navigation.type === 1
            ? "reload"
            : "";
      if (type !== "reload") return;
      const p = (location.pathname || "").toLowerCase();
      if (
        p.endsWith("/shop") ||
        p.endsWith("/shop.html") ||
        p === "/" ||
        p.endsWith("/index.html")
      )
        return;
      if (
        p.includes("login") ||
        p.includes("reset-password") ||
        p.includes("admin")
      )
        return;
      location.replace("shop.html");
    } catch (e) { window.gyxWarn?.(e); }
  })();
  const state = { navRestoreTimer: null, pageViewRecorded: false };
  const isIOS = (() => {
    const ua = navigator.userAgent || "";
    return (
      /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
    );
  })();
  const isChromeIOS = /CriOS/i.test(navigator.userAgent || "");
  function ensureStyle() {
    if (document.getElementById("gyx-core-foundation")) return;
    const s = document.createElement("style");
    s.id = "gyx-core-foundation";
    s.textContent = `html{-webkit-text-size-adjust:100%;text-size-adjust:100%;max-width:100%;overflow-x:hidden;scroll-behavior:auto!important}body{max-width:100vw;overflow-x:hidden}input,textarea,select{box-sizing:border-box;max-width:100%;min-width:0}.mobile-bottom-nav>a{color:#2877f3!important;font-weight:700!important}.mobile-bottom-nav>a>span,.mobile-bottom-nav>a>b{color:inherit!important;font-weight:700!important}.mobile-bottom-nav>a .nav-svg{width:20px;height:20px;display:block;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}.mobile-bottom-nav>a.nav-home{color:#e53935!important}.mobile-bottom-nav>a.nav-home>span{font-size:22px!important;font-weight:900!important}.mobile-bottom-nav>a.nav-home>b{font-size:11px!important;font-weight:800!important}@media(max-width:960px){input,textarea,select{font-size:16px!important;transform:none!important}body{padding-bottom:calc(84px + env(safe-area-inset-bottom,0px))!important}.site-header,.panel,.hero-card,.auth-card,.mobile-bottom-nav,.support-panel{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}.btn,.module-card,.quiz-option,.order-card,.favorite-card,.mobile-bottom-nav>a{transition:none!important}.btn:hover,.module-card:hover,.quiz-option:hover{transform:none!important;filter:none!important}.mobile-bottom-nav,body>.mobile-bottom-nav,body.gyx-ios-app>.mobile-bottom-nav,html.gyx-ios-shell body.gyx-ios-app>.mobile-bottom-nav,html.gyx-ios-shell body.member-page.gyx-ios-app>.mobile-bottom-nav{position:fixed!important;left:8px!important;right:8px!important;top:auto!important;bottom:2px!important;inset:auto 8px 2px 8px!important;width:auto!important;height:62px!important;min-height:62px!important;max-height:62px!important;margin:0!important;padding:3px 5px!important;display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;z-index:2147483640!important;overflow:hidden!important;transform:none!important;-webkit-transform:none!important}.mobile-bottom-nav>a{height:56px!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:2px!important;padding:3px 1px!important;white-space:nowrap!important}.mobile-bottom-nav>a>span{height:22px!important;display:flex!important;align-items:center!important;justify-content:center!important;font-size:19px!important}.mobile-bottom-nav>a .nav-svg{width:20px!important;height:20px!important}.mobile-bottom-nav>a>b{font-size:10px!important;line-height:1.1!important}.mobile-bottom-nav>a.nav-home>span{font-size:22px!important}.mobile-bottom-nav>a.nav-home>b{font-size:11px!important}html.gyx-ios-shell,html.gyx-ios-shell body{height:100%!important;min-height:0!important;overflow:hidden!important;overscroll-behavior:none!important}html.gyx-ios-shell body.gyx-ios-app{display:block!important;padding-bottom:0!important;margin:0!important}.gyx-ios-scroll{height:100%!important;min-height:0!important;overflow-y:auto!important;overflow-x:hidden!important;-webkit-overflow-scrolling:touch!important;overscroll-behavior-y:contain!important;scroll-behavior:auto!important;padding-bottom:calc(84px + env(safe-area-inset-bottom,0px))!important;box-sizing:border-box!important}html.gyx-ios-shell .gyx-ios-scroll main{padding-bottom:18px!important}html.gyx-chrome-ios body.member-page>.mobile-bottom-nav{top:auto!important;bottom:2px!important;inset:auto 8px 2px 8px!important}}`;
    document.head.appendChild(s);
  }
  function editable(el) {
    return (
      !!el &&
      el.matches?.(
        'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]),textarea,[contenteditable="true"]',
      )
    );
  }
  function navEl() {
    return document.querySelector(".mobile-bottom-nav");
  }
  function pinNav() {
    if (!isIOS) return;
    const n = navEl();
    if (!n) return;
    n.style.setProperty("position", "fixed", "important");
    n.style.setProperty("left", "8px", "important");
    n.style.setProperty("right", "8px", "important");
    n.style.setProperty("top", "auto", "important");
    n.style.setProperty("bottom", "2px", "important");
    n.style.setProperty("inset", "auto 8px 2px 8px", "important");
    n.style.setProperty("width", "auto", "important");
    n.style.setProperty("margin", "0", "important");
    n.style.setProperty("transform", "none", "important");
    n.style.setProperty("-webkit-transform", "none", "important");
    n.style.setProperty("z-index", "2147483640", "important");
    n.style.removeProperty("visibility");
    n.style.removeProperty("pointer-events");
  }
  function keyboardNavOn() {
    if (!isIOS) return;
    const n = navEl();
    if (!n) return;
    n.dataset.gyxKeyboard = "1";
    n.style.setProperty("visibility", "hidden", "important");
    n.style.setProperty("pointer-events", "none", "important");
  }
  function keyboardNavOff() {
    if (!isIOS) return;
    const n = navEl();
    if (n) delete n.dataset.gyxKeyboard;
    clearTimeout(state.navRestoreTimer);
    state.navRestoreTimer = setTimeout(() => {
      pinNav();
      requestAnimationFrame(pinNav);
      setTimeout(pinNav, 180);
    }, 120);
  }
  function keyboard() {
    if (state.keyboardBound) return;
    state.keyboardBound = true;
    document.addEventListener(
      "focusin",
      (e) => {
        if (editable(e.target)) keyboardNavOn();
      },
      true,
    );
    document.addEventListener(
      "focusout",
      (e) => {
        if (editable(e.target)) keyboardNavOff();
      },
      true,
    );
    if (isIOS) {
      window.visualViewport?.addEventListener(
        "resize",
        () => {
          editable(document.activeElement) ? keyboardNavOn() : keyboardNavOff();
        },
        { passive: true },
      );
      window.visualViewport?.addEventListener(
        "scroll",
        () => {
          if (!editable(document.activeElement)) pinNav();
        },
        { passive: true },
      );
      window.addEventListener(
        "resize",
        () => {
          if (!editable(document.activeElement)) keyboardNavOff();
        },
        { passive: true },
      );
      window.addEventListener("orientationchange", keyboardNavOff, {
        passive: true,
      });
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden) keyboardNavOff();
      });
    }
  }
  function navLabels() {
    const I = window.GYXI18N;
    return [
      "navCommunity",
      "navContact",
      "home",
      "navFreeZone",
      "navMember",
    ].map((key) => (I?.t ? I.t(key) : key));
  }
  const NAV_HTML = `<a href="community.html" class="nav-community"><span><svg class="nav-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 10.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"/><path d="M15.5 11.5a3 3 0 1 0 0-6"/><path d="M2.5 20c.5-4.2 2.5-6.2 6-6.2s5.5 2 6 6.2"/><path d="M15 14.5c3.3.2 5.2 2 5.5 5.5"/></svg></span><b></b></a><a href="#supportPanel" class="nav-support" data-support-open><span><svg class="nav-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 16 0"/><path d="M4 12v4a2 2 0 0 0 2 2h1v-6H4Z"/><path d="M20 12v4a2 2 0 0 1-2 2h-1v-6h3Z"/><path d="M17 18c-.7 1.5-2.2 2.5-4 2.5h-1"/></svg></span><b></b></a><a href="shop.html" class="nav-home"><span>⌂</span><b></b></a><a href="free-zone.html" class="nav-free"><span><svg class="nav-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16v12H4Z"/><path d="M3 8h18V5H3Z"/><path d="M12 5v15"/><path d="M12 5H8.5A2.5 2.5 0 1 1 11 2.5L12 5Z"/><path d="M12 5h3.5A2.5 2.5 0 1 0 13 2.5L12 5Z"/></svg></span><b></b></a><a href="member.html" class="nav-member"><span><svg class="nav-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5.5 20c.4-4.1 2.6-6.2 6.5-6.2s6.1 2.1 6.5 6.2"/></svg></span><b></b></a>`;
  function buildNav(n) {
    if (n.dataset.gyxNavBuilt === "1") return;
    n.innerHTML = NAV_HTML;
    n.dataset.gyxNavBuilt = "1";
  }
  function updateNav(n) {
    const t = navLabels(),
      items = [
        ".nav-community",
        ".nav-support",
        ".nav-home",
        ".nav-free",
        ".nav-member",
      ];
    items.forEach((s, i) => {
      const b = n.querySelector(s + " b");
      if (b && b.textContent !== t[i]) b.textContent = t[i];
    });
    n.querySelectorAll('[aria-current="page"]').forEach((x) =>
      x.removeAttribute("aria-current"),
    );
    const p = (location.pathname || "").toLowerCase();
    if (p.includes("community"))
      n.querySelector(".nav-community")?.setAttribute("aria-current", "page");
    else if (p.includes("free-zone"))
      n.querySelector(".nav-free")?.setAttribute("aria-current", "page");
    else if (p.includes("member"))
      n.querySelector(".nav-member")?.setAttribute("aria-current", "page");
    else if (p.includes("shop") || p.endsWith("/"))
      n.querySelector(".nav-home")?.setAttribute("aria-current", "page");
  }
  function nav() {
    document.querySelectorAll(".mobile-bottom-nav").forEach((n) => {
      buildNav(n);
      updateNav(n);
    });
    if (isIOS && !editable(document.activeElement)) pinNav();
  }
  function iosShell() {
    if (
      !isIOS ||
      innerWidth > 960 ||
      document.body.classList.contains("gyx-ios-app") ||
      (isChromeIOS && document.body.classList.contains("member-page"))
    )
      return;
    const navEl = document.querySelector(".mobile-bottom-nav");
    if (!navEl) return;
    document.documentElement.classList.add("gyx-ios-shell");
    document.body.classList.add("gyx-ios-app");
    const scroll = document.createElement("div");
    scroll.className = "gyx-ios-scroll";
    scroll.id = "gyxIosScroll";
    const movable = [...document.body.children].filter(
      (el) =>
        el !== navEl &&
        !el.matches("script,.modal,.support-fab,.support-panel,.toast"),
    );
    const first = movable[0];
    if (first) document.body.insertBefore(scroll, first);
    else document.body.insertBefore(scroll, navEl);
    movable.forEach((el) => scroll.appendChild(el));
    document.body.insertBefore(
      navEl,
      document.body.querySelector("script") || null,
    );
  }
  function recordPageView() {
    if (state.pageViewRecorded) return;
    const database = window.gyxSupabase;
    if (!database?.rpc) return;
    state.pageViewRecorded = true;
    const send = () =>
      Promise.resolve(database.rpc("gyx_record_page_view")).catch(() => {});
    const idle = () =>
      (window.requestIdleCallback || ((f) => setTimeout(f, 200)))(send, {
        timeout: 2500,
      });
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });
  }
  function init() {
    ensureStyle();
    recordPageView();
    const search = document.getElementById("problemInput");
    if (search) search.minLength = 1;
    keyboard();
    nav();
    iosShell();
    if (state.globalBound) return;
    state.globalBound = true;
    window.addEventListener("storage", (e) => {
      if (e.key === "lang") nav();
    });
    document.addEventListener(
      "click",
      (e) => {
        if (e.target.closest?.("[data-set-lang]")) setTimeout(nav, 0);
      },
      true,
    );
    window.addEventListener("hashchange", nav, { passive: true });
    window.addEventListener(
      "pageshow",
      () => {
        nav();
        keyboardNavOff();
      },
      { passive: true },
    );
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
  window.GYXFoundation = {
    nav,
    refresh: () => {
      ensureStyle();
      nav();
      iosShell();
    },
    scrollRoot: () =>
      document.getElementById("gyxIosScroll") || document.scrollingElement,
  };
})();
