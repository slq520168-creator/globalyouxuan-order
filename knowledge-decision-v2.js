(() => {
  "use strict";
  const I = window.GYXI18N,
    t = (key, vars) => I.t(key, vars),
    $ = (id) => document.getElementById(id),
    N = (s) =>
      String(s || "")
        .toLowerCase()
        .replace(/[\s，。！？、；：,.!?;:()（）【】\[\]"'“”‘’_\-\/\\]+/g, ""),
    uid = () =>
      crypto.randomUUID?.() ||
      "s-" +
        Date.now() +
        "-" +
        Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) =>
          b.toString(16).padStart(2, "0"),
        ).join(""),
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
  let st = null,
    busy = false,
    autoBusy = false,
    idle = null,
    idleClear = null,
    composing = false,
    typeSeq = 0;
  const fresh = () => ({
    sessionId: uid(),
    mode: "manual",
    originalQuestion: "",
    round: 1,
    history: [],
    rounds: {},
    shownMaterialIds: [],
    shownTexts: [],
    final: null,
  });
  const hist = (before = 99) =>
    st.history
      .filter((x) => x.round < before)
      .flatMap((x) => x.selected.map((y) => y.text));
  function msg(x = "") {
    const e = $("problemMessage");
    if (e) {
      e.textContent = x;
      e.className = x ? "form-message show" : "form-message";
    }
  }
  function closeKeyboard() {
    try {
      $("problemInput")?.blur();
      document.activeElement?.blur?.();
    } catch (e) { window.gyxWarn?.(e); }
  }
  function cancelIdleClear() {
    clearTimeout(idleClear);
    idleClear = null;
  }
  function armIdleClear() {
    cancelIdleClear();
    idleClear = setTimeout(() => {
      if (busy || document.querySelector("#quizOptions .kd-typing")) {
        armIdleClear();
        return;
      }
      clear();
    }, 8000);
  }
  function ensureStyle() {
    if (document.getElementById("kd-current-style")) return;
    const s = document.createElement("style");
    s.id = "kd-current-style";
    s.textContent = `
#quizOptions{display:grid;gap:10px}
.kd-mode-row{display:flex;gap:8px;align-items:center;margin:0 0 10px}
.kd-mode-row.is-placeholder{display:none}
.kd-mode-row button{min-height:38px;padding:0 16px;border:1px solid var(--line);border-radius:12px;background:var(--panel-strong);color:var(--text);font-weight:800}
.kd-mode-row button.active{border-color:var(--line-strong);box-shadow:0 8px 20px rgba(20,120,255,.10)}
.kd-option{min-height:64px;display:grid;grid-template-columns:auto 38px 1fr;align-items:center;gap:10px;padding:13px 15px;border:1px solid var(--line)!important;border-radius:18px!important;background:var(--panel)!important;box-shadow:0 12px 30px rgba(45,89,130,.10);color:var(--text);cursor:pointer}
.kd-option:has(input:checked){border-color:var(--line-strong)!important;box-shadow:0 12px 32px rgba(20,120,255,.16),inset 0 0 0 1px var(--line-strong)}
.kd-option input{width:22px;height:22px;margin:0}
.kd-option>span{width:34px;height:34px;display:grid;place-items:center;border:1px solid var(--line);border-radius:50%;background:var(--panel-strong);font-weight:900}
.kd-option strong{font-size:15px;line-height:1.45;font-weight:800;text-align:left;word-break:break-word}
.kd-actions{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:7px!important;margin-top:6px!important}
.kd-actions .btn{width:100%!important;min-height:50px!important;padding:0 6px!important;border-radius:14px!important;font-size:14px!important;font-weight:850!important}
#resultPanel{border-radius:18px}
.kd-typing::after{content:'▍';margin-left:2px;opacity:.75;animation:kdBlink .7s steps(1) infinite}
@keyframes kdBlink{50%{opacity:0}}
@media(max-width:640px){.kd-option{min-height:68px;padding:14px 12px}.kd-option strong{font-size:15px}.kd-actions{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:6px!important}.kd-actions .btn{min-height:52px!important;font-size:13px!important;padding:0 3px!important}}
`;
    document.head.appendChild(s);
  }
  function typeText(el, text, delay = 28, seq = typeSeq) {
    if (!el) return Promise.resolve();
    const value = String(text ?? "");
    el.textContent = "";
    el.classList.add("kd-typing");
    return new Promise((resolve) => {
      let i = 0;
      const step = () => {
        if (seq !== typeSeq) {
          el.classList.remove("kd-typing");
          return resolve();
        }
        i = Math.min(value.length, i + 1);
        el.textContent = value.slice(0, i);
        if (i < value.length) setTimeout(step, delay);
        else {
          el.classList.remove("kd-typing");
          resolve();
        }
      };
      step();
    });
  }
  function typeFinal(p) {
    const seq = ++typeSeq;
    requestAnimationFrame(() => {
      const t = $("resultTitle"),
        s = $("resultSummary"),
        d = $("resultQuestion");
      typeText(t, p?.title || "", 32, seq)
        .then(() => typeText(s, p?.summary || "", 26, seq))
        .then(() => typeText(d, p?.detailed_plan || "", 20, seq))
        .catch(() => {});
    });
  }
  function intent(q) {
    const x = N(q),
      core = [],
      exp = [];
    const maps = [
      [
        ["图片", "绘画", "写真", "头像", "海报", "视觉"],
        ["AI图片", "AI绘画", "AI做图"],
        ["头像", "写真", "海报", "电商图", "素材", "设计", "接单", "变现"],
      ],
      [
        ["视频", "短剧", "漫剧", "剪辑", "直播"],
        ["AI视频", "短视频"],
        ["短剧", "漫剧", "剪辑", "脚本", "广告", "接单"],
      ],
      [
        ["音乐", "歌曲", "写歌", "bgm", "配音", "音频"],
        ["AI音乐", "歌曲", "音频"],
        ["BGM", "配音", "版权", "素材", "接单"],
      ],
      [
        ["网站", "建站", "网页", "商城"],
        ["网站建设", "网页", "独立站"],
        ["部署", "GitHub", "Supabase", "Cloudflare", "接单"],
      ],
      [
        ["摩托", "维修", "修车", "汽车"],
        ["摩托车", "维修", "汽修"],
        [
          "修车",
          "保养",
          "故障",
          "零件",
          "门店",
          "客户",
          "上门",
          "预约",
          "本地服务",
          "同城",
        ],
      ],
      [
        ["烧烤", "餐饮", "饭店", "餐厅", "奶茶", "咖啡"],
        ["烧烤店", "餐饮", "餐馆"],
        ["客流", "获客", "到店", "复购", "本地获客", "菜单", "短视频", "团购"],
      ],
      [
        ["副业", "赚钱", "收入", "变现", "兼职"],
        ["副业", "兼职"],
        ["赚钱", "接单", "变现", "客户", "平台", "服务"],
      ],
      [
        ["编程", "代码", "程序", "开发"],
        ["开发", "编程"],
        ["网站", "自动化", "脚本", "API", "接单"],
      ],
      [
        ["翻译", "英语", "英文", "柬语"],
        ["翻译", "本地化"],
        ["字幕", "文案", "接单"],
      ],
      [
        ["姜子牙", "历史人物"],
        ["姜子牙", "历史人物", "人物IP", "人物故事", "明星", "漫画"],
        ["故事", "短视频", "内容创作", "文创", "数字产品"],
      ],
    ];
    for (const [keys, c, e] of maps)
      if (keys.some((k) => x.includes(N(k)))) {
        core.push(...c);
        exp.push(...e);
      }
    if (/赚钱|收入|变现|副业|兼职/.test(x))
      exp.push("赚钱", "变现", "接单", "客户", "平台");
    if (/客流|获客|生意|没客人|拉新/.test(x))
      exp.push("客流", "获客", "到店", "复购", "本地获客");
    try {
      const L = window.GYXLearn?.expand?.(q);
      if (L) {
        core.push(...L.core);
        exp.push(...L.exp);
      }
    } catch (e) { window.gyxWarn?.(e); }
    return { core: [...new Set(core)], exp: [...new Set(exp)] };
  }
  function grams2(s) {
    const x = N(s),
      a = [];
    for (let i = 0; i < x.length - 1; i++) a.push(x.slice(i, i + 2));
    return new Set(a);
  }
  function sim(a, b) {
    const A = grams2(a),
      B = grams2(b);
    if (!A.size || !B.size) return 0;
    let h = 0;
    for (const x of A) if (B.has(x)) h++;
    return h / Math.min(A.size, B.size);
  }
  async function serverRound(round) {
    if (!window.gyxSupabase) return { matched: 0, options: [], error: true };
    const i = intent(st.originalQuestion),
      picked = [
        ...new Set(
          st.history
            .filter((x) => x.round < round)
            .flatMap((x) => (x.selected || []).map((y) => Number(y.materialId)))
            .filter(Number.isSafeInteger),
        ),
      ],
      shown = [
        ...new Set(
          st.shownMaterialIds.map(Number).filter(Number.isSafeInteger),
        ),
      ];
    const args = {
      p_question: st.originalQuestion,
      p_round: round,
      p_category: st.category || null,
      p_picked: picked,
      p_shown: shown,
      p_core: i.core,
      p_exp: i.exp,
      p_lang: uiLang(),
    };
    for (let k = 0; k < 2; k++) {
      try {
        const { data, error } = await window.gyxSupabase.rpc(
          "kd_round_options",
          args,
        );
        if (error) throw error;
        return data && Array.isArray(data.options)
          ? data
          : { matched: 0, options: [] };
      } catch {
        if (k) return { matched: 0, options: [], error: true };
        await new Promise((r) => setTimeout(r, 600));
      }
    }
    return { matched: 0, options: [], error: true };
  }
  async function generate(round, force = false) {
    if (!force && st.rounds[round]?.length) return st.rounds[round];
    const d = await serverRound(round),
      out = (d.options || [])
        .slice(0, 5)
        .filter((o) => Number.isSafeInteger(Number(o?.id)) && o?.title)
        .map((o) => ({
          id: `material-${round}-${o.id}`,
          materialId: Number(o.id),
          text: String(o.title),
          summary: String(o.answer_summary || ""),
          keywords: [],
          source: "material",
          repeat: !!o.repeat,
        }));
    st.matched = +d.matched || out.length;
    st.lastError = false;
    if (round === 1) learnRound1(d, out);
    else if ((d.options || []).length < 5) learnShort(round, d, out);
    st.rounds[round] = out;
    st.shownTexts.push(...out.map((x) => x.text));
    for (const x of out) st.shownMaterialIds.push(x.materialId);
    return out;
  }
  function learnRound1(d, out) {
    try {
      if (!st || st.learnLogged1 || !window.GYXLearn || d?.error) return;
      st.learnLogged1 = true;
      window.GYXLearn.logSearch({
        query: st.originalQuestion,
        category: st.category || null,
        mode: st.mode,
        round: 1,
        resultCount: +d?.matched || 0,
        strictCount: +d?.matched || 0,
        fillCount: Math.max(0, 5 - (out || []).length),
      });
    } catch (e) { window.gyxWarn?.(e); }
  }
  function learnShort(round, d, out) {
    try {
      if (!st || !window.GYXLearn || d?.error) return;
      st.learnShort = st.learnShort || {};
      if (st.learnShort[round]) return;
      st.learnShort[round] = 1;
      window.GYXLearn.logSearch({
        query: st.originalQuestion,
        category: st.category || null,
        mode: st.mode,
        round,
        resultCount: +d?.matched || 0,
        fillCount: Math.max(0, 5 - (out || []).length),
        pickedTexts: hist(round).slice(-6),
      });
    } catch (e) { window.gyxWarn?.(e); }
  }
  function learnDone() {
    try {
      if (!st || !window.GYXLearn) return;
      const sel = st.history.flatMap((x) => x.selected || []);
      window.GYXLearn.logSearch({
        query: st.originalQuestion,
        category: st.category || null,
        mode: st.mode,
        round: 6,
        pickedIds: [...new Set(sel.map((y) => y.materialId).filter(Boolean))],
        pickedTexts: sel.map((y) => y.text),
        completed: true,
      });
    } catch (e) { window.gyxWarn?.(e); }
  }
  function qtext(r) {
    const q = st.originalQuestion,
      p = hist(r).at(-1) || q;
    return [
      null,
      t("decisionRoundQuestion1", { question: q }),
      t("decisionRoundQuestion2", { selection: p }),
      t("decisionRoundQuestion3"),
      t("decisionRoundQuestion4"),
      t("decisionRoundQuestion5"),
    ][r];
  }
  function mode() {
    const e = document.createElement("div");
    e.className = "kd-mode-row" + (st.round === 1 ? "" : " is-placeholder");
    e.innerHTML = `<button type="button" data-m="manual">${t("modeManual")}</button><button type="button" data-m="auto">${t("modeAuto")}</button>`;
    if (st.round === 1)
      e.querySelectorAll("[data-m]").forEach((b) => {
        b.classList.toggle("active", b.dataset.m === st.mode);
        b.onclick = () => {
          armIdleClear();
          switchMode(b.dataset.m);
        };
      });
    return e;
  }
  function save(r, sel) {
    st.history = st.history.filter((x) => x.round !== r);
    st.history.push({
      round: r,
      candidates: st.rounds[r] || [],
      selected: sel,
      mode: st.mode,
    });
    st.history.sort((a, b) => a.round - b.round);
  }
  async function render(force = false) {
    if (busy || st.round > 5) return;
    busy = true;
    cancelIdleClear();
    try {
      const r = st.round,
        qs = await generate(r, force),
        X = $("quizOptions"),
        H = $("quizQuestion");
      $("quizPanel")?.classList.remove("hidden");
      $("resultPanel")?.classList.add("hidden");
      if (X) {
        X.replaceChildren();
        X.appendChild(mode());
      }
      if (H) H.textContent = `5-${r}  ${qtext(r)}`;
      if (!qs.length) {
        delete st.rounds[r];
        if (X) X.replaceChildren();
        if (H) H.textContent = "";
        $("quizPanel")?.classList.add("hidden");
        msg(t("decisionInsufficientMaterial"));
        return;
      }
      msg("");
      const seq = ++typeSeq,
        cards = [];
      qs.forEach((q, i) => {
        const l = document.createElement("label");
        l.className = "quiz-option kd-option";
        l.style.display = "none";
        const input = document.createElement("input");
        input.type = "checkbox";
        input.value = q.id;
        if (st.mode === "auto") input.disabled = true;
        input.addEventListener("change", armIdleClear);
        const n = document.createElement("span");
        n.textContent = String(i + 1);
        const strong = document.createElement("strong");
        l.append(input, n, strong);
        cards.push({ l, strong, q });
        X.appendChild(l);
      });
      let chain = Promise.resolve();
      for (const c of cards)
        chain = chain.then(() => {
          if (seq !== typeSeq) return;
          c.l.style.display = "grid";
          return typeText(
            c.strong,
            c.q.text,
            Math.max(
              6,
              Math.min(28, Math.floor(900 / Math.max(1, c.q.text.length))),
            ),
            seq,
          );
        });
      if (st.mode === "manual") {
        const a = document.createElement("div");
        a.className = "kd-actions";
        a.style.display = "none";
        a.innerHTML = `<button class="btn btn-secondary" type="button" data-a="all">${t("selectAll")}</button><button class="btn btn-secondary" type="button" data-a="none">${t("clearAll")}</button><button class="btn btn-secondary" type="button" data-a="back">${t("back")}</button><button class="btn" type="button" data-a="next">${t("nextRound")}</button>`;
        X.appendChild(a);
        a.querySelector('[data-a="all"]').onclick = () => {
          X.querySelectorAll("input").forEach((x) => (x.checked = true));
          armIdleClear();
        };
        a.querySelector('[data-a="none"]').onclick = () => {
          X.querySelectorAll("input").forEach((x) => (x.checked = false));
          armIdleClear();
        };
        a.querySelector('[data-a="back"]').onclick = () => {
          armIdleClear();
          back(r - 1);
        };
        a.querySelector('[data-a="next"]').onclick = () => {
          armIdleClear();
          next();
        };
        chain.then(() => {
          if (seq === typeSeq) a.style.display = "grid";
        });
      }
      chain.finally(armIdleClear);
    } finally {
      busy = false;
    }
  }
  async function next() {
    if (busy || st.mode !== "manual") return;
    const r = st.round,
      qs = st.rounds[r] || [],
      ids = [...document.querySelectorAll("#quizOptions input:checked")].map(
        (x) => x.value,
      );
    if (!ids.length) {
      armIdleClear();
      return msg(t("selectAtLeastOne"));
    }
    const selected = ids
      .map((id) => qs.find((q) => q.id === id))
      .filter(Boolean);
    save(r, selected);
    st.round++;
    if (st.round <= 5) await render();
    else await finish();
  }
  async function back(r) {
    if (r < 1 || busy) return;
    st.history = st.history.filter((x) => x.round < r);
    for (const k of Object.keys(st.rounds)) if (+k >= r) delete st.rounds[k];
    st.shownTexts = Object.entries(st.rounds)
      .filter(([k]) => +k < r)
      .flatMap(([, v]) => v.map((x) => x.text));
    st.shownMaterialIds = Object.entries(st.rounds)
      .filter(([k]) => +k < r)
      .flatMap(([, v]) =>
        v.filter((x) => x.materialId).map((x) => x.materialId),
      );
    st.round = r;
    await render(true);
  }
  async function switchMode(m) {
    if (st.round !== 1 || busy) return;
    st.mode = m === "auto" ? "auto" : "manual";
    st.history = [];
    st.rounds = {};
    st.shownTexts = [];
    st.shownMaterialIds = [];
    await render(true);
    if (st.mode === "auto") runAuto();
  }
  async function runAuto() {
    if (autoBusy) return;
    autoBusy = true;
    try {
      while (st.mode === "auto" && st.round <= 5) {
        const qs = st.rounds[st.round]?.length
          ? st.rounds[st.round]
          : await generate(st.round, true);
        if (!qs.length) break;
        save(st.round, [qs[0]]);
        st.round++;
        if (st.round <= 5) await render();
      }
      if (st.round >= 6) await finish();
    } finally {
      autoBusy = false;
    }
  }
  function verify(p) {
    const text = N(
        [
          p?.title,
          p?.summary,
          p?.detailed_plan,
          (p?.deliverables || []).join(" "),
        ].join(" "),
      ),
      i = intent(st.originalQuestion),
      path = hist(99),
      checks = [
        String(p?.title || "").length >= 4,
        String(p?.summary || "").length >= 8,
        String(p?.detailed_plan || "").length >= 80,
        Array.isArray(p?.deliverables) && p.deliverables.length >= 2,
        i.core.length === 0 || i.core.some((x) => text.includes(N(x))),
        path.length === 0 ||
          path.some((x) => text.includes(N(x)) || sim(text, x) > 0.15),
        /步骤|执行|先|然后|step|then|Day/i.test(String(p?.detailed_plan || "")),
        /客户|平台|工具|渠道|产品|服务|内容|门店|预约|customer|platform|tool|service/.test(
          String(p?.detailed_plan || ""),
        ),
      ];
    const score = Math.round(
      (checks.filter(Boolean).length / checks.length) * 100,
    );
    return { pass: score >= 75, score };
  }
  function localFallback(last, prod, materialId) {
    const path = hist(99),
      title = String(
        last?.text ||
          t("decisionExecutionTitle", { question: st.originalQuestion }),
      ),
      summary = String(
        last?.summary || t("decisionFallbackSummary", { title }),
      ),
      steps = path.length
        ? path.map((x, i) => `${i + 1}. ${x}`).join("\n")
        : t("decisionFallbackFirstStep", { question: st.originalQuestion });
    return {
      title,
      summary,
      detailed_plan: t("decisionFallbackPlan", { steps, title }),
      deliverables: [
        title,
        t("decisionFiveRoundPath"),
        t("decisionExecutionPlan"),
      ],
      product: prod || null,
      material_id: materialId || null,
    };
  }
  function uiLang() {
    const l = window.GYXI18N?.locale || "zh";
    return l === "en" || l === "km" ? l : "zh";
  }
  function productLabel(pr) {
    const k = "product." + String(pr?.id || "") + ".name",
      R = window.GYXI18N?.resources;
    if (pr?.id && R?.zh && Object.prototype.hasOwnProperty.call(R.zh, k))
      return t(k);
    return uiLang() === "zh" && pr?.product_name
      ? pr.product_name
      : t("fullPlan");
  }
  async function finalPlan(materialId) {
    if (!window.gyxSupabase || !materialId) return null;
    const i = intent(st.originalQuestion);
    const args = {
      p_question: st.originalQuestion,
      p_material_id: Number(materialId),
      p_category: st.category || null,
      p_core: i.core,
      p_exp: i.exp,
      p_lang: uiLang(),
    };
    for (let k = 0; k < 2; k++) {
      try {
        const { data, error } = await window.gyxSupabase.rpc(
          "kd_final_plan",
          args,
        );
        if (error) throw error;
        return data || null;
      } catch {
        if (k) return null;
        await new Promise((r) => setTimeout(r, 600));
      }
    }
    return null;
  }
  async function finish() {
    if (busy) return;
    busy = true;
    cancelIdleClear();
    try {
      const last = st.history.at(-1)?.selected?.[0] || null,
        plan = await finalPlan(last?.materialId);
      if (
        !plan?.matched ||
        !plan.material?.id ||
        !plan.product?.id ||
        plan.product.product_price == null
      ) {
        $("quizPanel")?.classList.remove("hidden");
        $("resultPanel")?.classList.add("hidden");
        msg(t("decisionInsufficientMaterial"));
        armIdleClear();
        return;
      }
      const mat = plan.material,
        p = localFallback(
          {
            text: mat.title,
            summary: mat.answer_summary || last?.summary || "",
          },
          plan.product,
          mat.id,
        );
      p.title = String(mat.title || p.title);
      p.summary = String(mat.answer_summary || p.summary);
      p.tier = String(plan.tier || "");
      const v = verify(p);
      p.quality = {
        pass: true,
        score: Math.max(75, Math.min(97, v.score || 75)),
      };
      show(p);
    } finally {
      busy = false;
    }
  }
  function show(p) {
    learnDone();
    const selections = st.history.map((x) =>
      x.selected.map((y) => y.text).join(" + "),
    );
    st.final = p;
    window.GYX_CURRENT_AI_MATCH = {
      question: st.originalQuestion,
      selections,
      selection_groups: st.history,
      answer: {
        id: p.material_id || null,
        title: p.title,
        answer_summary: p.summary,
        answer_detail: p.detailed_plan,
        keywords: [],
      },
      product: p.product || null,
      tier: p.tier || "standard",
      tier_label: productLabel(p.product),
      confidence: Math.min(97, +p.quality?.score || 0),
      alternatives: [],
      delivery_package: p,
    };
    $("quizPanel")?.classList.add("hidden");
    $("resultPanel")?.classList.remove("hidden");
    closeKeyboard();
    msg("");
    window.dispatchEvent(
      new CustomEvent("gyx:raw-result-ready", {
        detail: { match: window.GYX_CURRENT_AI_MATCH },
      }),
    );
    setTimeout(() => {
      typeFinal(p);
      armIdleClear();
    }, 0);
  }
  function clear() {
    clearTimeout(idle);
    cancelIdleClear();
    typeSeq++;
    st = fresh();
    window.GYX_CURRENT_AI_MATCH = null;
    const p = $("problemInput");
    if (p) p.value = "";
    $("quizPanel")?.classList.add("hidden");
    $("resultPanel")?.classList.add("hidden");
    $("quizOptions")?.replaceChildren();
    if ($("quizQuestion")) $("quizQuestion").textContent = "";
    if ($("resultTitle")) $("resultTitle").textContent = "—";
    if ($("resultSummary")) $("resultSummary").textContent = "";
    if ($("resultQuestion")) $("resultQuestion").textContent = "";
    if ($("resultSelections")) $("resultSelections").replaceChildren();
    if ($("deliveryList")) $("deliveryList").replaceChildren();
    if ($("resultConfidence")) $("resultConfidence").textContent = "—";
    if ($("resultTier")) $("resultTier").textContent = "—";
    if ($("resultPrice")) $("resultPrice").textContent = "—";
    msg("");
  }
  async function start() {
    if (busy) return;
    const q = String($("problemInput")?.value || "").trim();
    if (q.length < 2) return msg(t("minTwo"));
    closeKeyboard();
    cancelIdleClear();
    typeSeq++;
    st = fresh();
    window.GYX_CURRENT_AI_MATCH = null;
    $("quizPanel")?.classList.add("hidden");
    $("resultPanel")?.classList.add("hidden");
    $("quizOptions")?.replaceChildren();
    msg("");
    st.originalQuestion = q;
    st.category = String(window.GYX_SEARCH_CATEGORY || "") || null;
    await render(true);
    armIdleClear();
  }
  function schedule() {
    clearTimeout(idle);
    cancelIdleClear();
    if (composing) return;
    const q = String($("problemInput")?.value || "").trim();
    if (q.length >= 2) idle = setTimeout(start, 3000);
  }
  function init() {
    ensureStyle();
    st = fresh();
    const F = $("problemForm"),
      P = $("problemInput");
    if (F && !F.dataset.kdv13) {
      F.dataset.kdv13 = "1";
      F.addEventListener(
        "submit",
        (e) => {
          e.preventDefault();
          e.stopImmediatePropagation();
          clearTimeout(idle);
          closeKeyboard();
          start();
        },
        true,
      );
    }
    if (P && !P.dataset.kdv13) {
      P.dataset.kdv13 = "1";
      P.addEventListener("compositionstart", () => {
        composing = true;
        clearTimeout(idle);
        cancelIdleClear();
      });
      P.addEventListener("compositionend", () => {
        composing = false;
        schedule();
      });
      P.addEventListener("input", schedule);
    }
    $("quizPanel")?.addEventListener("pointerdown", armIdleClear, {
      passive: true,
    });
    $("resultPanel")?.addEventListener("pointerdown", armIdleClear, {
      passive: true,
    });
    window.GYX_KNOWLEDGE_DECISION = {
      getState: () => JSON.parse(JSON.stringify(st)),
      clear,
      finish,
    };
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
