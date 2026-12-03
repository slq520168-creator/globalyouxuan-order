(() => {
  "use strict";
  const isiOS =
    /iPad|iPhone|iPod/.test(navigator.userAgent || "") ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (!isiOS) return;
  const editable = (el) =>
    !!el && el.matches?.('input,textarea,select,[contenteditable="true"]');
  let timer = 0;
  function nav() {
    return document.querySelector(".mobile-bottom-nav");
  }
  function pin() {
    const n = nav();
    if (!n) return;
    Object.assign(n.style, {
      position: "fixed",
      left: "8px",
      right: "8px",
      top: "auto",
      bottom: "2px",
      width: "auto",
      margin: "0",
      transform: "none",
      zIndex: "2147483640",
    });
    n.style.removeProperty("visibility");
    n.style.removeProperty("pointer-events");
  }
  function off() {
    const n = nav();
    if (n) {
      n.style.visibility = "hidden";
      n.style.pointerEvents = "none";
    }
  }
  function on() {
    clearTimeout(timer);
    timer = setTimeout(pin, 120);
  }
  document.addEventListener(
    "focusin",
    (e) => editable(e.target) && off(),
    true,
  );
  document.addEventListener(
    "focusout",
    (e) => editable(e.target) && on(),
    true,
  );
  window.addEventListener("pageshow", on, { passive: true });
  window.addEventListener("orientationchange", on, { passive: true });
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", on, { once: true });
  else on();
})();
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s),
    I = window.GYXI18N;
  const txt = (key) => I.t(key);
  function add() {
    if ($(".gyx-extra-strips")) return;
    const grid = $(".fixed-module-section .module-grid");
    if (!grid) return;
    const wrap = document.createElement("div");
    wrap.className = "gyx-extra-strips";
    wrap.innerHTML = `<button type="button" class="gyx-extra-strip" data-gyx-full="growth"><strong>${window.GYXI18N.t("homeIosNavLockCopy001")}</strong><span>${window.GYXI18N.t("homeIosNavLockCopy002")}</span></button><button type="button" class="gyx-extra-strip" data-gyx-full="home"><strong>${window.GYXI18N.t("homeIosNavLockCopy003")}</strong><span>${window.GYXI18N.t("homeIosNavLockCopy004")}</span></button>`;
    grid.after(wrap);
    document.body.insertAdjacentHTML(
      "beforeend",
      '<section class="gyx-fullscreen" data-gyx-screen="growth"><button class="gyx-full-close" type="button">‹</button><main><div class="gyx-gate"></div></main></section><section class="gyx-fullscreen" data-gyx-screen="home"><button class="gyx-full-close" type="button">‹</button><main></main></section>',
    );
    const st = document.createElement("style");
    st.textContent =
      '.fixed-module-section .module-card strong{color:#182230!important}.gyx-extra-strips{display:grid;gap:10px;margin-top:10px}.gyx-extra-strip{min-height:104px;border:1px solid rgba(70,110,160,.12);border-radius:18px;background:#f8fbff;color:#182230;box-shadow:0 10px 26px rgba(44,75,120,.06);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px}.gyx-extra-strip strong{font-size:22px;font-weight:900}.gyx-extra-strip span{font-size:14px;font-weight:760}.gyx-fullscreen{position:fixed;inset:0;z-index:2147483645;background:#f7f9fc;display:none;overflow:auto}.gyx-fullscreen.is-open{display:block}.gyx-fullscreen main{min-height:100dvh;padding:68px 12px 28px;display:flex;justify-content:center;align-items:flex-start}.gyx-full-close{position:fixed;top:calc(env(safe-area-inset-top,0px) + 8px);left:10px;z-index:5;width:42px;height:42px;border:0;border-radius:50%;background:#fff;color:#182230;font-size:34px}.gyx-gate,.gyx-profile{width:100%;max-width:720px;margin:auto}.gyx-gate-card,.gyx-profile-card{background:#fff;border:1px solid rgba(70,110,160,.12);border-radius:24px;padding:22px 18px;box-shadow:0 14px 38px rgba(44,75,120,.08)}.gyx-gate-card{margin-top:10vh}.gyx-gate-progress,.gyx-profile-step{text-align:center;font-size:13px;font-weight:850;color:#68758a;margin-bottom:10px}.gyx-gate-title,.gyx-profile-title{color:#182230;font-size:23px;line-height:1.4;font-weight:900;text-align:center;margin:0 0 20px}.gyx-gate-options,.gyx-choice-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.gyx-gate-option,.gyx-choice{min-height:52px;border:1px solid rgba(70,110,160,.18);border-radius:14px;background:#f8fafc;color:#182230;font-size:14px;font-weight:850;padding:10px 8px}.gyx-gate-option.is-selected,.gyx-choice.is-selected{background:#182230;color:#fff}.gyx-gate-next,.gyx-profile-next,.gyx-profile-back,.gyx-profile-submit,.gyx-gate-home{width:100%;min-height:56px;border:0;border-radius:15px;font-size:16px;font-weight:900;margin-top:18px}.gyx-gate-next,.gyx-profile-next,.gyx-profile-submit{background:#182230;color:#fff}.gyx-gate-next:disabled{opacity:.35}.gyx-profile-back,.gyx-gate-home{background:#eef2f7;color:#182230}.gyx-gate-note,.gyx-profile-alert{font-size:14px;line-height:1.65;color:#56657a;text-align:center;margin-top:14px}.gyx-profile-alert{background:#f4f7fb;padding:13px;border-radius:14px;margin:0 0 16px;font-weight:850;color:#182230}.gyx-field{margin-top:17px}.gyx-field>label{display:block;color:#182230;font-size:15px;font-weight:900;margin-bottom:9px}.gyx-choice-grid.three{grid-template-columns:repeat(3,minmax(0,1fr))}.gyx-input,.gyx-textarea{box-sizing:border-box;width:100%;border:1px solid rgba(70,110,160,.18);border-radius:13px;background:#fff;color:#182230;font-size:16px;padding:12px 13px}.gyx-textarea{min-height:90px}.gyx-inline-inputs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.gyx-profile-actions{display:grid;grid-template-columns:1fr 1.4fr;gap:9px;position:sticky;bottom:8px;padding-top:10px;background:linear-gradient(180deg,rgba(255,255,255,0),#fff 30%)}.gyx-checks{display:grid;gap:9px}.gyx-check{display:flex;gap:9px;align-items:flex-start;background:#f8fafc;border-radius:12px;padding:10px;font-size:13px;font-weight:800}.gyx-check input{width:20px;height:20px;margin:0}.gyx-finish-note{margin-top:16px;padding:14px;border-radius:14px;background:#f4f7fb;color:#182230;font-size:14px;font-weight:800;line-height:1.7}.gyx-inline-extra{margin-top:12px;padding-top:12px;border-top:1px dashed rgba(70,110,160,.2)}html[data-theme="dark"] .gyx-fullscreen{background:#081326}html[data-theme="dark"] .gyx-gate-card,html[data-theme="dark"] .gyx-profile-card{background:#0d1b30}html[data-theme="dark"] .gyx-gate-title,html[data-theme="dark"] .gyx-profile-title,html[data-theme="dark"] .gyx-field>label,html[data-theme="dark"] .gyx-profile-alert,html[data-theme="dark"] .gyx-finish-note{color:#f8fafc}html[data-theme="dark"] .gyx-choice,html[data-theme="dark"] .gyx-gate-option,html[data-theme="dark"] .gyx-check,html[data-theme="dark"] .gyx-input,html[data-theme="dark"] .gyx-textarea,html[data-theme="dark"] .gyx-profile-alert,html[data-theme="dark"] .gyx-finish-note{background:#101f35;color:#f8fafc}html[data-theme="dark"] .gyx-profile-actions{background:linear-gradient(180deg,rgba(13,27,48,0),#0d1b30 30%)}';
    document.head.appendChild(st);
    wrap.onclick = (e) => {
      const b = e.target.closest("[data-gyx-full]");
      if (!b) return;
      const s = $('[data-gyx-screen="' + b.dataset.gyxFull + '"]');
      s.classList.add("is-open");
      document.documentElement.style.overflow = "hidden";
      if (b.dataset.gyxFull === "growth") renderGate();
    };
    document.querySelectorAll(".gyx-full-close").forEach(
      (b) =>
        (b.onclick = () => {
          b.closest(".gyx-fullscreen").classList.remove("is-open");
          document.documentElement.style.overflow = "";
        }),
    );
  }
  const gate = [
    {
      q: "homeIosNavLockCopy037",
      y: "homeIosNavLockCopy038",
      n: "homeIosNavLockCopy039",
    },
    { special: "ownership" },
    {
      q: "homeIosNavLockCopy040",
      y: "homeIosNavLockCopy041",
      n: "homeIosNavLockCopy042",
    },
    {
      q: "homeIosNavLockCopy043",
      y: "homeIosNavLockCopy044",
      n: "homeIosNavLockCopy045",
    },
    {
      q: "homeIosNavLockCopy046",
      y: "homeIosNavLockCopy047",
      n: "homeIosNavLockCopy048",
    },
  ];
  let gs = 0,
    ga = [];
  function fail(box) {
    box.innerHTML = `<div class="gyx-gate-card"><h2 class="gyx-gate-title">${window.GYXI18N.t("homeIosNavLockCopy005")}</h2><button class="gyx-gate-home">${window.GYXI18N.t("homeIosNavLockCopy006")}</button></div>`;
    $(".gyx-gate-home", box).onclick = () =>
      $(".gyx-full-close", box.closest(".gyx-fullscreen")).click();
  }
  function renderGate() {
    gs = 0;
    ga = [];
    drawGate();
  }
  function drawGate() {
    const box = $(".gyx-gate"),
      x = gate[gs];
    if (x.special === "ownership") {
      box.innerHTML = `<div class="gyx-gate-card"><div class="gyx-gate-progress">${window.GYXI18N.t("homeIosNavLockCopy007")} ${gs + 1} / ${gate.length}</div><h2 class="gyx-gate-title">${window.GYXI18N.t("homeIosNavLockCopy008")}</h2><div class="gyx-gate-options"><button class="gyx-gate-option" data-own="${I.source("homeIosNavLockCopy009")}">${window.GYXI18N.t("homeIosNavLockCopy009")}</button><button class="gyx-gate-option" data-own="${I.source("homeIosNavLockCopy010")}">${window.GYXI18N.t("homeIosNavLockCopy010")}</button></div><div class="gyx-inline-extra" hidden><div class="gyx-field"><label>${window.GYXI18N.t("homeIosNavLockCopy011")}</label><div class="gyx-gate-options"><button class="gyx-gate-option" data-power="${I.source("homeIosNavLockCopy012")}">${window.GYXI18N.t("homeIosNavLockCopy012")}</button><button class="gyx-gate-option" data-power="${I.source("homeIosNavLockCopy013")}">${window.GYXI18N.t("homeIosNavLockCopy013")}</button></div></div><div class="gyx-field gyx-partner" hidden><label>${window.GYXI18N.t("homeIosNavLockCopy014")}</label><div class="gyx-choice-grid three"><button class="gyx-gate-option" data-partner="${I.source("homeIosNavLockCopy015")}">${window.GYXI18N.t("homeIosNavLockCopy015")}</button><button class="gyx-gate-option" data-partner="${I.source("homeIosNavLockCopy016")}">${window.GYXI18N.t("homeIosNavLockCopy016")}</button><button class="gyx-gate-option" data-partner="${I.source("homeIosNavLockCopy017")}">${window.GYXI18N.t("homeIosNavLockCopy017")}</button></div></div></div><button class="gyx-gate-next" disabled>${window.GYXI18N.t("homeIosNavLockCopy018")}</button><div class="gyx-gate-note">${window.GYXI18N.t("homeIosNavLockCopy019")}</div></div>`;
      let own = "",
        power = "",
        partner = "";
      const next = $(".gyx-gate-next", box);
      box.querySelectorAll("[data-own]").forEach(
        (b) =>
          (b.onclick = () => {
            own = b.dataset.own;
            box
              .querySelectorAll("[data-own]")
              .forEach((z) => z.classList.toggle("is-selected", z === b));
            const ex = $(".gyx-inline-extra", box);
            if (own === I.source("homeIosNavLockCopy009")) {
              ex.hidden = true;
              next.disabled = false;
            } else {
              ex.hidden = false;
              next.disabled = true;
            }
          }),
      );
      box.querySelectorAll("[data-power]").forEach(
        (b) =>
          (b.onclick = () => {
            power = b.dataset.power;
            box
              .querySelectorAll("[data-power]")
              .forEach((z) => z.classList.toggle("is-selected", z === b));
            const p = $(".gyx-partner", box);
            if (power === I.source("homeIosNavLockCopy012")) {
              p.hidden = true;
              next.disabled = false;
            } else {
              p.hidden = false;
              next.disabled = true;
            }
          }),
      );
      box.querySelectorAll("[data-partner]").forEach(
        (b) =>
          (b.onclick = () => {
            partner = b.dataset.partner;
            box
              .querySelectorAll("[data-partner]")
              .forEach((z) => z.classList.toggle("is-selected", z === b));
            next.disabled = false;
          }),
      );
      next.onclick = () => {
        if (
          own === I.source("homeIosNavLockCopy010") &&
          power === I.source("homeIosNavLockCopy013") &&
          partner !== I.source("homeIosNavLockCopy015")
        )
          return fail(box);
        ga.push({ ownership: own, power, partner });
        gs++;
        drawGate();
      };
      return;
    }
    box.innerHTML = `<div class="gyx-gate-card"><div class="gyx-gate-progress">${window.GYXI18N.t("homeIosNavLockCopy007")} ${gs + 1} / ${gate.length}</div><h2 class="gyx-gate-title">${txt(x.q)}</h2><div class="gyx-gate-options"><button class="gyx-gate-option" data-v="yes">${txt(x.y)}</button><button class="gyx-gate-option" data-v="no">${txt(x.n)}</button></div><button class="gyx-gate-next" disabled>${window.GYXI18N.t("homeIosNavLockCopy018")}</button><div class="gyx-gate-note">${window.GYXI18N.t("homeIosNavLockCopy019")}</div></div>`;
    let v = "";
    box.querySelectorAll("[data-v]").forEach(
      (b) =>
        (b.onclick = () => {
          v = b.dataset.v;
          box
            .querySelectorAll("[data-v]")
            .forEach((z) => z.classList.toggle("is-selected", z === b));
          $(".gyx-gate-next", box).disabled = false;
        }),
    );
    $(".gyx-gate-next", box).onclick = () => {
      if (v === "no") return fail(box);
      ga.push(v);
      gs++;
      if (gs < gate.length) drawGate();
      else pass(box);
    };
  }
  function pass(box) {
    const rec = {
      project: "growth",
      passed: true,
      answers: ga,
      passed_at: new Date().toISOString(),
    };
    try {
      localStorage.setItem("gyx_growth_gate_pass", JSON.stringify(rec));
    } catch (e) { window.gyxWarn?.(e); }
    box.innerHTML = `<div class="gyx-gate-card"><h2 class="gyx-gate-title">${window.GYXI18N.t("homeIosNavLockCopy020")}</h2><div class="gyx-profile-alert">${window.GYXI18N.t("homeIosNavLockCopy021")}</div><button class="gyx-profile-next">${window.GYXI18N.t("homeIosNavLockCopy022")}</button></div>`;
    $(".gyx-profile-next", box).onclick = () => renderProfile(rec);
  }
  const steps = [
    {
      title: "homeIosNavLockCopy049",
      fields: [
        {
          k: "gender",
          label: "homeIosNavLockCopy050",
          opts: ["homeIosNavLockCopy051", "homeIosNavLockCopy052"],
        },
        {
          k: "age",
          label: "homeIosNavLockCopy053",
          opts: [
            "homeIosNavLockCopy054",
            "homeIosNavLockCopy055",
            "homeIosNavLockCopy056",
            "homeIosNavLockCopy057",
          ],
        },
        {
          k: "experience",
          label: "homeIosNavLockCopy058",
          opts: [
            "homeIosNavLockCopy059",
            "homeIosNavLockCopy060",
            "homeIosNavLockCopy061",
            "homeIosNavLockCopy062",
          ],
        },
        {
          k: "digital",
          label: "homeIosNavLockCopy063",
          opts: [
            "homeIosNavLockCopy064",
            "homeIosNavLockCopy065",
            "homeIosNavLockCopy066",
            "homeIosNavLockCopy067",
          ],
        },
        {
          k: "owner_time",
          label: "homeIosNavLockCopy068",
          opts: [
            "homeIosNavLockCopy069",
            "homeIosNavLockCopy070",
            "homeIosNavLockCopy071",
            "homeIosNavLockCopy072",
            "homeIosNavLockCopy073",
          ],
        },
      ],
    },
    {
      title: "homeIosNavLockCopy074",
      fields: [
        {
          k: "shop_type",
          label: "homeIosNavLockCopy075",
          opts: [
            "homeIosNavLockCopy076",
            "homeIosNavLockCopy077",
            "homeIosNavLockCopy078",
            "homeIosNavLockCopy079",
            "homeIosNavLockCopy080",
            "homeIosNavLockCopy081",
            "homeIosNavLockCopy082",
            "homeIosNavLockCopy083",
            "homeIosNavLockCopy084",
            "homeIosNavLockCopy085",
          ],
        },
        {
          k: "stores",
          label: "homeIosNavLockCopy086",
          opts: [
            "homeIosNavLockCopy087",
            "homeIosNavLockCopy088",
            "homeIosNavLockCopy089",
            "homeIosNavLockCopy090",
          ],
        },
        {
          k: "manager",
          label: "homeIosNavLockCopy091",
          opts: [
            "homeIosNavLockCopy092",
            "homeIosNavLockCopy093",
            "homeIosNavLockCopy094",
            "homeIosNavLockCopy095",
          ],
        },
        {
          k: "hours",
          label: "homeIosNavLockCopy096",
          opts: [
            "homeIosNavLockCopy097",
            "homeIosNavLockCopy098",
            "homeIosNavLockCopy099",
            "homeIosNavLockCopy100",
            "homeIosNavLockCopy101",
          ],
        },
      ],
    },
    {
      title: "homeIosNavLockCopy102",
      fields: [
        {
          k: "region",
          label: "homeIosNavLockCopy103",
          inputs: ["homeIosNavLockCopy104", "homeIosNavLockCopy105"],
        },
        {
          k: "population",
          label: "homeIosNavLockCopy106",
          opts: [
            "homeIosNavLockCopy107",
            "homeIosNavLockCopy108",
            "homeIosNavLockCopy109",
            "homeIosNavLockCopy110",
            "homeIosNavLockCopy111",
            "homeIosNavLockCopy112",
          ],
        },
        {
          k: "radius",
          label: "homeIosNavLockCopy113",
          opts: [
            "homeIosNavLockCopy114",
            "homeIosNavLockCopy115",
            "homeIosNavLockCopy116",
            "homeIosNavLockCopy117",
            "homeIosNavLockCopy112",
          ],
        },
        {
          k: "people",
          label: "homeIosNavLockCopy118",
          multi: true,
          opts: [
            "homeIosNavLockCopy119",
            "homeIosNavLockCopy120",
            "homeIosNavLockCopy121",
            "homeIosNavLockCopy122",
            "homeIosNavLockCopy123",
            "homeIosNavLockCopy124",
            "homeIosNavLockCopy125",
            "homeIosNavLockCopy126",
            "homeIosNavLockCopy112",
          ],
        },
        {
          k: "competitors",
          label: "homeIosNavLockCopy127",
          opts: [
            "homeIosNavLockCopy128",
            "homeIosNavLockCopy129",
            "homeIosNavLockCopy130",
            "homeIosNavLockCopy131",
            "homeIosNavLockCopy112",
          ],
        },
      ],
    },
    {
      title: "homeIosNavLockCopy132",
      fields: [
        {
          k: "trend",
          label: "homeIosNavLockCopy133",
          opts: [
            "homeIosNavLockCopy134",
            "homeIosNavLockCopy135",
            "homeIosNavLockCopy136",
            "homeIosNavLockCopy137",
            "homeIosNavLockCopy138",
          ],
        },
        {
          k: "customers",
          label: "homeIosNavLockCopy139",
          opts: [
            "homeIosNavLockCopy140",
            "homeIosNavLockCopy141",
            "homeIosNavLockCopy142",
            "homeIosNavLockCopy143",
            "homeIosNavLockCopy144",
            "homeIosNavLockCopy112",
          ],
        },
        {
          k: "income",
          label: "homeIosNavLockCopy145",
          opts: [
            "homeIosNavLockCopy146",
            "homeIosNavLockCopy147",
            "homeIosNavLockCopy148",
            "homeIosNavLockCopy149",
            "homeIosNavLockCopy150",
            "homeIosNavLockCopy151",
          ],
        },
        {
          k: "peak",
          label: "homeIosNavLockCopy152",
          multi: true,
          opts: [
            "homeIosNavLockCopy153",
            "homeIosNavLockCopy154",
            "homeIosNavLockCopy155",
            "homeIosNavLockCopy156",
            "homeIosNavLockCopy157",
            "homeIosNavLockCopy158",
            "homeIosNavLockCopy112",
          ],
        },
        {
          k: "repeat",
          label: "homeIosNavLockCopy159",
          opts: [
            "homeIosNavLockCopy160",
            "homeIosNavLockCopy161",
            "homeIosNavLockCopy162",
            "homeIosNavLockCopy131",
            "homeIosNavLockCopy112",
          ],
        },
      ],
    },
    {
      title: "homeIosNavLockCopy163",
      fields: [
        {
          k: "recommend",
          label: "homeIosNavLockCopy164",
          inputs: [
            "homeIosNavLockCopy165",
            "homeIosNavLockCopy166",
            "homeIosNavLockCopy167",
          ],
        },
        {
          k: "reason",
          label: "homeIosNavLockCopy168",
          multi: true,
          opts: [
            "homeIosNavLockCopy169",
            "homeIosNavLockCopy170",
            "homeIosNavLockCopy171",
            "homeIosNavLockCopy172",
            "homeIosNavLockCopy173",
            "homeIosNavLockCopy174",
            "homeIosNavLockCopy175",
            "homeIosNavLockCopy126",
          ],
        },
        { k: "best", label: "homeIosNavLockCopy176", text: true },
        { k: "push", label: "homeIosNavLockCopy177", text: true },
        {
          k: "why_choose",
          label: "homeIosNavLockCopy178",
          multi: true,
          opts: [
            "homeIosNavLockCopy179",
            "homeIosNavLockCopy180",
            "homeIosNavLockCopy181",
            "homeIosNavLockCopy182",
            "homeIosNavLockCopy183",
            "homeIosNavLockCopy184",
            "homeIosNavLockCopy185",
            "homeIosNavLockCopy186",
            "homeIosNavLockCopy187",
          ],
        },
      ],
    },
    {
      title: "homeIosNavLockCopy188",
      fields: [
        {
          k: "problems",
          label: "homeIosNavLockCopy189",
          multi: true,
          opts: [
            "homeIosNavLockCopy190",
            "homeIosNavLockCopy191",
            "homeIosNavLockCopy192",
            "homeIosNavLockCopy193",
            "homeIosNavLockCopy194",
            "homeIosNavLockCopy195",
            "homeIosNavLockCopy196",
            "homeIosNavLockCopy197",
            "homeIosNavLockCopy198",
            "homeIosNavLockCopy199",
            "homeIosNavLockCopy200",
            "homeIosNavLockCopy201",
            "homeIosNavLockCopy202",
            "homeIosNavLockCopy203",
            "homeIosNavLockCopy126",
          ],
        },
        { k: "priority", label: "homeIosNavLockCopy204", area: true },
        {
          k: "tried",
          label: "homeIosNavLockCopy205",
          multi: true,
          opts: [
            "homeIosNavLockCopy206",
            "homeIosNavLockCopy207",
            "homeIosNavLockCopy208",
            "homeIosNavLockCopy209",
            "homeIosNavLockCopy210",
            "homeIosNavLockCopy211",
            "homeIosNavLockCopy212",
            "homeIosNavLockCopy213",
            "homeIosNavLockCopy214",
            "homeIosNavLockCopy215",
            "homeIosNavLockCopy216",
            "homeIosNavLockCopy126",
          ],
        },
        {
          k: "effect",
          label: "homeIosNavLockCopy217",
          opts: [
            "homeIosNavLockCopy218",
            "homeIosNavLockCopy219",
            "homeIosNavLockCopy220",
            "homeIosNavLockCopy221",
            "homeIosNavLockCopy222",
          ],
        },
      ],
    },
    {
      title: "homeIosNavLockCopy223",
      fields: [
        {
          k: "resources",
          label: "homeIosNavLockCopy224",
          multi: true,
          opts: [
            "homeIosNavLockCopy225",
            "homeIosNavLockCopy226",
            "homeIosNavLockCopy227",
            "homeIosNavLockCopy228",
            "homeIosNavLockCopy229",
            "homeIosNavLockCopy230",
            "homeIosNavLockCopy231",
            "homeIosNavLockCopy232",
            "homeIosNavLockCopy233",
            "homeIosNavLockCopy234",
            "homeIosNavLockCopy126",
          ],
        },
        { k: "avoid", label: "homeIosNavLockCopy235", area: true },
        {
          k: "daily_time",
          label: "homeIosNavLockCopy236",
          opts: [
            "homeIosNavLockCopy069",
            "homeIosNavLockCopy070",
            "homeIosNavLockCopy071",
            "homeIosNavLockCopy072",
            "homeIosNavLockCopy073",
          ],
        },
        {
          k: "weekly_days",
          label: "homeIosNavLockCopy237",
          opts: [
            "homeIosNavLockCopy238",
            "homeIosNavLockCopy239",
            "homeIosNavLockCopy240",
            "homeIosNavLockCopy241",
          ],
        },
        {
          k: "expect",
          label: "homeIosNavLockCopy242",
          opts: [
            "homeIosNavLockCopy243",
            "homeIosNavLockCopy244",
            "homeIosNavLockCopy245",
            "homeIosNavLockCopy246",
            "homeIosNavLockCopy247",
          ],
        },
      ],
      confirm: true,
    },
  ];
  let ps = 0,
    p = {};
  function field(f) {
    if (f.inputs)
      return `<div class="gyx-field"><label>${txt(f.label)}</label><div class="gyx-inline-inputs">${f.inputs.map((x, i) => `<input class="gyx-input" data-key="${f.k}" data-index="${i}" placeholder="${txt(x)}">`).join("")}</div></div>`;
    if (f.area)
      return `<div class="gyx-field"><label>${txt(f.label)}</label><textarea class="gyx-textarea" data-key="${f.k}" placeholder="${window.GYXI18N.t("homeIosNavLockCopy023")}"></textarea></div>`;
    if (f.text)
      return `<div class="gyx-field"><label>${txt(f.label)}</label><input class="gyx-input" data-key="${f.k}" placeholder="${window.GYXI18N.t("homeIosNavLockCopy023")}"></div>`;
    return `<div class="gyx-field"><label>${txt(f.label)}</label><div class="gyx-choice-grid ${f.opts.length <= 6 ? "three" : ""}">${f.opts.map((v) => `<button type="button" class="gyx-choice" data-key="${f.k}" data-value="${I.source(v)}" data-multi="${f.multi ? "1" : "0"}">${txt(v)}</button>`).join("")}</div></div>`;
  }
  function renderProfile(rec) {
    ps = 0;
    p = { gate: rec };
    drawProfile();
  }
  function drawProfile() {
    const box = $(".gyx-gate"),
      s = steps[ps];
    box.innerHTML = `<div class="gyx-profile"><div class="gyx-profile-card"><div class="gyx-profile-alert">${window.GYXI18N.t("homeIosNavLockCopy024")}</div><div class="gyx-profile-step">${window.GYXI18N.t("homeIosNavLockCopy025")} ${ps + 1} / ${steps.length}</div><h2 class="gyx-profile-title">${txt(s.title)}</h2>${s.fields.map(field).join("")}${s.confirm ? `<div class="gyx-field"><label>${window.GYXI18N.t("homeIosNavLockCopy026")}</label><div class="gyx-checks"><label class="gyx-check"><input type="checkbox" data-confirm>${window.GYXI18N.t("homeIosNavLockCopy027")}</label><label class="gyx-check"><input type="checkbox" data-confirm>${window.GYXI18N.t("homeIosNavLockCopy028")}</label><label class="gyx-check"><input type="checkbox" data-confirm>${window.GYXI18N.t("homeIosNavLockCopy029")}</label><label class="gyx-check"><input type="checkbox" data-confirm>${window.GYXI18N.t("homeIosNavLockCopy030")}</label></div><div class="gyx-finish-note">${window.GYXI18N.t("homeIosNavLockCopy031")}</div></div>` : ""}<div class="gyx-profile-actions">${ps ? `<button class="gyx-profile-back">${window.GYXI18N.t("homeIosNavLockCopy032")}</button>` : "<span></span>"}${s.confirm ? `<button class="gyx-profile-submit">${window.GYXI18N.t("homeIosNavLockCopy033")}</button>` : `<button class="gyx-profile-next">${window.GYXI18N.t("homeIosNavLockCopy018")}</button>`}</div></div></div>`;
    bind();
  }
  function bind() {
    const box = $(".gyx-gate");
    box.querySelectorAll(".gyx-choice").forEach(
      (b) =>
        (b.onclick = () => {
          const k = b.dataset.key,
            v = b.dataset.value,
            m = b.dataset.multi === "1";
          if (m) {
            const a = Array.isArray(p[k]) ? p[k] : [];
            a.includes(v) ? a.splice(a.indexOf(v), 1) : a.push(v);
            p[k] = a;
            b.classList.toggle("is-selected", a.includes(v));
          } else {
            p[k] = v;
            box
              .querySelectorAll('.gyx-choice[data-key="' + k + '"]')
              .forEach((z) => z.classList.toggle("is-selected", z === b));
          }
        }),
    );
    box.querySelectorAll(".gyx-input,.gyx-textarea").forEach(
      (el) =>
        (el.oninput = () => {
          const k = el.dataset.key;
          if (el.dataset.index !== undefined) {
            const a = Array.isArray(p[k]) ? p[k] : [];
            a[+el.dataset.index] = el.value;
            p[k] = a;
          } else p[k] = el.value;
        }),
    );
    const back = $(".gyx-profile-back", box);
    if (back)
      back.onclick = () => {
        ps--;
        drawProfile();
      };
    const next = $(".gyx-profile-next", box);
    if (next)
      next.onclick = () => {
        try {
          localStorage.setItem("gyx_growth_profile_draft", JSON.stringify(p));
        } catch (e) { window.gyxWarn?.(e); }
        ps++;
        drawProfile();
        box.closest(".gyx-fullscreen").scrollTop = 0;
      };
    const sub = $(".gyx-profile-submit", box);
    if (sub)
      sub.onclick = () => {
        if ([...box.querySelectorAll("[data-confirm]")].some((x) => !x.checked))
          return alert(window.GYXI18N.t("homeIosNavLockCopy034"));
        p.confirmed = true;
        p.submitted_at = new Date().toISOString();
        try {
          localStorage.setItem(
            "gyx_growth_profile_submitted",
            JSON.stringify(p),
          );
        } catch (e) { window.gyxWarn?.(e); }
        box.innerHTML = `<div class="gyx-profile"><div class="gyx-profile-card"><h2 class="gyx-profile-title">${window.GYXI18N.t("homeIosNavLockCopy035")}</h2><div class="gyx-finish-note">${window.GYXI18N.t("homeIosNavLockCopy036")}</div></div></div>`;
      };
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", add, { once: true });
  else add();
})();
