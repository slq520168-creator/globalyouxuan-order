(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const I = window.GYXI18N;

  const txt = (key, vars) => I.t(key, vars),
    source = (key, vars) => I.source(key, vars);
  const gate = [
    {
      q: "sparePlanCopy001",
      opts: [
        "sparePlanCopy002",
        "sparePlanCopy003",
        "sparePlanCopy004",
        "sparePlanCopy005",
        "sparePlanCopy006",
      ],
      reject: "sparePlanCopy006",
    },
    {
      q: "sparePlanCopy007",
      opts: [
        "sparePlanCopy008",
        "sparePlanCopy009",
        "sparePlanCopy010",
        "sparePlanCopy011",
        "sparePlanCopy012",
      ],
      reject: "sparePlanCopy012",
    },
    {
      q: "sparePlanCopy013",
      opts: [
        "sparePlanCopy014",
        "sparePlanCopy015",
        "sparePlanCopy016",
        "sparePlanCopy017",
      ],
      reject: "sparePlanCopy017",
    },
    {
      q: "sparePlanCopy018",
      opts: [
        "sparePlanCopy019",
        "sparePlanCopy020",
        "sparePlanCopy021",
        "sparePlanCopy022",
      ],
      reject: "sparePlanCopy022",
    },
    {
      q: "sparePlanCopy023",
      opts: [
        "sparePlanCopy024",
        "sparePlanCopy025",
        "sparePlanCopy026",
        "sparePlanCopy027",
      ],
      reject: "sparePlanCopy027",
    },
  ];
  const steps = [
    {
      title: "sparePlanCopy028",
      fields: [
        {
          k: "age",
          label: "sparePlanCopy029",
          opts: ["18–25", "26–35", "36–45", "46–60", "sparePlanCopy030"],
        },
        {
          k: "region",
          label: "sparePlanCopy031",
          opts: [
            "sparePlanCopy032",
            "sparePlanCopy033",
            "sparePlanCopy034",
            "sparePlanCopy035",
            "sparePlanCopy036",
            "sparePlanCopy037",
            "sparePlanCopy038",
            "sparePlanCopy039",
            "sparePlanCopy040",
          ],
        },
        {
          k: "life_state",
          label: "sparePlanCopy041",
          opts: [
            "sparePlanCopy042",
            "sparePlanCopy043",
            "sparePlanCopy044",
            "sparePlanCopy045",
            "sparePlanCopy046",
            "sparePlanCopy047",
            "sparePlanCopy048",
          ],
        },
      ],
    },
    {
      title: "sparePlanCopy049",
      fields: [
        {
          k: "daily_time",
          label: "sparePlanCopy050",
          opts: [
            "sparePlanCopy051",
            "sparePlanCopy052",
            "sparePlanCopy053",
            "sparePlanCopy054",
            "sparePlanCopy055",
          ],
        },
        {
          k: "free_time",
          label: "sparePlanCopy056",
          opts: [
            "sparePlanCopy057",
            "sparePlanCopy058",
            "sparePlanCopy059",
            "sparePlanCopy060",
            "sparePlanCopy061",
            "sparePlanCopy062",
          ],
        },
        {
          k: "weekly_days",
          label: "sparePlanCopy063",
          opts: [
            "sparePlanCopy064",
            "sparePlanCopy065",
            "sparePlanCopy066",
            "sparePlanCopy067",
            "sparePlanCopy068",
          ],
        },
      ],
    },
    {
      title: "sparePlanCopy069",
      fields: [
        {
          k: "device",
          label: "sparePlanCopy070",
          opts: [
            "sparePlanCopy071",
            "sparePlanCopy072",
            "sparePlanCopy073",
            "sparePlanCopy074",
            "sparePlanCopy075",
          ],
        },
        {
          k: "phone_level",
          label: "sparePlanCopy076",
          opts: [
            "sparePlanCopy077",
            "sparePlanCopy078",
            "sparePlanCopy079",
            "sparePlanCopy080",
            "sparePlanCopy081",
          ],
        },
        {
          k: "video_app",
          label: "sparePlanCopy082",
          opts: [
            "sparePlanCopy083",
            "TikTok",
            "sparePlanCopy084",
            "sparePlanCopy085",
            "YouTube",
            "Facebook / Reels",
            "Instagram / Reels",
            "sparePlanCopy086",
            "sparePlanCopy087",
            "sparePlanCopy048",
          ],
        },
      ],
    },
    {
      title: "sparePlanCopy088",
      fields: [
        {
          k: "economic_status",
          label: "sparePlanCopy089",
          opts: [
            "sparePlanCopy090",
            "sparePlanCopy091",
            "sparePlanCopy092",
            "sparePlanCopy093",
            "sparePlanCopy094",
            "sparePlanCopy095",
          ],
        },
        {
          k: "income_urgency",
          label: "sparePlanCopy096",
          opts: [
            "sparePlanCopy097",
            "sparePlanCopy098",
            "sparePlanCopy099",
            "sparePlanCopy100",
            "sparePlanCopy101",
          ],
        },
        {
          k: "cost_limit",
          label: "sparePlanCopy102",
          opts: [
            "sparePlanCopy103",
            "sparePlanCopy104",
            "sparePlanCopy105",
            "sparePlanCopy106",
            "sparePlanCopy107",
          ],
        },
      ],
    },
    {
      title: "sparePlanCopy108",
      fields: [
        {
          k: "start_direction",
          label: "sparePlanCopy109",
          opts: [
            "sparePlanCopy110",
            "sparePlanCopy111",
            "sparePlanCopy112",
            "sparePlanCopy113",
            "sparePlanCopy114",
            "sparePlanCopy115",
            "sparePlanCopy116",
          ],
        },
        {
          k: "interest",
          label: "sparePlanCopy117",
          opts: [
            "sparePlanCopy118",
            "sparePlanCopy119",
            "sparePlanCopy120",
            "sparePlanCopy121",
            "sparePlanCopy122",
            "sparePlanCopy123",
            "sparePlanCopy124",
          ],
        },
        {
          k: "income_goal",
          label: "sparePlanCopy125",
          opts: [
            "sparePlanCopy126",
            "sparePlanCopy127",
            "sparePlanCopy128",
            "sparePlanCopy129",
            "sparePlanCopy130",
            "sparePlanCopy131",
            "sparePlanCopy132",
            "sparePlanCopy133",
          ],
        },
      ],
    },
    {
      title: "sparePlanCopy134",
      fields: [
        {
          k: "work_mode",
          label: "sparePlanCopy135",
          opts: [
            "sparePlanCopy136",
            "sparePlanCopy137",
            "sparePlanCopy138",
            "sparePlanCopy139",
            "sparePlanCopy140",
            "sparePlanCopy141",
          ],
        },
        {
          k: "customer_contact",
          label: "sparePlanCopy142",
          opts: [
            "sparePlanCopy143",
            "sparePlanCopy144",
            "sparePlanCopy145",
            "sparePlanCopy146",
            "sparePlanCopy147",
            "sparePlanCopy148",
          ],
        },
        {
          k: "local_mobility",
          label: "sparePlanCopy149",
          opts: [
            "sparePlanCopy150",
            "sparePlanCopy151",
            "sparePlanCopy152",
            "sparePlanCopy153",
            "sparePlanCopy154",
            "sparePlanCopy155",
          ],
        },
      ],
    },
  ];
  const deepFields = [
    {
      k: "gender",
      label: "sparePlanCopy156",
      opts: ["sparePlanCopy157", "sparePlanCopy158", "sparePlanCopy095"],
    },
    {
      k: "occupation",
      label: "sparePlanCopy159",
      opts: [
        "sparePlanCopy160",
        "sparePlanCopy161",
        "sparePlanCopy162",
        "sparePlanCopy163",
        "sparePlanCopy164",
        "sparePlanCopy165",
        "sparePlanCopy166",
        "sparePlanCopy167",
        "sparePlanCopy045",
        "sparePlanCopy048",
      ],
    },
    {
      k: "education",
      label: "sparePlanCopy168",
      opts: [
        "sparePlanCopy169",
        "sparePlanCopy170",
        "sparePlanCopy171",
        "sparePlanCopy172",
        "sparePlanCopy173",
        "sparePlanCopy095",
      ],
    },
    {
      k: "editing_app",
      label: "sparePlanCopy174",
      opts: [
        "sparePlanCopy175",
        "Canva",
        "VN",
        "Premiere / PR",
        "sparePlanCopy176",
        "sparePlanCopy177",
        "sparePlanCopy178",
      ],
    },
    {
      k: "ai_level",
      label: "sparePlanCopy179",
      opts: [
        "sparePlanCopy180",
        "sparePlanCopy181",
        "sparePlanCopy182",
        "sparePlanCopy183",
        "sparePlanCopy184",
        "sparePlanCopy185",
      ],
    },
    {
      k: "writing",
      label: "sparePlanCopy186",
      opts: [
        "sparePlanCopy187",
        "sparePlanCopy188",
        "sparePlanCopy189",
        "sparePlanCopy190",
        "sparePlanCopy191",
      ],
    },
    {
      k: "image",
      label: "sparePlanCopy192",
      opts: [
        "sparePlanCopy193",
        "sparePlanCopy194",
        "sparePlanCopy195",
        "sparePlanCopy196",
        "sparePlanCopy197",
      ],
    },
    {
      k: "video",
      label: "sparePlanCopy198",
      opts: [
        "sparePlanCopy193",
        "sparePlanCopy199",
        "sparePlanCopy200",
        "sparePlanCopy201",
        "sparePlanCopy197",
      ],
    },
    {
      k: "merchant_access",
      label: "sparePlanCopy202",
      opts: [
        "sparePlanCopy203",
        "sparePlanCopy204",
        "sparePlanCopy205",
        "sparePlanCopy206",
        "sparePlanCopy207",
        "sparePlanCopy208",
      ],
    },
    {
      k: "community_access",
      label: "sparePlanCopy209",
      opts: [
        "sparePlanCopy087",
        "sparePlanCopy210",
        "sparePlanCopy211",
        "sparePlanCopy212",
        "sparePlanCopy213",
        "sparePlanCopy214",
      ],
    },
    {
      k: "show_face",
      label: "sparePlanCopy215",
      opts: [
        "sparePlanCopy216",
        "sparePlanCopy217",
        "sparePlanCopy218",
        "sparePlanCopy219",
        "sparePlanCopy220",
        "sparePlanCopy221",
      ],
    },
    {
      k: "sales_comfort",
      label: "sparePlanCopy222",
      opts: [
        "sparePlanCopy223",
        "sparePlanCopy224",
        "sparePlanCopy225",
        "sparePlanCopy226",
        "sparePlanCopy227",
        "sparePlanCopy190",
      ],
    },
    {
      k: "past_attempt",
      label: "sparePlanCopy228",
      opts: [
        "sparePlanCopy229",
        "sparePlanCopy230",
        "sparePlanCopy231",
        "sparePlanCopy232",
        "sparePlanCopy233",
        "sparePlanCopy234",
      ],
    },
    {
      k: "biggest_block",
      label: "sparePlanCopy235",
      opts: [
        "sparePlanCopy236",
        "sparePlanCopy237",
        "sparePlanCopy238",
        "sparePlanCopy239",
        "sparePlanCopy240",
        "sparePlanCopy241",
        "sparePlanCopy242",
        "sparePlanCopy243",
      ],
    },
    {
      k: "habit_style",
      label: "sparePlanCopy244",
      opts: [
        "sparePlanCopy245",
        "sparePlanCopy246",
        "sparePlanCopy247",
        "sparePlanCopy248",
        "sparePlanCopy249",
        "sparePlanCopy250",
      ],
    },
    {
      k: "result_speed",
      label: "sparePlanCopy251",
      opts: [
        "sparePlanCopy252",
        "sparePlanCopy253",
        "sparePlanCopy254",
        "sparePlanCopy255",
        "sparePlanCopy256",
      ],
    },
    {
      k: "first_goal",
      label: "sparePlanCopy257",
      opts: [
        "sparePlanCopy258",
        "sparePlanCopy259",
        "sparePlanCopy260",
        "sparePlanCopy261",
        "sparePlanCopy262",
        "sparePlanCopy263",
        "sparePlanCopy264",
      ],
    },
    {
      k: "commitment",
      label: "sparePlanCopy265",
      opts: [
        "sparePlanCopy266",
        "sparePlanCopy267",
        "sparePlanCopy268",
        "sparePlanCopy269",
        "sparePlanCopy270",
        "sparePlanCopy271",
      ],
    },
  ];
  const cases = [
    { who: "sparePlanCopy272", story: "sparePlanCopy273" },
    { who: "sparePlanCopy274", story: "sparePlanCopy275" },
    { who: "sparePlanCopy276", story: "sparePlanCopy277" },
  ];
  const offers = [
    {
      id: "spare-time-99-start",
      name: "product.spare-time-99-start.name",
      price: 29,
      desc: "product.spare-time-99-start.description",
    },
    {
      id: "spare-time-199-habit",
      name: "product.spare-time-199-habit.name",
      price: 49,
      desc: "product.spare-time-199-habit.description",
    },
    {
      id: "spare-time-299-skill",
      name: "product.spare-time-299-skill.name",
      price: 69,
      desc: "product.spare-time-299-skill.description",
    },
    {
      id: "spare-time-399-output",
      name: "product.spare-time-399-output.name",
      price: 99,
      desc: "product.spare-time-399-output.description",
    },
    {
      id: "spare-time-499-7day",
      name: "product.spare-time-499-7day.name",
      price: 199,
      desc: "product.spare-time-499-7day.description",
    },
  ];
  let gi = 0,
    gateAnswers = [],
    si = 0,
    profile = {},
    selectedOfferId = "";
  function screen() {
    return $('[data-gyx-screen="home"]');
  }
  function host() {
    const s = screen();
    if (!s) return null;
    const m = $("main", s);
    let h = $(".gyx-home-plan-host", m);
    if (!h) {
      m.replaceChildren();
      h = document.createElement("div");
      h.className = "gyx-gate gyx-home-plan-host";
      m.appendChild(h);
    }
    return h;
  }
  function close() {
    screen()?.querySelector(".gyx-full-close")?.click();
  }
  function toast(t) {
    const e = $("#toast");
    if (!e) return alert(t);
    e.textContent = t;
    e.classList.add("show");
    clearTimeout(window.__gyxSpareToastTimer);
    window.__gyxSpareToastTimer = setTimeout(
      () => e.classList.remove("show"),
      1800,
    );
  }
  async function needUser() {
    const u = await window.gyxGetVerifiedUser?.();
    if (u) return u;
    if (typeof window.GYX_ENTRY_AUTH?.open === "function") {
      window.GYX_ENTRY_AUTH.open("register");
      return null;
    }
    location.href =
      typeof window.gyxAuthEntryUrl === "function"
        ? window.gyxAuthEntryUrl("shop.html")
        : "login.html?mode=register&next=shop.html";
    return null;
  }
  function selectedOffer() {
    return offers.find((o) => o.id === selectedOfferId) || null;
  }
  async function saveFavorite(btn) {
    const o = selectedOffer();
    if (!o) return toast(txt("sparePlanCopy278"));
    const db = window.gyxSupabase,
      u = await needUser();
    if (!db || !u) return;
    const selections = Object.entries(profile)
      .filter(([k]) => k !== "gate" && k !== "completed_at")
      .map(([k, v]) => `${k}: ${v}`);
    const payload = {
      answer_id: null,
      question: source("sparePlanName"),
      selections,
      tier: o.id,
      product_id: o.id,
      quoted_price: o.price,
      matched_title: source(o.name),
      matched_summary: source(o.desc),
      delivery_package: { source: "spare-time-plan", saved_profile: true },
      updated_at: new Date().toISOString(),
    };
    const old = btn.textContent;
    btn.disabled = true;
    btn.textContent = txt("sparePlanCopy279");
    try {
      const existing = await db
        .from("answer_favorites")
        .select("id")
        .eq("user_id", u.id)
        .eq("product_id", o.id)
        .maybeSingle();
      if (existing.error) throw existing.error;
      const write = existing.data?.id
        ? await db
            .from("answer_favorites")
            .update(payload)
            .eq("id", existing.data.id)
            .eq("user_id", u.id)
            .select("id")
            .single()
        : await db
            .from("answer_favorites")
            .insert({ ...payload, user_id: u.id })
            .select("id")
            .single();
      if (write.error || !write.data?.id)
        throw write.error || new Error("SAVE_FAILED");
      btn.textContent = txt("sparePlanCopy280");
      toast(txt("sparePlanCopy281"));
    } catch (err) {
      btn.disabled = false;
      btn.textContent = old;
      toast(txt("sparePlanCopy282"));
    }
  }
  function fail() {
    const h = host();
    if (!h) return;
    h.innerHTML = `<div class="gyx-gate-card"><h2 class="gyx-gate-title">${txt("sparePlanCopy283")}</h2><div class="gyx-gate-note">${txt("sparePlanCopy284")}</div><div class="gyx-profile-actions"><button class="gyx-gate-back">${txt("sparePlanCopy285")}</button><button class="gyx-gate-home">${txt("sparePlanCopy287")}</button></div></div>`;
    $(".gyx-gate-back", h).onclick = drawGate;
    $(".gyx-gate-home", h).onclick = close;
  }
  function renderGate() {
    gi = 0;
    gateAnswers = [];
    drawGate();
  }
  function drawGate() {
    const h = host(),
      x = gate[gi];
    if (!h || !x) return;
    const saved = gateAnswers[gi]?.answer || "";
    h.innerHTML = `<div class="gyx-gate-card"><h2 class="gyx-gate-title">${txt(x.q)}</h2><div class="gyx-gate-options">${x.opts.map((v) => `<button type="button" class="gyx-gate-option ${saved === source(v) ? "is-selected" : ""}" data-value="${source(v).replace(/"/g, "&quot;")}">${txt(v)}</button>`).join("")}</div><div class="gyx-profile-actions"><button class="gyx-gate-back">${txt("sparePlanCopy285")}</button><button class="gyx-gate-next" ${saved ? "" : "disabled"}>${txt("sparePlanCopy286")}</button></div></div>`;
    let selected = saved;
    h.querySelectorAll("[data-value]").forEach(
      (b) =>
        (b.onclick = () => {
          selected = b.dataset.value;
          h.querySelectorAll("[data-value]").forEach((z) =>
            z.classList.toggle("is-selected", z === b),
          );
          $(".gyx-gate-next", h).disabled = false;
        }),
    );
    $(".gyx-gate-back", h).onclick = () => {
      if (gi === 0) {
        close();
        return;
      }
      gi--;
      drawGate();
      screen().scrollTop = 0;
    };
    $(".gyx-gate-next", h).onclick = () => {
      if (!selected) return;
      gateAnswers[gi] = { question: source(x.q), answer: selected };
      if (x.reject && selected === source(x.reject)) return fail();
      gi++;
      if (gi < gate.length) {
        drawGate();
        screen().scrollTop = 0;
      } else pass();
    };
  }
  function pass() {
    const rec = {
      project: "spare-time-plan",
      passed: true,
      answers: gateAnswers,
      passed_at: new Date().toISOString(),
    };
    try {
      localStorage.setItem("gyx_spare_time_gate", JSON.stringify(rec));
    } catch (e) { window.gyxWarn?.(e); }
    si = 0;
    profile = { gate: rec };
    drawStep();
  }
  function field(f) {
    return `<div class="gyx-field" data-field="${f.k}"><label>${txt(f.label)}</label><div class="gyx-choice-grid three">${f.opts.map((v) => `<button type="button" class="gyx-choice ${profile[f.k] === source(v) ? "is-selected" : ""}" data-key="${f.k}" data-value="${source(v).replace(/"/g, "&quot;")}">${txt(v)}</button>`).join("")}</div></div>`;
  }
  function bindChoices(h) {
    h.querySelectorAll(".gyx-choice").forEach(
      (b) =>
        (b.onclick = () => {
          profile[b.dataset.key] = b.dataset.value;
          h.querySelectorAll(
            `.gyx-choice[data-key="${b.dataset.key}"]`,
          ).forEach((z) => z.classList.toggle("is-selected", z === b));
          b.closest(".gyx-field")?.classList.remove("is-missing");
        }),
    );
  }
  function drawStep() {
    const h = host(),
      s = steps[si];
    if (!h || !s) return;
    h.innerHTML = `<div class="gyx-profile"><div class="gyx-profile-card"><h2 class="gyx-profile-title">${txt(s.title)}</h2>${s.fields.map(field).join("")}<div class="gyx-profile-actions"><button class="gyx-profile-back">${txt("sparePlanCopy285")}</button><button class="gyx-profile-next">${txt("sparePlanCopy286")}</button></div></div></div>`;
    bindChoices(h);
    $(".gyx-profile-back", h).onclick = () => {
      if (si === 0) {
        gi = gate.length - 1;
        drawGate();
      } else {
        si--;
        drawStep();
      }
      screen().scrollTop = 0;
    };
    $(".gyx-profile-next", h).onclick = () => {
      const miss = s.fields.find((f) => !profile[f.k]);
      if (miss) {
        const el = h.querySelector(`[data-field="${miss.k}"]`);
        el?.classList.add("is-missing");
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      try {
        localStorage.setItem(
          "gyx_spare_time_profile_draft",
          JSON.stringify(profile),
        );
      } catch (e) { window.gyxWarn?.(e); }
      if (si < steps.length - 1) {
        si++;
        drawStep();
        screen().scrollTop = 0;
      } else renderDeep();
    };
  }
  function renderDeep() {
    const h = host();
    if (!h) return;
    h.innerHTML = `<div class="gyx-profile gyx-deep-profile"><div class="gyx-profile-card"><h2 class="gyx-profile-title">${txt("sparePlanCopy288")}</h2>${deepFields.map(field).join("")}<div class="gyx-profile-actions"><button class="gyx-deep-back">${txt("sparePlanCopy285")}</button><button class="gyx-deep-next">${txt("sparePlanCopy286")}</button></div></div></div>`;
    bindChoices(h);
    $(".gyx-deep-back", h).onclick = () => {
      si = steps.length - 1;
      drawStep();
      screen().scrollTop = 0;
    };
    $(".gyx-deep-next", h).onclick = () => {
      const miss = deepFields.find((f) => !profile[f.k]);
      if (miss) {
        const el = h.querySelector(`[data-field="${miss.k}"]`);
        el?.classList.add("is-missing");
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      profile.completed_at = new Date().toISOString();
      try {
        localStorage.setItem("gyx_spare_time_profile", JSON.stringify(profile));
      } catch (e) { window.gyxWarn?.(e); }
      renderCases();
    };
    screen().scrollTop = 0;
  }
  function renderCases() {
    const h = host();
    if (!h) return;
    h.innerHTML = `<div class="gyx-profile gyx-spare-cases"><div class="gyx-profile-card"><h2 class="gyx-profile-title">${txt("sparePlanCopy289")}</h2><div class="gyx-case-list">${cases.map((c) => `<article class="gyx-case"><b>${txt(c.who)}</b><p>${txt(c.story)}</p></article>`).join("")}</div><div class="gyx-profile-actions"><button type="button" class="gyx-case-back">${txt("sparePlanCopy285")}</button><button type="button" class="gyx-see-offers">${txt("sparePlanCopy286")}</button></div></div></div>`;
    $(".gyx-case-back", h).onclick = renderDeep;
    $(".gyx-see-offers", h).onclick = renderOffers;
    screen().scrollTop = 0;
  }
  function buildEmotion() {
    const shortTime = ["sparePlanCopy051", "sparePlanCopy052"]
      .map(source)
      .includes(profile.daily_time);
    const offline = ["sparePlanCopy138", "sparePlanCopy139", "sparePlanCopy140"]
      .map(source)
      .includes(profile.work_mode);
    const pressure = [
      "sparePlanCopy093",
      "sparePlanCopy094",
      "sparePlanCopy092",
    ]
      .map(source)
      .includes(profile.economic_status);
    const beginner =
      ["sparePlanCopy180", "sparePlanCopy181"]
        .map(source)
        .includes(profile.ai_level) &&
      ["sparePlanCopy193", "sparePlanCopy199"]
        .map(source)
        .includes(profile.video);
    const parts = [];
    parts.push(shortTime ? "sparePlanCopy295" : "sparePlanCopy296");
    parts.push(beginner ? "sparePlanCopy297" : "sparePlanCopy298");
    parts.push(offline ? "sparePlanCopy299" : "sparePlanCopy300");
    parts.push(pressure ? "sparePlanCopy301" : "sparePlanCopy302");
    return parts;
  }
  function renderOffers() {
    const h = host();
    if (!h) return;
    const e = buildEmotion();
    h.innerHTML = `<div class="gyx-profile gyx-spare-offers"><div class="gyx-profile-card"><section class="gyx-emotion"><h2>${txt("sparePlanCopy290")}</h2>${e.map((x) => `<p>${txt(x)}</p>`).join("")}</section><section class="gyx-price-area"><h2 class="gyx-profile-title">${txt("sparePlanCopy291")}</h2><div class="gyx-price-grid">${offers.map((o) => `<button type="button" class="gyx-price-card ${selectedOfferId === o.id ? "is-selected" : ""}" data-product="${o.id}"><span>${txt(o.name)}</span><strong>${o.price}</strong><small>USDT</small><em>${txt(o.desc)}</em></button>`).join("")}</div></section><div class="gyx-final-actions"><button type="button" class="gyx-offer-back">${txt("sparePlanCopy285")}</button><button type="button" class="gyx-save-favorite">${txt("sparePlanCopy292")}</button><button type="button" class="gyx-create-order">${txt("sparePlanCopy293")}</button><button type="button" class="gyx-gate-home">${txt("sparePlanCopy287")}</button></div></div></div>`;
    $(".gyx-offer-back", h).onclick = renderCases;
    $(".gyx-gate-home", h).onclick = close;
    h.querySelectorAll("[data-product]").forEach(
      (b) =>
        (b.onclick = () => {
          selectedOfferId = b.dataset.product;
          h.querySelectorAll("[data-product]").forEach((z) =>
            z.classList.toggle("is-selected", z === b),
          );
          const f = $(".gyx-save-favorite", h);
          if (f) {
            f.disabled = false;
            f.textContent = txt("sparePlanCopy292");
          }
        }),
    );
    $(".gyx-save-favorite", h).onclick = (e) => saveFavorite(e.currentTarget);
    $(".gyx-create-order", h).onclick = async () => {
      const o = selectedOffer();
      if (!o) return toast(txt("sparePlanCopy278"));
      const u = await needUser();
      if (!u) return;
      if (!window.GYX_ORDER?.create) return toast(txt("sparePlanCopy294"));
      await window.GYX_ORDER.create(o.id, {
        question: source("sparePlanName"),
        selections: Object.entries(profile)
          .filter(([k]) => k !== "gate")
          .map(([k, v]) => `${k}: ${v}`),
        tier: o.id,
      });
    };
    screen().scrollTop = 0;
  }
  const st = document.createElement("style");
  st.textContent = `.gyx-case-list{display:grid;gap:12px}.gyx-case{padding:16px;border:1px solid rgba(70,110,160,.14);border-radius:16px;background:#f8fafc;color:#182230}.gyx-case>b{display:block;font-size:16px;margin-bottom:8px}.gyx-case p{margin:7px 0;line-height:1.75;font-size:14px}.gyx-home-plan-host .gyx-profile-actions,.gyx-home-plan-host .gyx-final-actions{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important;width:100%!important}.gyx-home-plan-host .gyx-profile-actions>button,.gyx-home-plan-host .gyx-final-actions>button{width:100%!important;min-width:0!important;height:56px!important;min-height:56px!important;margin:0!important;padding:0 12px!important;border-radius:14px!important;box-sizing:border-box!important;font-size:16px!important;font-weight:850!important}.gyx-see-offers,.gyx-deep-next,.gyx-deep-back,.gyx-case-back,.gyx-offer-back{border:0}.gyx-see-offers,.gyx-create-order{background:#182230!important;color:#fff!important;border:0!important}.gyx-save-favorite{background:#edf5ff!important;color:#1478ff!important;border:0!important}.gyx-deep-profile .gyx-field{margin-bottom:18px}.gyx-field.is-missing{outline:2px solid #e55353;outline-offset:6px;border-radius:10px}.gyx-emotion{min-height:44vh;display:flex;flex-direction:column;justify-content:center;text-align:left;padding:18px 6px 28px}.gyx-emotion h2{font-size:24px;line-height:1.45;color:#182230;margin:14px 0}.gyx-emotion p{font-size:14px;line-height:1.85;color:#56657a;margin:7px 0}.gyx-price-area{border-top:1px solid rgba(70,110,160,.12);padding-top:20px}.gyx-price-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.gyx-price-card{border:1px solid rgba(70,110,160,.18);border-radius:15px;background:#fff;color:#182230;min-height:112px;padding:10px 7px;display:flex;flex-direction:column;align-items:center;justify-content:center}.gyx-price-card.is-selected{outline:3px solid #2f80ff;outline-offset:1px;box-shadow:0 0 0 4px rgba(47,128,255,.10)}.gyx-price-card span{font-size:12px;font-weight:850}.gyx-price-card strong{font-size:25px;line-height:1.1;margin-top:5px}.gyx-price-card small{font-size:10px;color:#69768a}.gyx-price-card em{font-style:normal;font-size:10px;line-height:1.35;color:#69768a;margin-top:5px}.gyx-price-card:nth-child(5){grid-column:1/-1;background:#182230;color:#fff}.gyx-spare-offers .gyx-final-actions>button{height:48px!important;min-height:48px!important;font-size:15px!important}.gyx-spare-offers .gyx-create-order{grid-column:1/-1;height:66px!important;min-height:66px!important;font-size:19px!important}.gyx-spare-offers .gyx-gate-home{grid-column:1/-1}@media(max-width:960px){.gyx-spare-offers .gyx-profile-card{padding-bottom:calc(116px + env(safe-area-inset-bottom,0px))}}html[data-theme="dark"] .gyx-case,html[data-theme="dark"] .gyx-price-card{background:#101f35;color:#f8fafc;border-color:#26364c}html[data-theme="dark"] .gyx-emotion h2{color:#f8fafc}html[data-theme="dark"] .gyx-emotion p{color:#c6d0df}`;
  document.head.appendChild(st);
  document.addEventListener(
    "click",
    (e) => {
      const b = e.target.closest?.('[data-gyx-full="home"]');
      if (!b) return;
      setTimeout(renderGate, 0);
    },
    true,
  );
  window.addEventListener("gyx:languagechange", () => {
    if (screen()?.classList.contains("is-open")) renderGate();
  });
})();
