(() => {
  "use strict";
  const db = window.gyxSupabase,
    I = window.GYXI18N,
    $ = (id) => document.getElementById(id),
    esc = (s) =>
      String(s ?? "").replace(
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
  if (!db || !I) return;
  const t = (k, v) => I.t(k, v);
  let user = null,
    profile = null,
    orders = [],
    stats = {
      favorites: 0,
      searches: 0,
      orders: 0,
      downloads: 0,
      materials: 0,
    },
    refreshing = false;
  const invalid = new Set(["expired", "failed", "cancelled"]);
  function effective(o) {
    return String(o?.status || "");
  }
  function fmtDate(v) {
    if (!v) return "—";
    try {
      return new Intl.DateTimeFormat(
        I.locale === "zh" ? "zh-CN" : I.locale === "km" ? "km-KH" : "en-US",
        { year: "numeric", month: "2-digit", day: "2-digit" },
      ).format(new Date(v));
    } catch {
      return String(v);
    }
  }
  function memberId(raw) {
    const c = String(raw || "")
      .replace(/[^a-zA-Z0-9]/g, "")
      .toUpperCase();
    if (!c) return "—";
    let h = 2166136261;
    for (let i = 0; i < c.length; i++) {
      h ^= c.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (
      "GY" +
      (
        c +
        Math.abs(h >>> 0)
          .toString(36)
          .toUpperCase()
      ).replace(/[^A-Z0-9]/g, "")
    )
      .slice(0, 15)
      .padEnd(15, "0");
  }
  function fact(label, value) {
    return `<div class="member-v2-fact"><span>${esc(label)}</span><strong>${esc(value || "—")}</strong></div>`;
  }
  function toast(text, error = false) {
    const e = $("toast");
    if (!e) return;
    e.textContent = text;
    e.className = `toast show${error ? " error" : ""}`;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => (e.className = "toast"), 2200);
  }
  async function compressAvatar(file) {
    if (
      file.size <= 1600000 &&
      ["image/jpeg", "image/png", "image/webp"].includes(file.type)
    )
      return file;
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((resolve, reject) => {
        const x = new Image();
        x.onload = () => resolve(x);
        x.onerror = reject;
        x.src = url;
      });
      const max = 1200,
        scale = Math.min(
          1,
          max /
            Math.max(
              img.naturalWidth || img.width,
              img.naturalHeight || img.height,
            ),
        ),
        w = Math.max(1, Math.round((img.naturalWidth || img.width) * scale)),
        h = Math.max(1, Math.round((img.naturalHeight || img.height) * scale)),
        canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d", { alpha: false }).drawImage(img, 0, 0, w, h);
      for (const q of [0.86, 0.76, 0.66, 0.56]) {
        const blob = await new Promise((r) =>
          canvas.toBlob(r, "image/jpeg", q),
        );
        if (blob && blob.size <= 2097152)
          return new File([blob], "avatar.jpg", { type: "image/jpeg" });
      }
      throw new Error("AVATAR_TOO_LARGE");
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  async function uploadAvatar(e) {
    const raw = e.target.files?.[0];
    if (!raw || !user) return;
    e.target.disabled = true;
    try {
      const file = await compressAvatar(raw),
        path = `${user.id}/avatar-${Date.now()}.jpg`,
        up = await db.storage
          .from("member-avatars")
          .upload(path, file, { contentType: "image/jpeg", upsert: false });
      if (up.error) throw up.error;
      const url = db.storage.from("member-avatars").getPublicUrl(path)
          .data.publicUrl,
        r = await db
          .from("profiles")
          .update({ avatar_url: url })
          .eq("user_id", user.id)
          .select("avatar_url")
          .maybeSingle();
      if (r.error || r.data?.avatar_url !== url)
        throw r.error || new Error("AVATAR_NOT_SAVED");
      profile.avatar_url = url;
      renderProfile();
      toast(t("memberAvatarSaved"));
    } catch (err) {
      console.error(err);
      toast(t("memberAvatarFailed"), true);
    } finally {
      e.target.value = "";
      e.target.disabled = false;
    }
  }
  async function updateTheme(key, color, b, row) {
    if (!user) return;
    b.disabled = true;
    const next = profile?.theme_color === key ? null : key;
    try {
      const r = await db
        .from("profiles")
        .update({ theme_color: next })
        .eq("user_id", user.id)
        .select("theme_color")
        .maybeSingle();
      if (r.error || (r.data?.theme_color ?? null) !== next)
        throw r.error || new Error("THEME_NOT_SAVED");
      profile.theme_color = next;
      if (next)
        document.documentElement.style.setProperty("--member-accent", color);
      else document.documentElement.style.removeProperty("--member-accent");
      row
        .querySelectorAll("button")
        .forEach((x) => x.classList.toggle("active", next === key && x === b));
    } catch (err) {
      console.error(err);
      toast(t("memberBulkFailed"), true);
    } finally {
      b.disabled = false;
    }
  }
  function renderProfile() {
    const host = document.querySelector(".profile-fold-body") || $("profile");
    if (!host || !profile || !user) return;
    let card = host.querySelector(".member-v2-card");
    if (!card) {
      card = document.createElement("div");
      card.className = "member-v2-card";
      host.insertBefore(card, host.firstChild);
    }
    const fallbackValid = orders.filter(
        (o) => !invalid.has(effective(o)),
      ).length,
      storedValid = Number(profile.valid_order_count),
      valid = Number.isFinite(storedValid) ? storedValid : fallbackValid,
      fallbackSpent = orders
        .filter((o) =>
          ["paid", "delivered", "completed"].includes(effective(o)),
        )
        .reduce((a, o) => a + (Number(o.payable_amount) || 0), 0),
      storedSpent = Number(profile.total_spent),
      spent = Number.isFinite(storedSpent) ? storedSpent : fallbackSpent,
      level = Math.max(1, Math.min(4, Number(profile.member_level) || 1)),
      initials = String(
        profile.display_name || user.email?.split("@")[0] || "GY",
      )
        .trim()
        .slice(0, 2)
        .toUpperCase(),
      account = user.email || "—";
    card.innerHTML = `<div class="member-v2-layout"><div class="member-v2-identity"><label class="member-v2-avatar ${profile.avatar_url ? "has-image" : ""}" role="img"><span>${esc(initials)}</span><input class="member-v2-avatar-input" type="file" accept="image/*" hidden></label><div class="member-v2-name-row"><strong>${esc(profile.display_name || user.email?.split("@")[0] || "GY")}</strong><button type="button" class="member-v2-avatar-change">${esc(t("memberChangeAvatar"))}</button></div><div class="member-v2-left-stats">${fact(t("memberAccountShort"), account)}${fact(t("memberOrdersCount"), String(valid))}${fact(t("memberSpent"), `${spent.toFixed(2)} USDT`)}</div><div class="member-v2-level">${[1, 2, 3, 4].map((n) => `<span class="${n <= level ? "on" : "off"}">☀️</span>`).join("")}</div></div><div class="member-v2-right"><div class="member-v2-group member-v2-system">${fact(t("memberNoShort"), memberId(user.id))}${fact(t("memberJoinedShort"), fmtDate(profile.created_at || user.created_at))}</div><div class="member-v2-group member-v2-contact">${fact(t("memberTelegramShort"), profile.telegram || "—")}${fact(t("memberWhatsappShort"), profile.whatsapp || "—")}${fact(t("memberLanguageShort"), profile.locale || "—")}${fact(t("memberWechatShort"), profile.wechat || "—")}${fact(t("memberPhoneShort"), profile.phone || "—")}</div></div></div><div class="member-v2-actions"><button type="button" class="btn btn-secondary btn-small member-v2-edit">${esc(t("memberEditProfile"))}</button><div class="member-v2-colors"><b>${esc(t("memberMyColors"))}</b><div class="member-v2-color-row"></div></div></div>`;
    const av = card.querySelector(".member-v2-avatar");
    if (profile.avatar_url)
      av.style.backgroundImage = `url("${String(profile.avatar_url).replace(/"/g, "")}")`;
    const input = card.querySelector(".member-v2-avatar-input");
    card
      .querySelector(".member-v2-avatar-change")
      ?.addEventListener("click", () => input?.click());
    input?.addEventListener("change", uploadAvatar);
    const colors = {
        blue: "#1478ff",
        purple: "#7c4dff",
        green: "#12a36d",
        orange: "#f28c28",
        red: "#e44747",
        cyan: "#00a6b8",
      },
      row = card.querySelector(".member-v2-color-row");
    const activeColor = colors[profile.theme_color];
    if (activeColor)
      document.documentElement.style.setProperty(
        "--member-accent",
        activeColor,
      );
    else document.documentElement.style.removeProperty("--member-accent");
    for (const [key, color] of Object.entries(colors)) {
      const b = document.createElement("button");
      b.type = "button";
      b.className =
        "member-v2-color" + (profile.theme_color === key ? " active" : "");
      b.style.setProperty("--swatch", color);
      b.onclick = () => updateTheme(key, color, b, row);
      row.appendChild(b);
    }
  }
  function foldCount(id, n) {
    const section = $(id),
      title = section?.querySelector(
        ":scope > .member-fold-head .member-fold-title",
      );
    if (!title) return;
    let b = title.querySelector(".member-count-badge");
    if (!b) {
      b = document.createElement("em");
      b.className = "member-count-badge";
      title.insertBefore(b, title.firstChild);
    }
    b.textContent = String(n);
    const brief = section.querySelector(
      ":scope > .member-fold-head .member-fold-brief",
    );
    if (brief) brief.textContent = t("memberRecordsCount", { count: n });
  }
  function renderCounts() {
    foldCount("favorites", stats.favorites);
    foldCount("searches", stats.searches);
    foldCount("orders", stats.orders);
    foldCount("downloads", stats.downloads);
    foldCount("materials", stats.materials);
  }
  function applyOrderSnapshot(next) {
    orders = Array.isArray(next) ? next : [];
    stats.orders = orders.length;
    stats.downloads = orders.filter((o) =>
      Boolean(o.delivery_downloaded_at),
    ).length;
    renderProfile();
    renderCounts();
  }
  function applyCounts(next) {
    if (!next || typeof next !== "object") return;
    for (const k of ["favorites", "searches", "materials"]) {
      if (Number.isFinite(Number(next[k]))) stats[k] = Number(next[k]);
    }
    renderCounts();
  }
  async function refresh() {
    if (!user || refreshing) return;
    refreshing = true;
    try {
      const pr = await db
        .from("profiles")
        .select(
          "display_name,phone,wechat,whatsapp,telegram,locale,created_at,member_level,avatar_url,theme_color,valid_order_count,total_spent",
        )
        .eq("user_id", user.id)
        .maybeSingle();
      if (!pr.error) profile = pr.data || {};
      renderProfile();
      renderCounts();
    } finally {
      refreshing = false;
    }
  }
  function rerenderLanguage() {
    renderProfile();
    renderCounts();
  }
  async function init() {
    try {
      user = await window.gyxGetVerifiedUser?.();
    } catch (e) { window.gyxWarn?.(e); }
    if (!user) return;
    if (Array.isArray(window.GYX_MEMBER_ORDER_SNAPSHOT))
      applyOrderSnapshot(window.GYX_MEMBER_ORDER_SNAPSHOT);
    if (window.GYX_MEMBER_COUNTS) applyCounts(window.GYX_MEMBER_COUNTS);
    window.addEventListener("gyx:orders-snapshot", (e) =>
      applyOrderSnapshot(e.detail?.orders),
    );
    window.addEventListener("gyx:member-counts", (e) => applyCounts(e.detail));
    await refresh();
    window.addEventListener("gyx:profile-updated", refresh);
    window.addEventListener("gyx:languagechange", rerenderLanguage);
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
