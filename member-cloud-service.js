(() => {
  "use strict";
  const db = window.gyxSupabase,
    I = window.GYXI18N,
    $ = (id) => document.getElementById(id);
  if (!db || !I) return;
  let sessionId = "",
    sending = false;
  const lang = () => I.locale || "zh";
  function makeSession() {
    sessionId = `cloud_${Date.now()}_${
      crypto.randomUUID?.().replace(/-/g, "").slice(0, 8) ||
      Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) =>
        b.toString(16).padStart(2, "0"),
      ).join("")
    }`;
    try {
      sessionStorage.setItem("gyx_cloud_session", sessionId);
    } catch (e) { window.gyxWarn?.(e); }
  }
  function ensureSession() {
    if (sessionId) return;
    try {
      sessionId = sessionStorage.getItem("gyx_cloud_session") || "";
    } catch (e) { window.gyxWarn?.(e); }
    if (!sessionId) makeSession();
  }
  function add(role, text) {
    const list = $("cloudChatList");
    if (!list) return;
    const box = document.createElement("div");
    box.className = `cloud-msg ${role}`;
    const r = document.createElement("div");
    r.className = "cloud-msg-role";
    r.textContent = role === "user" ? I.t("cloudRoleMe") : I.t("cloudRoleBot");
    const b = document.createElement("div");
    b.className = "cloud-msg-body";
    b.textContent = text;
    box.append(r, b);
    list.appendChild(box);
    list.scrollTop = list.scrollHeight;
    return box;
  }
  function setBusy(v) {
    sending = v;
    const b = $("cloudChatSend"),
      input = $("cloudChatInput");
    if (b) b.disabled = v;
    if (input) input.disabled = v;
  }
  function ensureAccessBox() {
    let box = $("cloudAccessBox");
    if (box) return box;
    const list = $("cloudChatList");
    if (!list) return null;
    box = document.createElement("div");
    box.id = "cloudAccessBox";
    box.className = "cloud-access-box";
    box.innerHTML =
      '<h3></h3><p></p><div class="cloud-access-price"><strong>9.99</strong> USDT</div><button id="cloudBuyAccess" class="btn" type="button"></button>';
    box.querySelector("h3").textContent = I.t("cloudAccessTitle");
    box.querySelector("p").textContent = I.t("cloudAccessDesc");
    box.querySelector("button").textContent = I.t("cloudAccessBuy");
    list.insertAdjacentElement("beforebegin", box);
    $("cloudBuyAccess").onclick = () =>
      window.GYX_ORDER?.create("private-cloud-service");
    return box;
  }
  function setAccess(ok) {
    const box = ensureAccessBox(),
      list = $("cloudChatList"),
      toolbar = document.querySelector("#cloudService .cloud-chat-toolbar"),
      form = $("cloudChatForm");
    if (box) box.hidden = ok;
    if (list) list.hidden = !ok;
    if (toolbar) toolbar.hidden = !ok;
    if (form) form.hidden = !ok;
    if (ok && list && !list.children.length)
      add("assistant", I.t("cloudReady"));
  }
  async function checkAccess() {
    try {
      const r = await window.gyxInvokeFunction("member-cloud-chat", {
        action: "access_check",
      });
      const ok = !!r?.access;
      setAccess(ok);
      return ok;
    } catch (e) {
      console.error("cloud access check failed", e);
      setAccess(false);
      return false;
    }
  }
  async function send(message) {
    ensureSession();
    const timer = new Promise((_, reject) =>
      setTimeout(() => reject(new Error("CLOUD_TIMEOUT")), 22000),
    );
    const call = window.gyxInvokeFunction("member-cloud-chat", {
      message,
      session_id: sessionId,
      lang: lang(),
    });
    return await Promise.race([call, timer]);
  }
  async function submit(e) {
    e.preventDefault();
    if (sending) return;
    if (!(await checkAccess())) return;
    const input = $("cloudChatInput"),
      message = input?.value.trim();
    if (!message) return;
    input.value = "";
    add("user", message);
    const loading = add("assistant", I.t("cloudReplying"));
    setBusy(true);
    try {
      const r = await send(message);
      loading?.remove();
      if (r?.error) throw new Error(r.message || r.error);
      add("assistant", r?.reply || r?.message || I.t("cloudNoReply"));
    } catch (err) {
      console.error("cloud chat failed", err);
      loading?.remove();
      const code = String(err?.message || "");
      if (code.includes("CLOUD_ACCESS_REQUIRES_ORDER")) {
        setAccess(false);
        add("assistant", I.t("cloudNeedsOrder"));
      } else
        add(
          "assistant",
          code && code !== "CLOUD_TIMEOUT" ? code : I.t("cloudTimeout"),
        );
    } finally {
      setBusy(false);
      input?.focus();
    }
  }
  async function init() {
    const form = $("cloudChatForm"),
      fresh = $("cloudNewSession");
    if (!form || form.dataset.cloudReady === "1") return;
    form.dataset.cloudReady = "1";
    ensureSession();
    form.addEventListener("submit", submit);
    fresh?.addEventListener("click", () => {
      makeSession();
      $("cloudChatList")?.replaceChildren();
      $("cloudChatInput")?.focus();
    });
    window.addEventListener("gyx:orders-changed", checkAccess);
    window.addEventListener("gyx:cloud-access-changed", checkAccess);
    await checkAccess();
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
