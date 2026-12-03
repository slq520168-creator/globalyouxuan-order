(() => {
  "use strict";
  const q = new URLSearchParams(location.search);
  const incoming = q.get("aimusic_guest");
  if (incoming)
    try {
      localStorage.setItem("gyx_aimusic_guest_token", incoming);
    } catch (e) { window.gyxWarn?.(e); }
  const token = (() => {
    try {
      return localStorage.getItem("gyx_aimusic_guest_token") || "";
    } catch {
      return "";
    }
  })();
  if (!token) return;
  async function link() {
    try {
      const db = window.gyxSupabase;
      if (!db) return false;
      const { data } = await db.auth.getSession();
      const access = data?.session?.access_token;
      if (!access) return false;
      const r = await fetch(
        "https://afzcohtnljnmucrkgcaz.supabase.co/functions/v1/aimusic-guest-points",
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            apikey: "sb_publishable_EqF-kTNRsSZWhUE8LWB8DQ_UNkTjImv",
            authorization: "Bearer " + access,
          },
          body: JSON.stringify({ action: "link", token }),
        },
      );
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) return false;
      try {
        localStorage.removeItem("gyx_aimusic_guest_token");
      } catch (e) { window.gyxWarn?.(e); }
      const msg = document.getElementById("authMessage");
      if (msg) {
        msg.textContent = window.GYXI18N
          ? window.GYXI18N.t("aimusicMerged", {
              v1: Number(j.transferred || 0),
              v2: Number(j.registration_bonus || 0),
            })
          : "AI Music: " + Number(j.transferred || 0);
        msg.className = "form-message show success";
      }
      return true;
    } catch {
      return false;
    }
  }
  document.addEventListener("DOMContentLoaded", () => {
    link();
    let n = 0;
    const t = setInterval(async () => {
      n++;
      if ((await link()) || n > 40) clearInterval(t);
    }, 750);
  });
})();
