(() => {
  "use strict";
  const I18N = window.GYXI18N,
    tr = (key, vars) => I18N.t(key, vars),
    dateLocale = () =>
      I18N.locale === "zh" ? "zh-CN" : I18N.locale === "km" ? "km-KH" : "en";
  const $ = (s) => document.querySelector(s),
    $$ = (s) => Array.from(document.querySelectorAll(s));
  const esc = (v) =>
    String(v ?? "").replace(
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
  const CARDS = [
    {
      key: "web",
      titleKey: "fixed_card_web_title",
      introKey: "fixed_card_web_intro",
      schemes: [
        ["HFW01", 1140, "web-photo", 99],
        ["HFW02", 1142, "web-merchant", 399],
        ["HFW03", 1143, "web-brand", 999],
        ["HFW04", 1144, "web-enterprise", 3999],
      ],
    },
    {
      key: "automation",
      titleKey: "fixed_card_automation_title",
      introKey: "fixed_card_automation_intro",
      schemes: [
        ["HFA01", 91, "automation-trial", 9.9],
        ["HFA02", 92, "automation-small", 99],
        ["HFA03", 196, "automation-team", 999],
        ["HFA04", 201, "automation-enterprise", 3999],
      ],
    },
    {
      key: "ai",
      titleKey: "fixed_card_ai_title",
      introKey: "fixed_card_ai_intro",
      schemes: [
        ["HFI01", 1, "ai-trial", 9.9],
        ["HFI02", 159, "ai-content", 99],
        ["HFI03", 134, "ai-office", 999],
        ["HFI04", 143, "ai-enterprise", 3999],
      ],
    },
    {
      key: "digital",
      titleKey: "fixed_card_digital_title",
      introKey: "fixed_card_digital_intro",
      schemes: [
        ["HFD01", 41, "digital-trial", 9.9],
        ["HFD02", 157, "digital-study", 99],
        ["HFD03", 160, "digital-expert", 999],
        ["HFD04", 59, "digital-private", 3999],
      ],
    },
  ];
  const FIXED_IDS = [
    ...new Set(CARDS.flatMap((c) => c.schemes.map((x) => x[1]))),
  ];
  let settings = [],
    answers = [],
    editing = null,
    opened = "web",
    loading = false;
  async function api(body) {
    const { data } = await window.gyxSupabase.auth.getSession();
    const s = data?.session;
    if (!s) {
      location.replace("admin-login.html");
      throw new Error(tr("adminAuto083"));
    }
    const r = await fetch(
      "https://afzcohtnljnmucrkgcaz.supabase.co/functions/v1/admin-api",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + s.access_token,
        },
        body: JSON.stringify(body),
      },
    );
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error)
      throw new Error(j.message || j.error || tr("adminAuto086"));
    return j;
  }
  async function loadFixedAnswers() {
    const q = await window.gyxSupabase.rpc("gyx_admin_answer_options", {
      p_ids: FIXED_IDS,
    });
    if (q.error) throw q.error;
    return q.data || [];
  }
  const getSetting = (key) => settings.find((x) => x.key === key)?.value || "";
  function schemesFor(card) {
    return card.schemes
      .map(([schemeId, answerId, productId, price]) => {
        const a = answers.find((x) => Number(x.id) === Number(answerId));
        return a
          ? {
              ...a,
              __scheme_id: schemeId,
              __product_id: productId,
              __price: price,
            }
          : null;
      })
      .filter(Boolean);
  }
  function style() {
    if ($("#fixedCardAdminStyle")) return;
    const s = document.createElement("style");
    s.id = "fixedCardAdminStyle";
    s.textContent = `
.fixed-card-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.fixed-card-box{border:1px solid #dfe6f0;border-radius:18px;background:#fff;overflow:hidden}.fixed-card-head{padding:16px;background:#f8fbff}.fixed-card-head-main{cursor:pointer}.fixed-card-head h3{margin:0;color:#c8242f;font-size:22px}.fixed-card-head p{white-space:pre-line;margin:6px 0 0;color:#475467;font-size:13px;line-height:1.5}.fixed-card-head-actions{margin-top:10px}.fixed-card-body{padding:12px;border-top:1px solid #e5eaf0;display:grid;gap:10px}.fixed-card-body.hidden{display:none}.fixed-scheme{border:1px solid #e2e8f0;border-radius:14px;padding:12px;background:#fff}.fixed-scheme-top{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}.fixed-scheme h4{margin:0;font-size:15px;color:#172033}.fixed-price{font-weight:900;color:#c8242f;white-space:nowrap}.fixed-scheme-summary{margin:7px 0;color:#667085;font-size:12px;line-height:1.55}.fixed-scheme-meta{font-size:11px;color:#98a2b3;display:flex;gap:10px;flex-wrap:wrap}.fixed-scheme-actions{margin-top:10px;display:flex;gap:8px;flex-wrap:wrap}.fixed-empty{padding:18px;text-align:center;color:#98a2b3}.fixed-editor-mask{position:fixed;inset:0;z-index:5000;background:#f4f8ff;display:block;overflow:hidden}.fixed-editor-mask.hidden{display:none!important}.fixed-editor{width:100%;height:100dvh;overflow:hidden;background:#fff;display:flex;flex-direction:column}.fixed-editor-head{flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;border-bottom:1px solid #e5eaf0;background:#fff}.fixed-editor-head h3{margin:0;font-size:19px}.fixed-editor-scroll{flex:1 1 auto;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;padding:14px 16px 22px}.fixed-editor-grid{display:grid;gap:12px;max-width:1100px;margin:auto}.fixed-editor-field{display:flex;flex-direction:column;gap:6px}.fixed-editor-field label{font-size:13px;color:#475467;font-weight:800}.fixed-editor-field input,.fixed-editor-field textarea{width:100%;box-sizing:border-box;border:1px solid #cfd8e6;border-radius:12px;padding:12px;font:inherit;font-size:16px;color:#172033;background:#fff}.fixed-editor-field textarea[data-role="answer"]{min-height:calc(100dvh - 330px);line-height:1.72;resize:vertical}.fixed-editor-actions{flex:0 0 auto;background:#fff;border-top:1px solid #e5eaf0;padding:10px 16px calc(10px + env(safe-area-inset-bottom,0px));display:flex;justify-content:flex-end;gap:10px}.fixed-editor-actions button{min-height:44px}.fixed-toolbar{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;flex-wrap:wrap}.fixed-toolbar p{margin:0;color:#667085;font-size:13px}@media(max-width:780px){.fixed-card-grid{grid-template-columns:1fr}.fixed-card-head h3{font-size:20px}.fixed-editor-head{padding:12px 14px}.fixed-editor-scroll{padding:12px 14px 18px}.fixed-editor-field textarea[data-role="answer"]{min-height:calc(100dvh - 315px)}.fixed-editor-actions{padding-left:14px;padding-right:14px}.fixed-editor-actions button{flex:1}}
`;
    document.head.appendChild(s);
  }
  function closeEditor() {
    const m = $("#fixedCardEditor");
    if (m) m.classList.add("hidden");
    document.body.style.overflow = "";
    editing = null;
  }
  function ensureEditor() {
    let m = $("#fixedCardEditor");
    if (m) return m;
    m = document.createElement("div");
    m.id = "fixedCardEditor";
    m.className = "fixed-editor-mask hidden";
    m.innerHTML = `${tr("adminAuto420")}`;
    document.body.appendChild(m);
    m.querySelectorAll("[data-fixed-close]").forEach(
      (b) => (b.onclick = closeEditor),
    );
    $("#fixedCardSave").onclick = save;
    return m;
  }
  function openCardEditor(card) {
    editing = { type: "card", card };
    const m = ensureEditor();
    $("#fixedEditorTitle").textContent =
      tr("adminAuto421") + getSetting(card.titleKey);
    $("#fixedEditorFields").innerHTML =
      `${tr("adminAuto422")}${esc(getSetting(card.titleKey))}${tr("adminAuto423")}${esc(getSetting(card.introKey))}</textarea></div>`;
    document.body.style.overflow = "hidden";
    m.classList.remove("hidden");
  }
  function openSchemeEditor(answer) {
    editing = { type: "scheme", answer };
    const m = ensureEditor();
    $("#fixedEditorTitle").textContent =
      tr("adminAuto424") + (answer.title || answer.__scheme_id || "");
    $("#fixedEditorFields").innerHTML =
      `${tr("adminAuto425")}${esc(answer.__scheme_id || "")} · ${esc(answer.__price)}${tr("adminAuto426")}${esc(answer.title || "")}${tr("adminAuto427")}${esc(answer.answer_summary || "")}${tr("adminAuto428")}${esc(answer.answer_detail_zh || "")}</textarea></div>`;
    document.body.style.overflow = "hidden";
    m.classList.remove("hidden");
    m.querySelector(".fixed-editor-scroll").scrollTop = 0;
  }
  async function saveSetting(key, value) {
    const row = settings.find((x) => x.key === key);
    if (!row) throw new Error(tr("adminAuto429") + key);
    await api({
      action: "save",
      resource: "settings",
      data: {
        key,
        value,
        label: row.label,
        group_name: "fixed_cards",
        is_public: false,
      },
      original_pk: key,
    });
  }
  async function save() {
    if (!editing) return;
    const btn = $("#fixedCardSave");
    btn.disabled = true;
    btn.textContent = tr("adminAuto430");
    try {
      if (editing.type === "card") {
        await saveSetting(
          editing.card.titleKey,
          $('[data-role="card-title"]').value.trim(),
        );
        await saveSetting(
          editing.card.introKey,
          $('[data-role="card-intro"]').value.trim(),
        );
      } else {
        const a = editing.answer;
        const data = {
          id: a.id,
          answer_code: a.answer_code,
          module_code: a.module_code,
          title: $('[data-role="scheme-title"]').value.trim(),
          answer_summary: $('[data-role="scheme-summary"]').value.trim(),
          keywords: a.keywords || [],
          product_id: a.__product_id || a.product_id,
          priority: a.priority,
          is_active: a.is_active !== false,
          title_en: "",
          title_km: "",
          answer_summary_en: "",
          answer_summary_km: "",
          answer_detail_zh: $('[data-role="answer"]').value,
          answer_detail_en: "",
          answer_detail_km: "",
          source_name: a.source_name || "",
          content_version: Number(a.content_version || 1) + 1,
          image_url: a.image_url || "",
          delivery_scheme_id: a.__scheme_id || "",
        };
        console.info(
          "[GYX delivery] Chinese source changed; stale English and Khmer fields invalidated",
          { answer_id: a.id },
        );
        await api({
          action: "save",
          resource: "answers",
          data,
          original_pk: a.id,
        });
      }
      closeEditor();
      await loadCards();
    } catch (e) {
      alert(tr("adminAuto431") + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = tr("adminAuto432");
    }
  }
  function schemeHtml(a) {
    const len = (a.answer_detail_zh || "").length;
    return `<article class="fixed-scheme"><div class="fixed-scheme-top"><h4>${esc(a.title || tr("adminAuto433"))}</h4><span class="fixed-price">${esc(a.__price)}</span></div><p class="fixed-scheme-summary">${esc(a.answer_summary || tr("adminAuto434"))}${tr("adminAuto435")}${esc(a.__scheme_id)}${tr("adminAuto436")}${len}${tr("adminAuto437")}${a.is_active === false ? tr("adminAuto438") : tr("adminAuto439")}</span></div><div class="fixed-scheme-actions"><button type="button" class="edit-btn" data-scheme-edit="${esc(a.id)}${tr("adminAuto440")}`;
  }
  function render() {
    const box = $('[data-table="fixed"]');
    if (!box) return;
    box.className = "";
    box.innerHTML = `${tr("adminAuto441")}${CARDS.map((c) => {
      const title = getSetting(c.titleKey),
        intro = getSetting(c.introKey),
        ss = schemesFor(c),
        isOpen = opened === c.key;
      return `<section class="fixed-card-box"><header class="fixed-card-head"><div class="fixed-card-head-main" data-fixed-open="${c.key}"><h3>${esc(title)}</h3><p>${esc(intro)}</p></div><div class="fixed-card-head-actions"><button type="button" class="refresh-btn" data-card-edit="${c.key}${tr("adminAuto442")}${isOpen ? "" : "hidden"}">${ss.length ? ss.map(schemeHtml).join("") : tr("adminAuto443")}</div></section>`;
    }).join("")}</div>`;
    $("#fixedCardRefresh").onclick = loadCards;
    box.querySelectorAll("[data-fixed-open]").forEach(
      (h) =>
        (h.onclick = () => {
          opened = opened === h.dataset.fixedOpen ? "" : h.dataset.fixedOpen;
          render();
        }),
    );
    box.querySelectorAll("[data-card-edit]").forEach(
      (b) =>
        (b.onclick = () => {
          const c = CARDS.find((x) => x.key === b.dataset.cardEdit);
          if (c) openCardEditor(c);
        }),
    );
    box.querySelectorAll("[data-scheme-edit]").forEach(
      (b) =>
        (b.onclick = () => {
          for (const c of CARDS) {
            const a = schemesFor(c).find(
              (x) => String(x.id) === String(b.dataset.schemeEdit),
            );
            if (a) {
              openSchemeEditor(a);
              break;
            }
          }
        }),
    );
  }
  async function loadCards() {
    if (loading) return;
    const box = $('[data-table="fixed"]');
    if (!box) return;
    loading = true;
    box.innerHTML = tr("adminAuto444");
    try {
      const s = await api({ action: "list", resource: "settings", limit: 300 });
      settings = (s.data || []).filter((x) => x.group_name === "fixed_cards");
      try {
        answers = await loadFixedAnswers();
      } catch (answerErr) {
        console.error("direct fixed answer query failed", answerErr);
        try {
          const fallback = await api({
            action: "list",
            resource: "answers",
            limit: 2000,
          });
          answers = (fallback.data || []).filter((x) =>
            FIXED_IDS.includes(Number(x.id)),
          );
        } catch (fallbackErr) {
          answers = [];
          console.error("fallback fixed answers failed", fallbackErr);
        }
      }
      render();
    } catch (e) {
      box.innerHTML = tr("adminAuto445") + esc(e.message) + "</div>";
    } finally {
      loading = false;
    }
  }
  function openFixedPanel() {
    const panel = $("#fixedPanel");
    if (!panel) return;
    $$(".admin-panel-v2").forEach((p) => p.classList.add("hidden"));
    panel.classList.remove("hidden");
    $$(".admin-nav-v2 [data-panel]").forEach((b) =>
      b.classList.toggle("active", b.dataset.panel === "fixed"),
    );
    try {
      history.replaceState(null, "", "#fixed");
    } catch (e) { window.gyxWarn?.(e); }
    const title = panel.querySelector(".admin-section-title h2");
    if (title) title.textContent = tr("adminAuto446");
    const strip = panel.querySelector(".manage-strip");
    if (strip) strip.style.display = "none";
    loadCards();
  }
  function captureFixedClick(e) {
    const btn = e.target.closest?.('.admin-nav-v2 [data-panel="fixed"]');
    if (!btn) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    openFixedPanel();
  }
  function init() {
    style();
    ensureEditor();
    document.addEventListener("click", captureFixedClick, true);
    if (location.hash === "#fixed") {
      setTimeout(openFixedPanel, 600);
      setTimeout(openFixedPanel, 1400);
    }
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
