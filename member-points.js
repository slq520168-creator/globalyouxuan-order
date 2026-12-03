(() => {
  "use strict";
  if (window.__GYX_MEMBER_POINTS__) return;
  window.__GYX_MEMBER_POINTS__ = 1;
  const db = window.gyxSupabase,
    $ = (s) => document.querySelector(s),
    esc = (s) =>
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
  let account = null,
    rewards = [],
    redemptions = [],
    ledger = [],
    pendingRewardId = null,
    inlineObserver = null;
  function rewardDisplay(r) {
    const id = String(r?.id || ""),
      nameKey = "pointsReward." + id + ".name",
      descriptionKey = "pointsReward." + id + ".description";
    if (
      Object.prototype.hasOwnProperty.call(window.GYXI18N.resources.zh, nameKey)
    )
      return {
        title: window.GYXI18N.t(nameKey),
        subtitle: window.GYXI18N.t(descriptionKey),
      };
    console.warn(
      `[GYXI18N] missing ${window.GYXI18N.locale}:${nameKey}; fallback=zh database snapshot`,
    );
    return {
      title: r?.title || r?.reward_title || "",
      subtitle: r?.subtitle || "",
    };
  }
  const ledgerKeys = {
    注册奖励: "memberPointsLedgerRegistration",
    真实消费获得积分: "memberPointsLedgerPurchase",
    "完善Telegram +20积分": "memberPointsLedgerTelegram",
    "完善WhatsApp +20积分": "memberPointsLedgerWhatsapp",
    "完善姓名 +20积分": "memberPointsLedgerName",
    "完善微信 +20积分": "memberPointsLedgerWechat",
    "完善电话 +20积分": "memberPointsLedgerPhone",
    "完善登录邮箱 +20积分": "memberPointsLedgerEmail",
    "完善语言 +20积分": "memberPointsLedgerLanguage",
  };
  function ledgerDisplay(s) {
    const key = ledgerKeys[String(s || "")];
    if (key) return window.GYXI18N.t(key);
    if (String(s || "").startsWith("积分兑换：")) {
      const zhTitle = String(s).slice(5),
        r = rewards.find((x) => x.title === zhTitle),
        d = r ? rewardDisplay(r) : { title: zhTitle };
      return window.GYXI18N.t("memberPointsLedgerRedemption", {
        title: d.title,
      });
    }
    return s || "";
  }
  function setupFold() {
    const section = document.getElementById("points");
    if (!section) return;
    window.GYXMemberAccordion?.setupSection?.(section);
    const title = section.querySelector(
      ":scope > .member-fold-head .member-fold-title",
    );
    const brief = section.querySelector(
      ":scope > .member-fold-head .member-fold-brief",
    );
    if (title) {
      const badge = title.querySelector(".member-count-badge");
      title.textContent = "";
      if (badge) {
        badge.textContent = "9";
        title.appendChild(badge);
      }
      title.appendChild(
        document.createTextNode(window.GYXI18N.t("memberPointsTitle")),
      );
    }
    if (brief)
      brief.textContent =
        window.GYXMemberAccordion?.countBrief?.(9) ||
        window.GYXI18N.t("memberPointsCopy001");
  }
  function syncInline() {
    const level = $(".member-v2-level");
    if (!level || !account) return false;
    let el = level.querySelector(".member-points-inline");
    if (!el) {
      el = document.createElement("span");
      el.className = "member-points-inline";
      level.appendChild(el);
    }
    const html = `${esc(window.GYXI18N.t("memberPointsCopy002"))} <b>${Number(account.balance || 0)}</b>`;
    if (el.innerHTML !== html) el.innerHTML = html;
    return true;
  }
  function scheduleInlineSync() {
    syncInline();
    const profile = document.querySelector(".profile-card");
    if (!profile || inlineObserver) return;
    inlineObserver = new MutationObserver(() => syncInline());
    inlineObserver.observe(profile, { childList: true, subtree: true });
  }
  function render() {
    const host = document.getElementById("pointsContent");
    if (!host || !account) return;
    const redeemedIds = new Set(redemptions.map((x) => x.reward_id));
    host.innerHTML = `<div class="points-summary"><div class="points-balance"><small>${esc(window.GYXI18N.t("memberPointsCopy003"))}</small><strong>${Number(account.balance || 0)}</strong></div><div class="points-lock ${account.redemption_unlocked ? "ok" : "no"}">${esc(account.redemption_unlocked ? window.GYXI18N.t("memberPointsCopy004") : window.GYXI18N.t("memberPointsCopy005"))}</div></div><p class="points-rule">${esc(window.GYXI18N.t("memberPointsCopy006"))}</p><div class="points-grid">${rewards
      .map((r) => {
        const d = rewardDisplay(r),
          done = redeemedIds.has(r.id),
          enough = Number(account.balance) >= Number(r.points_cost),
          locked = !account.redemption_unlocked;
        let text = done
          ? window.GYXI18N.t("memberDownloadActionCopy010")
          : locked
            ? window.GYXI18N.t("memberPointsCopy005")
            : !enough
              ? window.GYXI18N.t("memberPointsCopy007", {
                  v1: Number(r.points_cost) - Number(account.balance),
                })
              : window.GYXI18N.t("memberPointsCopy008");
        return `<article class="points-card"><h3>${esc(d.title)}</h3><p>${esc(d.subtitle)}</p><div class="points-value"><span>${esc(window.GYXI18N.t("memberPointsCopy009"))}</span><span class="num">${Number(r.reference_value_rmb)}</span><small>RMB</small></div><button type="button" class="btn" data-redeem="${esc(r.id)}" ${done || locked || !enough ? "disabled" : ""}>${esc(text)}</button></article>`;
      })
      .join("")}</div>${
      redemptions.length
        ? `<div class="points-redeemed"><h3>${esc(window.GYXI18N.t("memberPointsCopy010"))}</h3>${redemptions
            .map((x) => {
              const d = rewardDisplay({
                id: x.reward_id,
                reward_title: x.reward_title,
              });
              return `<div class="points-redeemed-card"><span>${esc(d.title)}</span><button type="button" class="btn btn-secondary btn-small" data-view-redemption="${x.id}">${esc(window.GYXI18N.t("memberPointsCopy011"))}</button></div>`;
            })
            .join("")}</div>`
        : ""
    }<div class="points-history"><h3>${esc(window.GYXI18N.t("memberPointsCopy012"))}</h3><div class="points-history-list">${
      ledger
        .slice(0, 12)
        .map(
          (x) =>
            `<div class="points-history-item"><span>${esc(ledgerDisplay(x.description))}</span><b class="${Number(x.points_delta) > 0 ? "plus" : "minus"}">${Number(x.points_delta) > 0 ? "+" : ""}${Number(x.points_delta)}</b></div>`,
        )
        .join("") ||
      `<div class="empty-state">${esc(window.GYXI18N.t("memberPointsCopy013"))}</div>`
    }</div></div>`;
    scheduleInlineSync();
  }
  function ensureModal() {
    let m = document.getElementById("pointsModal");
    if (!m) {
      m = document.createElement("div");
      m.id = "pointsModal";
      m.className = "points-modal";
      m.hidden = true;
      m.innerHTML =
        '<div class="points-modal-box"><button type="button" class="btn btn-secondary btn-small points-modal-close">×</button><h2></h2><div class="points-delivery-content"></div><pre></pre><div class="points-modal-actions" hidden><button type="button" class="btn btn-secondary" data-cancel-redeem></button><button type="button" class="btn" data-confirm-redeem></button></div></div>';
      document.body.appendChild(m);
      m.addEventListener("click", (e) => {
        if (
          e.target === m ||
          e.target.closest(".points-modal-close") ||
          e.target.closest("[data-cancel-redeem]")
        ) {
          pendingRewardId = null;
          m.hidden = true;
        }
        const c = e.target.closest("[data-confirm-redeem]");
        if (c && pendingRewardId) confirmRedeem(pendingRewardId);
      });
    }
    return m;
  }
  function normalizeDeliveryText(text) {
    return String(text ?? "")
      .replace(/\\r\\n/g, "\n")
      .replace(/\\n/g, "\n")
      .replace(/\r\n?/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }
  function formatDeliveryText(text) {
    const normalized = normalizeDeliveryText(text);
    if (!normalized)
      return `<p>${esc(window.GYXI18N.t("memberPointsCopy014"))}</p>`;
    let lines = normalized
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean);
    if (lines.length === 1 && /\s(?:[2-9]|10)\.\s/.test(lines[0]))
      lines = lines[0]
        .split(/\s+(?=\d{1,2}\.\s)/)
        .map((x) => x.trim())
        .filter(Boolean);
    return lines
      .map((line) => {
        const m = line.match(/^(\d{1,2})[\.、]\s*(.+)$/);
        if (m) {
          const body = m[2];
          const cut = body.search(/[：:]/);
          if (cut > 0 && cut < 18) {
            const lead = body.slice(0, cut + 1),
              rest = body.slice(cut + 1).trim();
            return `<div class="delivery-item"><strong>${esc(m[1] + ". " + lead)}</strong>${rest ? `<span>${esc(rest)}</span>` : ""}</div>`;
          }
          return `<div class="delivery-item"><strong>${esc(m[1] + ".")}</strong><span>${esc(body)}</span></div>`;
        }
        return `<p class="delivery-lead">${esc(line)}</p>`;
      })
      .join("");
  }
  function showContentModal(title, text, rewardId) {
    const m = ensureModal();
    pendingRewardId = null;
    const d = rewardDisplay({ id: rewardId, reward_title: title });
    m.querySelector("h2").textContent = d.title || title;
    const content = m.querySelector(".points-delivery-content"),
      pre = m.querySelector("pre");
    const deliveryText =
      window.GYXDeliveryContent?.rewardText?.(rewardId, text) ||
      normalizeDeliveryText(text);
    content.innerHTML = formatDeliveryText(deliveryText);
    content.hidden = false;
    pre.hidden = true;
    pre.textContent = "";
    m.querySelector(".points-modal-actions").hidden = true;
    m.hidden = false;
  }
  function openRedeemConfirm(id) {
    const reward = rewards.find((x) => x.id === id);
    if (!reward) return;
    const d = rewardDisplay(reward);
    pendingRewardId = id;
    const m = ensureModal();
    m.querySelector("h2").textContent = window.GYXI18N.t("memberPointsCopy015");
    const content = m.querySelector(".points-delivery-content"),
      pre = m.querySelector("pre");
    content.hidden = true;
    content.innerHTML = "";
    pre.hidden = false;
    pre.textContent = window.GYXI18N.t("memberPointsCopy016", {
      v1: d.title,
      v2: reward.points_cost,
    });
    const actions = m.querySelector(".points-modal-actions");
    actions.hidden = false;
    actions.querySelector("[data-cancel-redeem]").textContent =
      window.GYXI18N.t("memberCheckoutCancel");
    actions.querySelector("[data-confirm-redeem]").textContent =
      window.GYXI18N.t("memberPointsCopy015");
    m.hidden = false;
  }
  async function load() {
    const user = await window.gyxGetVerifiedUser?.();
    if (!user) return;
    const [a, r, d, l] = await Promise.all([
      db
        .from("member_point_accounts")
        .select("balance,lifetime_earned,lifetime_spent,redemption_unlocked")
        .eq("user_id", user.id)
        .maybeSingle(),
      db
        .from("member_point_rewards")
        .select("id,title,subtitle,reference_value_rmb,points_cost")
        .eq("active", true)
        .order("sort_order"),
      db
        .from("member_point_redemptions")
        .select(
          "id,reward_id,reward_title,reference_value_rmb,delivery_text_snapshot,points_spent,created_at",
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
      db
        .from("member_point_ledger")
        .select("id,points_delta,description,created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(30),
    ]);
    if (a.error) {
      console.error(a.error);
      return;
    }
    account = a.data || {
      balance: 0,
      lifetime_earned: 0,
      lifetime_spent: 0,
      redemption_unlocked: false,
    };
    rewards = r.data || [];
    redemptions = d.data || [];
    ledger = l.data || [];
    render();
  }
  async function confirmRedeem(id) {
    const reward = rewards.find((x) => x.id === id);
    if (!reward) return;
    const m = ensureModal(),
      btn = m.querySelector("[data-confirm-redeem]");
    btn.disabled = true;
    try {
      const { data, error } = await db.rpc("gyx_redeem_member_reward", {
        p_reward_id: id,
      });
      if (error) {
        const msg = String(error.message || error);
        alert(
          msg.includes("REAL_PURCHASE_REQUIRED")
            ? window.GYXI18N.t("memberPointsCopy017")
            : msg.includes("INSUFFICIENT_POINTS")
              ? window.GYXI18N.t("memberPointsCopy018")
              : msg.includes("ALREADY_REDEEMED")
                ? window.GYXI18N.t("memberPointsCopy019")
                : window.GYXI18N.t("memberPointsCopy020"),
        );
        return;
      }
      pendingRewardId = null;
      const row = Array.isArray(data) ? data[0] : data;
      if (row) showContentModal(row.reward_title, row.delivery_text, id);
      await load();
    } finally {
      btn.disabled = false;
    }
  }
  function bind() {
    document.getElementById("points")?.addEventListener("click", (e) => {
      const b = e.target.closest("[data-redeem]");
      if (b) openRedeemConfirm(b.dataset.redeem);
      const v = e.target.closest("[data-view-redemption]");
      if (v) {
        const x = redemptions.find(
          (r) => String(r.id) === String(v.dataset.viewRedemption),
        );
        if (x)
          showContentModal(
            x.reward_title,
            x.delivery_text_snapshot,
            x.reward_id,
          );
      }
    });
    window.addEventListener("gyx:languagechange", () => {
      setupFold();
      render();
      syncInline();
    });
  }
  async function init() {
    setupFold();
    bind();
    scheduleInlineSync();
    await load();
    syncInline();
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
