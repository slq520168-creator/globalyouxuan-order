(() => {
  "use strict";
  const I = window.GYXI18N,
    t = (k, v) => I.t(k, v),
    q = (s, r = document) => r.querySelector(s),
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
      ),
    countBrief = (n) =>
      window.GYXI18N.t("memberAccordionCopy001", { v1: Number(n || 0) });
  function makeChevron() {
    const s = document.createElement("span");
    s.className = "member-fold-chevron";
    s.innerHTML = `<b>${esc(t("memberExpand"))}</b><i>⌄</i>`;
    return s;
  }
  function makeCountBadge(n = 0) {
    const b = document.createElement("em");
    b.className = "member-count-badge";
    b.textContent = String(Number(n || 0));
    return b;
  }
  function setTitle(title, text, count = 0) {
    title.textContent = "";
    title.append(makeCountBadge(count), document.createTextNode(text));
  }
  function updateMarker(header, open) {
    const m = q(".member-fold-chevron", header);
    if (!m) return;
    const b = q("b", m);
    if (b) b.textContent = t(open ? "memberCollapse" : "memberExpand");
    header
      .closest(".panel,.profile-card")
      ?.classList.toggle("member-fold-open", open);
  }
  function toggle(header, body, force) {
    const open = typeof force === "boolean" ? force : body.hidden;
    body.hidden = !open;
    header.setAttribute("aria-expanded", String(open));
    updateMarker(header, open);
    if (open)
      body.dispatchEvent(new CustomEvent("member:opened", { bubbles: true }));
  }
  function setupProfile() {
    const card = q(".profile-card");
    if (!card || card.dataset.foldReady === "1") return;
    card.dataset.foldReady = "1";
    const children = [...card.children],
      body = document.createElement("div");
    body.className = "member-fold-body profile-fold-body";
    children.forEach((n) => body.appendChild(n));
    const header = document.createElement("button");
    header.type = "button";
    header.className = "member-fold-head profile-fold-head";
    header.setAttribute("aria-expanded", "false");
    const title = document.createElement("span");
    title.className = "member-fold-title";
    setTitle(title, window.GYXI18N.t("memberAccordionCopy002"), 6);
    const brief = document.createElement("span");
    brief.className = "member-fold-brief";
    brief.textContent = countBrief(6);
    const left = document.createElement("span");
    left.className = "member-fold-labels";
    left.append(title, brief);
    header.append(left, makeChevron());
    card.append(header, body);
    body.hidden = true;
    header.addEventListener("click", () => toggle(header, body));
  }
  const sectionCopy = {
    paymentMethods: { title: () => t("memberPaymentMethodsTitle"), initial: 4 },
    favorites: { title: () => t("favoritesTitle"), initial: 0 },
    searches: { title: () => t("searchesTitle"), initial: 0 },
    orders: { title: () => t("ordersTitle"), initial: 0 },
    downloads: { title: () => t("downloadsTitle"), initial: 0 },
    materials: { title: () => t("materialsTitle"), initial: 0 },
    cloudService: {
      title: () => window.GYXI18N.t("memberAccordionCopy003"),
      initial: 1,
    },
    smartSupport: {
      title: () => window.GYXI18N.t("memberAccordionCopy004"),
      initial: 2,
    },
    inbox: {
      title: () => window.GYXI18N.t("memberAccordionCopy005"),
      initial: 0,
    },
    memberInbox: {
      title: () => window.GYXI18N.t("memberAccordionCopy005"),
      initial: 0,
    },
    freeZone: {
      title: () => window.GYXI18N.t("memberAccordionCopy006"),
      initial: 0,
    },
  };
  function setupSection(section) {
    if (!section || section.dataset.foldReady === "1") return;
    section.dataset.foldReady = "1";
    const cfg = sectionCopy[section.id] || {
        title: () => t("memberContent"),
        initial: 0,
      },
      count = Number(cfg.initial || 0),
      children = [...section.children],
      body = document.createElement("div");
    body.className = "member-fold-body";
    children.forEach((n) => body.appendChild(n));
    const header = document.createElement("button");
    header.type = "button";
    header.className = "member-fold-head";
    header.setAttribute("aria-expanded", "false");
    const left = document.createElement("span");
    left.className = "member-fold-labels";
    const title = document.createElement("span");
    title.className = "member-fold-title";
    setTitle(title, cfg.title(), count);
    const brief = document.createElement("span");
    brief.className = "member-fold-brief";
    brief.textContent = countBrief(count);
    left.append(title, brief);
    header.append(left, makeChevron());
    section.append(header, body);
    body.hidden = true;
    header.addEventListener("click", () => toggle(header, body));
  }
  function refreshOne(section, isProfile = false) {
    if (!section) return;
    const head = q(":scope > .member-fold-head", section),
      title = q(":scope > .member-fold-head .member-fold-title", section),
      brief = q(":scope > .member-fold-head .member-fold-brief", section);
    if (!head || !title) return;
    const badge = q(".member-count-badge", title),
      count = Number(badge?.textContent || 0),
      text = isProfile
        ? window.GYXI18N.t("memberAccordionCopy002")
        : sectionCopy[section.id]?.title?.() || t("memberContent");
    setTitle(title, text, count);
    if (brief) brief.textContent = countBrief(count);
    updateMarker(head, head.getAttribute("aria-expanded") === "true");
  }
  function refreshLanguage() {
    refreshOne(q(".profile-card"), true);
    document
      .querySelectorAll(".dashboard-main > .panel")
      .forEach((s) => refreshOne(s, false));
  }
  async function visitorCountry() {
    try {
      const r = await fetch("/cdn-cgi/trace?" + Date.now(), {
        cache: "no-store",
        credentials: "same-origin",
      });
      if (!r.ok) return "";
      const x = await r.text(),
        m = x.match(/(?:^|\n)loc=([A-Z]{2})(?:\n|$)/i);
      return m ? m[1].toUpperCase() : "";
    } catch {
      return "";
    }
  }
  async function ensureCloudSection() {
    const host = q(".dashboard-main"),
      materials = q("#materials");
    if (!host || q("#cloudService")) return false;
    const country = await visitorCountry();
    if (country === "CN") {
      document.documentElement.dataset.cloudRegion = "blocked-cn";
      return false;
    }
    document.documentElement.dataset.cloudRegion = country || "unknown";
    const section = document.createElement("section");
    section.id = "cloudService";
    section.className = "panel cloud-service-panel";
    section.innerHTML = `<div class="panel-head"><div><h2>${esc(window.GYXI18N.t("memberAccordionCopy003"))}</h2><p class="muted">${esc(t("memberCloudLead"))}</p></div></div><div id="cloudChatList" class="cloud-chat-list"></div><div class="cloud-chat-toolbar"><span id="cloudUsageText" hidden></span><button id="cloudNewSession" class="btn btn-secondary btn-small" type="button">${esc(t("memberNewSession"))}</button></div><form id="cloudChatForm" class="cloud-chat-form"><textarea id="cloudChatInput" class="textarea" rows="2" placeholder="${esc(t("memberCloudPrompt"))}"></textarea><button id="cloudChatSend" class="btn" type="submit">${esc(t("memberSend"))}</button></form>`;
    if (materials) materials.insertAdjacentElement("afterend", section);
    else host.appendChild(section);
    setupSection(section);
    const sc = document.createElement("script");
    sc.src = "member-cloud-service.js?v=f0bd606a56";
    sc.async = false;
    document.body.appendChild(sc);
    return true;
  }
  function placeBottomSections() {
    const host = q(".dashboard-main"),
      inbox = q("#memberInbox") || q("#inbox"),
      free = q("#freeZone");
    if (host && inbox) host.appendChild(inbox);
    if (host && free) host.appendChild(free);
    if (inbox) setupSection(inbox);
    if (free) setupSection(free);
  }
  function openHash() {
    const id = (location.hash || "").replace("#", "");
    if (!id) return;
    const section = document.getElementById(id);
    if (!section) return;
    setupSection(section);
    const head = q(":scope > .member-fold-head", section),
      body = q(":scope > .member-fold-body", section);
    if (head && body) toggle(head, body, true);
    setTimeout(
      () => section.scrollIntoView({ behavior: "auto", block: "start" }),
      40,
    );
  }
  async function init() {
    setupProfile();
    [
      "paymentMethods",
      "favorites",
      "searches",
      "orders",
      "downloads",
      "materials",
      "smartSupport",
      "inbox",
      "freeZone",
    ].forEach((id) => setupSection(document.getElementById(id)));
    placeBottomSections();
    await ensureCloudSection();
    placeBottomSections();
    openHash();
    window.addEventListener("hashchange", openHash);
    window.addEventListener("gyx:languagechange", () =>
      setTimeout(refreshLanguage, 0),
    );
  }
  window.GYXMemberAccordion = {
    setupSection,
    setupProfile,
    countBrief,
    refreshLanguage,
    openHash,
  };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
