/* PWA 安装入口：只在浏览器判定可安装时出现，未安装环境不产生任何界面变化。 */
(() => {
  "use strict";
  if (window.__GYX_PWA__) return;
  window.__GYX_PWA__ = 1;
  let promptEvent = null;
  const standalone =
    matchMedia("(display-mode: standalone)").matches ||
    matchMedia("(display-mode: window-controls-overlay)").matches ||
    navigator.standalone === true;

  function button() {
    let el = document.getElementById("gyxInstallApp");
    if (el) return el;
    el = document.createElement("button");
    el.id = "gyxInstallApp";
    el.type = "button";
    el.className = "gyx-install-app";
    el.textContent = (window.GYXI18N && window.GYXI18N.t("installApp")) || "安装到桌面";
    el.addEventListener("click", async () => {
      if (!promptEvent) return;
      promptEvent.prompt();
      try { await promptEvent.userChoice; } catch (e) { window.gyxWarn?.(e, "pwa-install"); }
      promptEvent = null;
      el.remove();
    });
    document.body.appendChild(el);
    return el;
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    promptEvent = e;
    if (!standalone) button();
  });
  window.addEventListener("appinstalled", () => {
    promptEvent = null;
    document.getElementById("gyxInstallApp")?.remove();
  });
})();
