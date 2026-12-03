(() => {
  "use strict";
  const I = window.GYXI18N;
  let started = false;
  const authUrl = (next) =>
    typeof window.gyxAuthEntryUrl === "function"
      ? window.gyxAuthEntryUrl(next)
      : "login.html?mode=register&next=" + encodeURIComponent(next);
  function bindLogout() {
    const b = document.getElementById("logoutButton");
    if (!b || b.dataset.logoutOwner === "bootstrap") return;
    b.dataset.logoutOwner = "bootstrap";
    b.addEventListener(
      "click",
      async (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (!window.confirm(I.t("logoutConfirm"))) return;
        b.disabled = true;
        try {
          const db = window.gyxSupabase;
          if (!db?.auth?.signOut) throw new Error("AUTH_NOT_READY");
          try {
            localStorage.setItem("gyx_known_member", "1");
          } catch (e) { window.gyxWarn?.(e); }
          await db.auth.signOut({ scope: "local" });
          location.replace(authUrl("shop.html"));
        } catch (err) {
          console.error("logout failed", err);
          b.disabled = false;
          const toast = document.getElementById("toast");
          if (toast) {
            toast.textContent = I.t("logoutFailed");
            toast.className = "toast show error";
          }
        }
      },
      true,
    );
  }
  const files = [
    "member-fold-refresh-fix.js?v=b5d2bfc6fe",
    "member-state-sync.js?v=4e4a4aa8bc",
    "member-order-watch.js?v=9871968a42",
    "member-checkout.js?v=0624723272",
    "member-inbox.js?v=aeada38e04",
    "member-dashboard-v2.js?v=eaff7b5a76",
    "support-payment-intent.js?v=b375f5c84a",
    "member-profile-support-v4.js?v=87ccdeedf6",
    "member-download-action.js?v=2a157dfe2b",
    "member-growth-favorite.js?v=fb009d2fa5",
  ];
  function load(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[data-gyx-src="${src}"]`))
        return resolve();
      const s = document.createElement("script");
      s.src = src;
      s.async = false;
      s.dataset.gyxSrc = src;
      s.onload = resolve;
      s.onerror = () => reject(new Error(src));
      document.body.appendChild(s);
    });
  }
  async function ensurePayment() {
    if (window.GYX_PAY) return true;
    if (!window.gyxSupabase || !window.GYXI18N) return false;
    try {
      delete window.__GYX_MEMBER_PAYMENT__;
    } catch {
      window.__GYX_MEMBER_PAYMENT__ = 0;
    }
    try {
      await load("member-payment.js?v=87d20f0313");
    } catch (e) {
      console.error("member payment recovery failed", e);
      return false;
    }
    return !!window.GYX_PAY;
  }
  async function start() {
    if (started) return;
    started = true;
    bindLogout();
    let u = null;
    try {
      u = await window.gyxGetVerifiedUser?.();
    } catch (e) { window.gyxWarn?.(e); }
    if (!u) {
      const next =
        "member.html" + (location.search || "") + (location.hash || "");
      location.replace(authUrl(next));
      return;
    }
    await ensurePayment();
    await Promise.all(
      files.map((f) =>
        load(f).catch((e) => console.error("member script load failed", e)),
      ),
    );
    bindLogout();
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
