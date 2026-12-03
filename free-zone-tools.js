(() => {
  "use strict";
  const I = window.GYXI18N,
    t = (key, vars) => I.t(key, vars);
  const DATA = [
    {
      cat: "freeZoneCategoryAI",
      region: "freeZoneRegionDomestic",
      name: "ftTitle",
      url: "face-translate.html",
      desc: "ftHintVoice",
      internal: true,
    },
    {
      cat: "freeZoneCategoryAI",
      region: "freeZoneRegionDomestic",
      name: "freeZoneToolDoubao",
      url: "https://www.doubao.com",
      desc: "freeZoneToolDoubaoDesc",
    },
    {
      cat: "freeZoneCategoryAI",
      region: "freeZoneRegionInternational",
      name: "freeZoneToolChatGPT",
      url: "https://chatgpt.com",
      desc: "freeZoneToolChatGPTDesc",
    },
    {
      cat: "freeZoneCategoryAIVideo",
      region: "freeZoneRegionDomestic",
      name: "freeZoneToolKling",
      url: "https://klingai.kuaishou.com",
      desc: "freeZoneToolKlingDesc",
    },
    {
      cat: "freeZoneCategoryAIVideo",
      region: "freeZoneRegionInternational",
      name: "freeZoneToolRunway",
      url: "https://runwayml.com",
      desc: "freeZoneToolRunwayDesc",
    },
    {
      cat: "freeZoneCategoryDesign",
      region: "freeZoneRegionDomestic",
      name: "freeZoneToolGaoding",
      url: "https://www.gaoding.com",
      desc: "freeZoneToolGaodingDesc",
    },
    {
      cat: "freeZoneCategoryDesign",
      region: "freeZoneRegionInternational",
      name: "freeZoneToolPhotopea",
      url: "https://www.photopea.com",
      desc: "freeZoneToolPhotopeaDesc",
    },
    {
      cat: "freeZoneCategoryVPN",
      region: "freeZoneRegionDomestic",
      name: "freeZoneToolShandian",
      url: "https://shandiandown.com",
      desc: "freeZoneToolShandianDesc",
    },
    {
      cat: "freeZoneCategoryVPN",
      region: "freeZoneRegionInternational",
      name: "freeZoneToolProton",
      url: "https://protonvpn.com",
      desc: "freeZoneToolProtonDesc",
    },
    {
      cat: "freeZoneCategoryMusic",
      region: "freeZoneRegionDomestic",
      name: "freeZoneToolBeatSoul",
      url: "https://beats.music.163.com",
      desc: "freeZoneToolBeatSoulDesc",
    },
    {
      cat: "freeZoneCategoryMusic",
      region: "freeZoneRegionInternational",
      name: "freeZoneToolSuno",
      url: "https://suno.com",
      desc: "freeZoneToolSunoDesc",
    },
    {
      cat: "freeZoneCategoryVideo",
      region: "freeZoneRegionDomestic",
      name: "freeZoneToolJianying",
      url: "https://www.jianying.com",
      desc: "freeZoneToolJianyingDesc",
    },
    {
      cat: "freeZoneCategoryVideo",
      region: "freeZoneRegionInternational",
      name: "freeZoneToolCapCut",
      url: "https://www.capcut.com",
      desc: "freeZoneToolCapCutDesc",
    },
    {
      cat: "freeZoneCategorySoftware",
      region: "freeZoneRegionDomestic",
      name: "WPS Office",
      url: "https://www.wps.cn",
      desc: "fzDescWps",
    },
    {
      cat: "freeZoneCategorySoftware",
      region: "freeZoneRegionDomestic",
      name: "fzTencentDocs",
      url: "https://docs.qq.com",
      desc: "fzDescTencentDocs",
    },
    {
      cat: "freeZoneCategorySoftware",
      region: "freeZoneRegionDomestic",
      name: "fzFeishu",
      url: "https://www.feishu.cn",
      desc: "fzDescFeishu",
    },
    {
      cat: "freeZoneCategorySoftware",
      region: "freeZoneRegionDomestic",
      name: "fzYuque",
      url: "https://www.yuque.com",
      desc: "fzDescYuque",
    },
    {
      cat: "freeZoneCategorySoftware",
      region: "freeZoneRegionDomestic",
      name: "fzYoudao",
      url: "https://fanyi.youdao.com",
      desc: "fzDescYoudao",
    },
    {
      cat: "freeZoneCategorySoftware",
      region: "freeZoneRegionDomestic",
      name: "fzQuark",
      url: "https://www.quark.cn",
      desc: "fzDescQuark",
    },
    {
      cat: "freeZoneCategorySoftware",
      region: "freeZoneRegionDomestic",
      name: "ProcessOn",
      url: "https://www.processon.com",
      desc: "fzDescProcessOn",
    },
    {
      cat: "freeZoneCategorySoftware",
      region: "freeZoneRegionDomestic",
      name: "fzFormatFactory",
      url: "https://www.pcfreetime.com",
      desc: "fzDescFormatFactory",
    },
    {
      cat: "freeZoneCategorySoftware",
      region: "freeZoneRegionDomestic",
      name: "fzXunlei",
      url: "https://www.xunlei.com",
      desc: "fzDescXunlei",
    },
    {
      cat: "freeZoneCategorySoftware",
      region: "freeZoneRegionDomestic",
      name: "fzAliyunDrive",
      url: "https://www.aliyundrive.com",
      desc: "fzDescAliyunDrive",
    },
    {
      cat: "freeZoneCategorySoftware",
      region: "freeZoneRegionInternational",
      name: "Google Docs",
      url: "https://docs.google.com",
      desc: "fzDescGoogleDocs",
    },
    {
      cat: "freeZoneCategorySoftware",
      region: "freeZoneRegionInternational",
      name: "Notion",
      url: "https://www.notion.so",
      desc: "fzDescNotion",
    },
    {
      cat: "freeZoneCategorySoftware",
      region: "freeZoneRegionInternational",
      name: "Canva",
      url: "https://www.canva.com",
      desc: "fzDescCanva",
    },
    {
      cat: "freeZoneCategorySoftware",
      region: "freeZoneRegionInternational",
      name: "Figma",
      url: "https://www.figma.com",
      desc: "fzDescFigma",
    },
    {
      cat: "freeZoneCategorySoftware",
      region: "freeZoneRegionInternational",
      name: "GIMP",
      url: "https://www.gimp.org",
      desc: "fzDescGimp",
    },
    {
      cat: "freeZoneCategorySoftware",
      region: "freeZoneRegionInternational",
      name: "VS Code",
      url: "https://code.visualstudio.com",
      desc: "fzDescVscode",
    },
    {
      cat: "freeZoneCategorySoftware",
      region: "freeZoneRegionInternational",
      name: "Obsidian",
      url: "https://obsidian.md",
      desc: "fzDescObsidian",
    },
    {
      cat: "freeZoneCategorySoftware",
      region: "freeZoneRegionInternational",
      name: "LibreOffice",
      url: "https://www.libreoffice.org",
      desc: "fzDescLibreOffice",
    },
    {
      cat: "freeZoneCategorySoftware",
      region: "freeZoneRegionInternational",
      name: "DaVinci Resolve",
      url: "https://www.blackmagicdesign.com/products/davinciresolve",
      desc: "fzDescDavinci",
    },
    {
      cat: "freeZoneCategorySoftware",
      region: "freeZoneRegionInternational",
      name: "Discord",
      url: "https://discord.com",
      desc: "fzDescDiscord",
    },
  ];
  const PROMPTS = {
    image: "freeZoneImagePrompt",
    video: "freeZoneVideoPrompt",
    music: "freeZoneMusicPrompt",
  };
  const LEGACY_IMAGE =
    "70f7ee18-fd9e-444d-b051-b2749c6e85ec/1786574292704-b6635533-free-zone-1786574289583-962E1E92-A8D2-4F6B-8AE2-944CA72E8407.png";
  function esc(s) {
    return String(s ?? "").replace(
      /[&<>"']/g,
      (m) => ({ "&": "&", "<": "<", ">": ">", '"': '"', "'": "&#39;" })[m],
    );
  }
  const SOFT = {};
  function label(k) {
    const v = t(k);
    if (v && v !== k) return v;
    const loc = I.locale || "zh";
    if (SOFT[k] && SOFT[k][loc]) return SOFT[k][loc];
    if (SOFT[k] && SOFT[k].zh) return SOFT[k].zh;
    return k;
  }
  function ensureStyle() {
    if (document.getElementById("free-zone-tools-style")) return;
    const s = document.createElement("style");
    s.id = "free-zone-tools-style";
    s.textContent = `.free-tools-wrap{display:grid;gap:14px}.free-tools-group{display:grid;gap:9px}.free-tools-title{margin:0;font-size:16px;font-weight:900;color:var(--member-text,var(--text))}.free-tools-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.free-tool-card{display:grid;gap:7px;padding:12px;border:1px solid var(--member-border,var(--line));border-radius:14px;background:var(--member-card,var(--panel-strong));min-width:0}.free-tool-top{display:flex;align-items:center;justify-content:space-between;gap:8px}.free-tool-name{font-size:15px;font-weight:900}.free-tool-region{padding:3px 7px;border-radius:999px;background:var(--member-soft,#eef5ff);color:var(--member-accent,#1478ff);font-size:10px;font-weight:800}.free-tool-desc{margin:0;color:var(--member-muted,var(--muted));font-size:12px;line-height:1.45}.free-tool-link,.free-copy-btn{display:inline-flex;align-items:center;justify-content:center;min-height:38px;padding:0 12px;border:0;border-radius:10px;background:var(--member-accent,#1478ff);color:#fff!important;font-size:13px;font-weight:850;text-decoration:none!important}.free-media-wrap{display:grid;gap:14px;margin-bottom:18px}.free-media-title{margin:0;font-size:17px;font-weight:900}.free-media-grid{display:grid;gap:14px}.free-media-card{overflow:hidden;border:1px solid var(--member-border,var(--line));border-radius:16px;background:var(--member-card,var(--panel-strong))}.free-media-card img{display:block;width:100%;height:auto;object-fit:contain}.free-media-label{padding:9px 11px;font-size:13px;font-weight:850}.free-video-only{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:contain;border:0;margin:0;padding:0;background:#0f1c30;border-radius:12px}html[data-theme="dark"] .free-video-only{background:#0a1528}.free-video-holder{border-radius:12px;overflow:hidden;background:#0f1c30}html[data-theme="dark"] .free-video-holder{background:#0a1528}.free-audio-card{display:grid;gap:9px;padding:12px;border:1px solid var(--member-border,var(--line));border-radius:14px;background:var(--member-card,var(--panel-strong))}.free-audio-title{font-size:15px;font-weight:900}.free-audio-card audio{display:block;width:100%;height:42px}.free-prompt-card{display:grid;gap:9px;padding:12px;border:1px solid var(--member-border,var(--line));border-radius:14px;background:var(--member-card,var(--panel-strong))}.free-prompt-head{font-size:15px;font-weight:900}.free-prompt-box{max-height:76px;overflow:auto;padding:10px;border-radius:10px;background:var(--member-soft,#f5f8fd);color:var(--member-text,var(--text));font-size:12px;line-height:1.65;white-space:pre-wrap;-webkit-overflow-scrolling:touch}.free-prompt-tip{font-size:11px;color:var(--member-muted,var(--muted))}.free-media-empty{padding:12px;border:1px dashed var(--member-border,var(--line));border-radius:12px;color:var(--member-muted,var(--muted));font-size:12px}@media(max-width:600px){.free-tools-grid{grid-template-columns:1fr}.free-media-grid{display:grid;width:100%}.free-media-card,.free-video-holder{width:100%}.free-video-only{width:100%;height:auto;aspect-ratio:16/9;object-fit:contain}.free-tool-card{padding:11px}}html[data-theme="dark"] .free-tools-title,html[data-theme="dark"] .free-media-title,html[data-theme="dark"] .free-prompt-head,html[data-theme="dark"] .free-audio-title,html[data-theme="dark"] .free-tool-name,html[data-theme="dark"] .free-media-label{color:#e8eef7!important}html[data-theme="dark"] .free-tool-card,html[data-theme="dark"] .free-media-card,html[data-theme="dark"] .free-audio-card,html[data-theme="dark"] .free-prompt-card{background:rgba(15,28,48,.96)!important;border-color:rgba(168,207,231,.15)!important}html[data-theme="dark"] .free-tool-desc,html[data-theme="dark"] .free-prompt-tip,html[data-theme="dark"] .free-media-empty{color:#9eb2c8!important}html[data-theme="dark"] .free-tool-region{background:rgba(20,120,255,.16)!important;color:#7eb6ff!important}html[data-theme="dark"] .free-prompt-box{background:rgba(8,18,34,.92)!important;color:#e8eef7!important;border:1px solid rgba(168,207,231,.12)}html[data-theme="dark"] .free-tool-link,html[data-theme="dark"] .free-copy-btn{background:#1478ff!important;color:#fff!important}`;
    document.head.appendChild(s);
  }
  function publicUrl(bucket, name) {
    return window.gyxSupabase.storage.from(bucket).getPublicUrl(name).data
      .publicUrl;
  }
  // 展示层统一走图片变换：原图常有十几 MB，移动端直接拉原图会拖慢首屏
  function thumbUrl(url, width = 720) {
    try {
      if (!/\/storage\/v1\/object\/public\//.test(url)) return url;
      const u = new URL(url);
      u.pathname = u.pathname.replace("/object/public/", "/render/image/public/");
      u.searchParams.set("width", String(width));
      u.searchParams.set("quality", "75");
      u.searchParams.set("resize", "contain");
      return u.toString();
    } catch {
      return url;
    }
  }
  async function legacyImageUrl() {
    const { data, error } = await window.gyxSupabase.storage
      .from("admin-assets")
      .createSignedUrl(LEGACY_IMAGE, 3600);
    if (error) throw error;
    return data.signedUrl;
  }
  function promptCard(kind, key) {
    const labels = {
        image: "freeZoneImagePromptTitle",
        video: "freeZoneVideoPromptTitle",
        music: "freeZoneMusicPromptTitle",
      },
      text = t(key);
    const d = document.createElement("section");
    d.className = "free-prompt-card";
    d.innerHTML = `<div class="free-prompt-head">${t(labels[kind] || "freeZonePromptTitle")}</div><div class="free-prompt-box">${esc(text)}</div><div class="free-prompt-tip">${t("freeZonePromptTip")}</div><button type="button" class="free-copy-btn">${t("freeZoneCopyPrompt")}</button>`;
    d.querySelector("button").onclick = async (e) => {
      const btn = e.currentTarget;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = t("freeZoneCopied");
        setTimeout(() => (btn.textContent = t("freeZoneCopyPrompt")), 1300);
      } catch (_) {
        const area = document.createElement("textarea");
        area.value = text;
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        area.remove();
        btn.textContent = t("freeZoneCopied");
      }
    };
    return d;
  }
  async function freeMediaList() {
    const K = "gyx_free_media_v1";
    try {
      const c = JSON.parse(sessionStorage.getItem(K) || "null");
      if (
        c &&
        Array.isArray(c.data) &&
        Date.now() - (+c.at || 0) < 10 * 60 * 1000
      )
        return { data: c.data, error: null };
    } catch (e) { window.gyxWarn?.(e); }
    const r = await window.gyxSupabase.storage
      .from("free-zone-media")
      .list("", { limit: 100, sortBy: { column: "created_at", order: "asc" } });
    if (!r.error && Array.isArray(r.data)) {
      try {
        sessionStorage.setItem(
          K,
          JSON.stringify({ at: Date.now(), data: r.data }),
        );
      } catch (e) { window.gyxWarn?.(e); }
    }
    return r;
  }
  async function renderMedia(host) {
    let box = host.querySelector("[data-free-media]");
    if (!box) {
      box = document.createElement("section");
      box.className = "free-media-wrap";
      box.dataset.freeMedia = "1";
      host.prepend(box);
    }
    box.innerHTML = `<h3 class="free-media-title">${t("freeZoneExamplesTitle")}</h3><div class="free-media-empty">${t("freeZoneExamplesLoading")}</div>`;
    try {
      const { data, error } = await freeMediaList();
      if (error) throw error;
      const files = (data || []).filter((x) => x.name && x.id);
      const images = files.filter(
        (x) =>
          (x.metadata?.mimetype || "").startsWith("image/") ||
          /\.(jpg|jpeg|png|webp|gif|heic|heif)$/i.test(x.name),
      );
      const videos = files.filter(
        (x) =>
          (x.metadata?.mimetype || "").startsWith("video/") ||
          /\.(mov|mp4|m4v|webm)$/i.test(x.name),
      );
      const audios = files.filter(
        (x) =>
          (x.metadata?.mimetype || "").startsWith("audio/") ||
          /\.(mp3|m4a|wav|aac)$/i.test(x.name),
      );
      box.innerHTML = `<h3 class="free-media-title">${t("freeZoneExamplesTitle")}</h3>`;
      const grid = document.createElement("div");
      grid.className = "free-media-grid";
      let imageUrl = images[0]
        ? publicUrl("free-zone-media", images[0].name)
        : await legacyImageUrl();
      const card = document.createElement("article");
      card.className = "free-media-card";
      card.innerHTML = `<img src="${esc(thumbUrl(imageUrl))}" alt="${esc(t("freeZonePhotoExample"))}" loading="lazy" decoding="async"><div class="free-media-label">📷 ${t("freeZonePhotoExample")}</div>`;
      const hero = card.querySelector("img");
      // 图片变换未开通时自动回退原图，保证展示不中断
      hero.addEventListener("error", () => {
        if (hero.dataset.fallback === "1") return;
        hero.dataset.fallback = "1";
        hero.src = imageUrl;
      });
      grid.appendChild(card);
      grid.appendChild(promptCard("image", PROMPTS.image));
      if (videos[0]) {
        const holder = document.createElement("div");
        holder.className = "free-video-holder";
        const vurl = esc(publicUrl("free-zone-media", videos[0].name));
        holder.innerHTML = `<video class="free-video-only" controls playsinline preload="none" src="${vurl}"></video>`;
        const vid = holder.querySelector("video");
        if ("IntersectionObserver" in window) {
          const io = new IntersectionObserver(
            (es) => {
              if (es.some((e) => e.isIntersecting)) {
                io.disconnect();
                vid.preload = "metadata";
                try {
                  vid.load();
                } catch (e) { window.gyxWarn?.(e); }
              }
            },
            { rootMargin: "200px" },
          );
          io.observe(holder);
        } else {
          vid.preload = "metadata";
        }
        const showFrame = () => {
          try {
            if (vid.readyState >= 1 && vid.currentTime < 0.05) {
              vid.currentTime = Math.min(
                0.12,
                (vid.duration || 1) * 0.02 || 0.12,
              );
            }
          } catch (e) { window.gyxWarn?.(e); }
        };
        vid.addEventListener("loadedmetadata", showFrame, { once: true });
        vid.addEventListener("loadeddata", showFrame, { once: true });
        grid.appendChild(holder);
      } else {
        const e = document.createElement("div");
        e.className = "free-media-empty";
        e.textContent = t("freeZoneVideoPending");
        grid.appendChild(e);
      }
      grid.appendChild(promptCard("video", PROMPTS.video));
      if (audios[0]) {
        const a = document.createElement("article");
        a.className = "free-audio-card";
        a.innerHTML = `<div class="free-audio-title">🎵 ${t("freeZoneMusicExample")}</div><audio controls preload="none" src="${esc(publicUrl("free-zone-media", audios[0].name))}"></audio><div class="free-prompt-tip">${t("freeZoneAudioLoadTip")}</div>`;
        grid.appendChild(a);
      } else {
        const e = document.createElement("div");
        e.className = "free-media-empty";
        e.textContent = t("freeZoneMusicPending");
        grid.appendChild(e);
      }
      grid.appendChild(promptCard("music", PROMPTS.music));
      box.appendChild(grid);
    } catch (e) {
      box.innerHTML = `<h3 class="free-media-title">${t("freeZoneExamplesTitle")}</h3><div class="free-media-empty">${t("freeZoneExamplesFailed")}</div>`;
    }
  }
  function updateCount() {
    const section = document.getElementById("freeZone");
    if (!section) return;
    const total = 52;
    const badge = section.querySelector(
      ":scope > .member-fold-head .member-count-badge",
    );
    if (badge) badge.textContent = String(total);
    const brief = section.querySelector(
      ":scope > .member-fold-head .member-fold-brief",
    );
    if (brief) brief.textContent = t("recordCountCompact", { count: total });
  }
  async function render() {
    const host = document.getElementById("freeZoneList");
    if (!host) return;
    document.title = t("navFreeZone") + " · GlobalYouXuan";
    ensureStyle();
    if (!host.querySelector('[data-free-tools-batch="20260822"]')) {
      const wrap = document.createElement("div");
      wrap.className = "free-tools-wrap";
      wrap.dataset.freeToolsBatch = "20260822";
      for (const cat of [...new Set(DATA.map((x) => x.cat))]) {
        const group = document.createElement("section");
        group.className = "free-tools-group";
        group.innerHTML = `<h3 class="free-tools-title">${esc(label(cat))}</h3>`;
        const grid = document.createElement("div");
        grid.className = "free-tools-grid";
        for (const item of DATA.filter((x) => x.cat === cat)) {
          const card = document.createElement("article");
          card.className = "free-tool-card";
          card.innerHTML = `<div class="free-tool-top"><strong class="free-tool-name">${esc(label(item.name))}</strong><span class="free-tool-region">${esc(label(item.region))}</span></div><p class="free-tool-desc">${esc(label(item.desc))}</p><a class="free-tool-link" href="${esc(item.url)}"${item.internal ? "" : ' target="_blank" rel="noopener noreferrer"'}>${t(item.internal ? "ftTalk" : "freeZoneOpenWebsite")}</a>`;
          grid.appendChild(card);
        }
        group.appendChild(grid);
        wrap.appendChild(group);
      }
      host.appendChild(wrap);
    }
    await renderMedia(host);
    updateCount();
  }
  async function init() {
    try {
      await render();
    } finally {
      const m = document.querySelector(".free-zone-main");
      if (m) m.classList.add("is-ready");
    }
    window.addEventListener("gyx:languagechange", () => location.reload());
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
