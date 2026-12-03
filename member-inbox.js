(() => {
  "use strict";
  const db = window.gyxSupabase,
    I = window.GYXI18N,
    t = (k, v) => I.t(k, v);
  if (!db || !I) return;
  let cachedUser = null,
    loaded = false;
  const esc = (s) =>
    String(s ?? "").replace(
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
  const fmt = (v) => {
    try {
      return new Intl.DateTimeFormat(I.locale === "zh" ? "zh-CN" : I.locale, {
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(v));
    } catch {
      return "";
    }
  };
  async function getUser() {
    if (cachedUser) return cachedUser;
    cachedUser = (await window.gyxGetVerifiedUser?.()) || null;
    return cachedUser;
  }
  function ensurePanel() {
    let p = document.getElementById("memberInbox");
    if (p) {
      window.GYXMemberAccordion?.setupSection?.(p);
      return p;
    }
    p = document.getElementById("inbox");
    if (p) {
      p.id = "memberInbox";
      window.GYXMemberAccordion?.setupSection?.(p);
      return p;
    }
    const host = document.querySelector(".dashboard-main");
    if (!host) return null;
    p = document.createElement("section");
    p.id = "memberInbox";
    p.className = "panel";
    p.innerHTML = `<div class="panel-head"><div><h2><span id="memberInboxBadge" style="font-size:12px"></span>${esc(t("memberInboxTitle"))}</h2><p class="muted">${esc(t("memberInboxLead"))}</p></div><button id="refreshInboxButton" class="btn btn-secondary btn-small" type="button">${esc(t("refresh"))}</button></div><div id="memberInboxList" class="order-list"></div>`;
    host.appendChild(p);
    window.GYXMemberAccordion?.setupSection?.(p);
    document
      .getElementById("refreshInboxButton")
      ?.addEventListener("click", () => load(true));
    return p;
  }
  function setFoldBadge(count) {
    const panel =
        document.getElementById("memberInbox") ||
        document.getElementById("inbox"),
      n = Number(count || 0),
      title = panel?.querySelector(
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
    const brief = panel.querySelector(
      ":scope > .member-fold-head .member-fold-brief",
    );
    if (brief)
      brief.textContent =
        window.GYXMemberAccordion?.countBrief?.(n) ||
        t("memberRecordCount", { count: n });
  }
  async function markRead(id, card, btn) {
    btn.disabled = true;
    const r = await db
      .from("member_inbox_messages")
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq("id", id);
    if (r.error) {
      btn.disabled = false;
      return;
    }
    card.dataset.read = "1";
    card.style.opacity = ".82";
    btn.remove();
    loadBadge();
  }
  async function loadBadge() {
    const u = await getUser();
    if (!u) return;
    const unreadRes = await db
      .from("member_inbox_messages")
      .select("id", { count: "exact", head: true })
      .eq("user_id", u.id)
      .eq("is_read", false);
    const unread = Number(unreadRes.count || 0),
      b = document.getElementById("memberInboxBadge");
    if (b)
      b.textContent = unread
        ? `${t("memberUnreadCount", { count: unread })} `
        : "";
    setFoldBadge(unread);
  }
  async function load(force = false) {
    const panel = ensurePanel();
    if (!panel) return;
    if (loaded && !force) return;
    const list = document.getElementById("memberInboxList");
    if (!list) return;
    const u = await getUser();
    if (!u) {
      list.innerHTML = `<div class="empty-state">${esc(t("memberLoginFirst"))}</div>`;
      return;
    }
    list.innerHTML = `<div class="loading-card">${esc(t("memberLoadingMessages"))}</div>`;
    const { data, error } = await db
      .from("member_inbox_messages")
      .select("id,order_id,title,body,txid,is_read,created_at")
      .eq("user_id", u.id)
      .order("created_at", { ascending: false })
      .limit(20);
    if (error) {
      list.innerHTML = `<div class="empty-state">${esc(t("memberMessageLoadFailed"))}</div>`;
      return;
    }
    loaded = true;
    const rows = data || [];
    if (!rows.length) {
      list.innerHTML = `<div class="empty-state">${esc(t("memberNoMessages"))}</div>`;
      loadBadge();
      return;
    }
    list.replaceChildren();
    rows.forEach((m) => {
      const card = document.createElement("article");
      card.className = "order-card";
      card.dataset.read = m.is_read ? "1" : "0";
      const body = esc(m.body).replace(/\n/g, "<br>");
      card.innerHTML = `<div class="order-top"><div><h3 class="order-title">${esc(m.title)}</h3><p class="order-number">${fmt(m.created_at)}</p></div><span class="status-badge ${m.is_read ? "paid" : "checking"}">${esc(t(m.is_read ? "memberRead" : "memberUnread"))}</span></div><div class="material-preview" style="white-space:normal;line-height:1.65">${body}</div>`;
      if (!m.is_read) {
        const actions = document.createElement("div");
        actions.className = "order-actions";
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn btn-secondary btn-small";
        b.textContent = t("memberMarkRead");
        b.addEventListener("click", () => markRead(m.id, card, b));
        actions.appendChild(b);
        card.appendChild(actions);
      }
      list.appendChild(card);
    });
    loadBadge();
  }
  function init() {
    ensurePanel();
    loadBadge();
    document.addEventListener("member:opened", (e) => {
      const id = e.target?.id;
      if (id === "memberInbox" || id === "inbox") load(false);
    });
    window.addEventListener("gyx:languagechange", () => {
      loaded = false;
      loadBadge();
    });
    window.addEventListener("gyx:payment-state-synced", () => {
      loaded = false;
      load(true);
    });
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
