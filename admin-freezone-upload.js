(() => {
  "use strict";
  const I18N = window.GYXI18N,
    tr = (key, vars) => I18N.t(key, vars),
    dateLocale = () =>
      I18N.locale === "zh" ? "zh-CN" : I18N.locale === "km" ? "km-KH" : "en";
  const $ = (s) => document.querySelector(s),
    MAX = 52428800;
  function esc(s) {
    return String(s ?? "").replace(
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
  }
  function toast(text) {
    const d = document.createElement("div");
    d.className = "toast";
    d.textContent = text;
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 2600);
  }
  async function session() {
    const { data } = await window.gyxSupabase.auth.getSession();
    const s = data?.session;
    if (!s) {
      location.replace("admin-login.html");
      throw new Error(tr("adminAuto083"));
    }
    return s;
  }
  async function api(body) {
    const s = await session();
    const res = await fetch(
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
    const j = await res.json().catch(() => ({}));
    if (res.status === 401) {
      location.replace("admin-login.html");
      throw new Error(tr("adminAuto084"));
    }
    if (res.status === 403) throw new Error(tr("adminAuto085"));
    if (!res.ok || j.error)
      throw new Error(j.message || j.error || tr("adminAuto086"));
    return j;
  }
  function safeName(name) {
    return String(name || "media")
      .replace(/[^a-zA-Z0-9._\-\u4e00-\u9fff]/g, "_")
      .slice(-100);
  }
  function mimeOf(file) {
    const n = String(file.name || "").toLowerCase();
    if (file.type) return file.type;
    if (n.endsWith(".mov")) return "video/quicktime";
    if (n.endsWith(".mp4")) return "video/mp4";
    if (n.endsWith(".m4v")) return "video/x-m4v";
    if (n.endsWith(".webm")) return "video/webm";
    if (n.endsWith(".heic")) return "image/heic";
    if (n.endsWith(".heif")) return "image/heif";
    if (n.endsWith(".mp3")) return "audio/mpeg";
    if (n.endsWith(".m4a")) return "audio/mp4";
    if (n.endsWith(".wav")) return "audio/wav";
    if (n.endsWith(".aac")) return "audio/aac";
    return "application/octet-stream";
  }
  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result).split(",")[1] || "");
      r.onerror = reject;
      r.readAsDataURL(file);
    });
  }
  function mediaHtml(row) {
    const name = String(row.name || ""),
      url = String(row.url || ""),
      mime = String(row.mime || "");
    const video =
      mime.startsWith("video/") || /\.(mov|mp4|m4v|webm)$/i.test(name);
    const image =
      mime.startsWith("image/") ||
      /\.(jpg|jpeg|png|webp|gif|heic|heif)$/i.test(name);
    const audio =
      mime.startsWith("audio/") || /\.(mp3|m4a|wav|aac)$/i.test(name);
    let preview = "";
    if (video)
      preview =
        '<video controls playsinline preload="none" src="' +
        esc(url) +
        '"></video>';
    else if (image)
      preview = '<img loading="lazy" src="' + esc(url) + tr("adminAuto187");
    else if (audio)
      preview =
        '<audio controls preload="none" style="width:100%" src="' +
        esc(url) +
        '"></audio>';
    return (
      '<article class="freezone-media-item">' +
      preview +
      '<div class="freezone-media-meta"><strong>' +
      esc(name) +
      "</strong><small>" +
      esc(mime || tr("adminAuto188")) +
      '</small><a href="' +
      esc(url) +
      tr("adminAuto189") +
      esc(name) +
      tr("adminAuto190")
    );
  }
  async function loadLibrary() {
    const box = $("#freeZoneMediaList");
    if (!box) return;
    box.innerHTML = tr("adminAuto191");
    try {
      const j = await api({ action: "freezone_list" });
      const files = j.data || [];
      box.innerHTML = files.length
        ? '<div class="freezone-media-grid">' +
          files.map(mediaHtml).join("") +
          "</div>"
        : tr("adminAuto192");
      box
        .querySelectorAll("[data-freezone-delete]")
        .forEach(
          (b) => (b.onclick = () => removeFile(b.dataset.freezoneDelete)),
        );
    } catch (e) {
      box.innerHTML = tr("adminAuto193") + esc(e.message || e) + "</div>";
    }
  }
  async function removeFile(name) {
    if (!confirm(tr("adminAuto194"))) return;
    try {
      await api({ action: "freezone_delete", path: name });
      toast(tr("adminAuto130"));
      await loadLibrary();
    } catch (e) {
      toast(tr("adminAuto195") + (e.message || e));
    }
  }
  let selectedFile = null;
  function buildPicker() {
    const old = $("#freeZoneMediaFile");
    if (!old || $("#freeZonePickerButtons")) return;
    old.style.display = "none";
    old.removeAttribute("accept");
    const wrap = document.createElement("div");
    wrap.id = "freeZonePickerButtons";
    wrap.style.cssText =
      "display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:10px";
    const types = [
      [tr("adminAuto196"), "image/*"],
      [
        tr("adminAuto197"),
        "video/mp4,video/quicktime,video/x-m4v,video/webm,.mp4,.mov,.m4v,.webm",
      ],
      [
        tr("adminAuto198"),
        "audio/mpeg,audio/mp4,audio/wav,audio/aac,.mp3,.m4a,.wav,.aac",
      ],
    ];
    types.forEach(([label, accept]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "refresh-btn";
      b.textContent = label;
      b.onclick = () => {
        const inp = document.createElement("input");
        inp.type = "file";
        inp.accept = accept;
        inp.style.cssText =
          "position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0";
        document.body.appendChild(inp);
        inp.addEventListener(
          "change",
          () => {
            selectedFile = inp.files?.[0] || null;
            const status = $("#freeZoneUploadStatus");
            if (selectedFile && status)
              status.innerHTML =
                tr("adminAuto199") +
                esc(selectedFile.name) +
                "<br><small>" +
                Math.max(0.01, selectedFile.size / 1048576).toFixed(2) +
                " MB</small></div>";
            inp.remove();
          },
          { once: true },
        );
        inp.click();
      };
      wrap.appendChild(b);
    });
    old.parentNode.insertBefore(wrap, old);
    const hint = document.createElement("div");
    hint.style.cssText = "font-size:12px;color:#667085;margin:-2px 0 10px";
    hint.textContent = tr("adminAuto200");
    wrap.after(hint);
  }
  async function upload() {
    const box = $("#freeZoneUploadStatus"),
      btn = $("#freeZoneUploadBtn"),
      file = selectedFile;
    if (!file) {
      toast(tr("adminAuto201"));
      return;
    }
    const mime = mimeOf(file);
    if (!/^(image|video|audio)\//.test(mime)) {
      toast(tr("adminAuto202"));
      return;
    }
    if (file.size > MAX) {
      toast(tr("adminAuto203"));
      return;
    }
    btn.disabled = true;
    box.innerHTML = tr("adminAuto204");
    try {
      const base64 = await fileToBase64(file);
      const j = await api({
        action: "freezone_upload",
        name: safeName(file.name),
        mime,
        base64,
      });
      box.innerHTML = tr("adminAuto205") + esc(j.url || "") + "</div>";
      selectedFile = null;
      toast(tr("adminAuto206"));
      await loadLibrary();
    } catch (e) {
      box.innerHTML = tr("adminAuto207") + esc(e.message || e) + "</div>";
      toast(tr("adminAuto208"));
    } finally {
      btn.disabled = false;
    }
  }
  function init() {
    buildPicker();
    const b = $("#freeZoneUploadBtn");
    if (b) {
      const clone = b.cloneNode(true);
      b.replaceWith(clone);
      clone.addEventListener("click", upload);
    }
    loadLibrary();
    document
      .querySelector('[data-panel="freezone"]')
      ?.addEventListener("click", () => {
        buildPicker();
        setTimeout(loadLibrary, 0);
      });
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
