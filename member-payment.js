(() => {
  "use strict";
  if (window.__GYX_MEMBER_PAYMENT__) return;
  window.__GYX_MEMBER_PAYMENT__ = 1;
  const db = window.gyxSupabase,
    I = window.GYXI18N;
  if (!db || !I) return;
  const params = new URLSearchParams(location.search);
  let ref = params.get("pay") || "";
  const $ = (id) => document.getElementById(id),
    esc = (v) =>
      String(v ?? "").replace(
        /[&<>"']/g,
        (s) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
          })[s],
      ),
    money = (v) => Number(v || 0).toFixed(2);
  let timer = null;
  const manualCache = new Map();
  const tr = (k) => I.t(k);
  const icons = {
    usdt: "https://cdn.simpleicons.org/tether/26A17B",
    wechat: "https://cdn.jsdelivr.net/npm/simple-icons@16/icons/wechat.svg",
    alipay: "https://cdn.jsdelivr.net/npm/simple-icons@16/icons/alipay.svg",
  };
  function clearTimers() {
    clearInterval(timer);
    timer = null;
  }
  function ensureStyle() {
    if ($("member-payment-style")) return;
    const st = document.createElement("style");
    st.id = "member-payment-style";
    st.textContent =
      '.gyx-pay-ui{color:inherit}.gyx-pay-ui .p{width:min(100%,680px);margin:0 auto;padding:8px 12px calc(24px + env(safe-area-inset-bottom));display:block}.gyx-pay-ui .head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}.gyx-pay-ui .section{padding:0;margin:0 0 10px;border:0;background:transparent}.gyx-pay-ui .amount{font-size:34px;font-weight:950;margin:3px 0 7px}.gyx-pay-ui .network{display:inline-flex;align-items:center;padding:7px 10px;border-radius:999px;background:#eef5ff;font-weight:900}.gyx-pay-ui .wallet{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;margin-top:8px;padding:11px;border:2px solid #1478ff;border-radius:15px;background:#f8fbff}.gyx-pay-ui .wallet code{font-size:18px;font-weight:950;letter-spacing:.2px;word-break:break-all;white-space:normal;line-height:1.45}.gyx-pay-ui button,.gyx-pay-ui a.action{min-height:48px;border:0;border-radius:12px;background:#1478ff;color:#fff;font-weight:900;padding:0 16px;display:flex;align-items:center;justify-content:center;text-decoration:none}.gyx-pay-ui button:disabled{opacity:.55}.gyx-pay-ui input{box-sizing:border-box;width:100%;min-height:52px;border:1px solid var(--line,#d9e2ef);border-radius:12px;padding:0 12px;background:var(--panel,#fff);color:inherit;font:inherit;text-transform:uppercase}.gyx-pay-ui .tip{padding:8px 10px;margin-top:7px;border-radius:12px;background:#fff6e9;color:#915100;font-weight:850;line-height:1.5}.gyx-pay-ui .count{font-size:17px;font-weight:950;color:#d35400;background:#fff4e6;padding:8px 10px;border-radius:10px;white-space:nowrap}.gyx-pay-ui .muted{font-size:13px;opacity:.74;line-height:1.5}.gyx-pay-ui .separator{height:1px;background:var(--line,#d9e2ef);margin:10px 0}.gyx-pay-ui .alt-pay,.payment-method-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:10px}.payment-method-grid{grid-template-columns:repeat(4,minmax(0,1fr));margin-top:0}.gyx-pay-ui .alt-pay a,.payment-method-item{min-height:78px;border:2px solid var(--line,#d9e2ef);border-radius:16px;background:var(--panel,#fff);color:inherit;text-decoration:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;font-weight:900;text-align:center}.gyx-pay-ui .alt-pay a{transition:transform .16s ease,border-color .16s ease,background .16s ease,box-shadow .16s ease}.gyx-pay-ui .alt-pay a:active{transform:scale(.95);border-color:#1478ff;background:#eaf3ff;box-shadow:0 0 0 3px rgba(20,120,255,.18)}.payment-method-item{min-height:100px}.pay-brand-img{width:40px;height:40px;display:block;object-fit:contain}.pay-bank-icon{width:40px;height:40px;display:block}.payment-method-note{margin:12px 0 0;font-size:13px;opacity:.72}.gyx-pay-ui .center{display:flex;flex-direction:column;justify-content:center;text-align:center;gap:8px}.gyx-pay-full{position:fixed;inset:0;z-index:300000;background:var(--bg,#f4f8ff);overflow-y:auto!important;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}.gyx-pay-full .center{min-height:100dvh}html.payment-mode,html.payment-mode body{overflow:hidden!important}html.payment-mode .mobile-bottom-nav,html.payment-mode .site-header{display:none!important}html[data-theme="dark"] .gyx-pay-full{background:#071321}html[data-theme="dark"] .gyx-pay-ui .wallet{background:#0b2137}html[data-theme="dark"] .gyx-pay-ui .network{background:#102a44}html[data-theme="dark"] .gyx-pay-ui input,html[data-theme="dark"] .gyx-pay-ui .alt-pay a,html[data-theme="dark"] .payment-method-item{background:#0d1d2d}@media(max-width:560px){.payment-method-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:430px){.gyx-pay-ui .p{padding:8px 10px calc(22px + env(safe-area-inset-bottom))}.gyx-pay-ui .amount{font-size:32px}.gyx-pay-ui .wallet code{font-size:16px}.gyx-pay-ui .alt-pay a{min-height:76px}}';
    st.textContent +=
      '.payment-method-item[aria-pressed="true"]{border-color:#1478ff!important;box-shadow:0 0 0 3px rgba(20,120,255,.16);background:#eaf3ff!important}.gyx-manual-qr{display:block;width:min(210px,70vw);margin:12px auto;border-radius:14px}.gyx-manual-form{display:grid;gap:9px}.gyx-manual-form label{font-weight:950}.gyx-manual-help{padding:10px 12px;border-radius:12px;background:#eef5ff;color:#23415f;font-size:13px;line-height:1.55;font-weight:750}.gyx-pay-ui .manual-ref{text-transform:none}.gyx-pay-error{padding:12px;border-radius:12px;background:#fff0f1;color:#b42318;font-weight:850}html[data-theme="dark"] .payment-method-item[aria-pressed="true"]{background:#12365a!important}html[data-theme="dark"] .gyx-manual-help{background:#102a44;color:#d9e8f7}';
    document.head.appendChild(st);
  }
  function bankIcon() {
    return '<svg class="pay-bank-icon" viewBox="0 0 64 64" aria-hidden="true"><rect x="5" y="13" width="54" height="38" rx="7" fill="#E21836"/><rect x="9" y="20" width="46" height="7" rx="2" fill="#fff"/><rect x="12" y="35" width="20" height="5" rx="2.5" fill="#fff"/><rect x="37" y="35" width="14" height="5" rx="2.5" fill="#fff" opacity=".82"/></svg>';
  }
  function methodIcon(type) {
    if (type === "bank") return bankIcon();
    return `<img class="pay-brand-img" src="${icons[type]}" alt="${esc(type)}">`;
  }
  function methodCards(orderRef = "", active = "") {
    const enabled = !!String(orderRef || "").trim();
    const card = (type, label) =>
      `<button class="payment-method-item" type="button" data-pay-method="${type}" aria-pressed="${active === type}" ${enabled ? "" : "disabled"}>${methodIcon(type)}<span>${esc(label)}</span></button>`;
    return `<div class="payment-method-grid">${card("usdt", tr("memberPayUsdt"))}${card("wechat", tr("memberPayWechat"))}${card("alipay", tr("memberPayAlipay"))}${card("bank", tr("memberPayBank"))}</div><p class="payment-method-note">${esc(tr("memberPayMethodNote"))}</p>`;
  }
  function mountFull() {
    ensureStyle();
    let h = $("memberPaymentScreen");
    if (h) return h;
    document.documentElement.classList.add("payment-mode");
    h = document.createElement("section");
    h.id = "memberPaymentScreen";
    h.className = "gyx-pay-ui gyx-pay-full";
    document.body.appendChild(h);
    return h;
  }
  function inlineHost() {
    ensureStyle();
    const section = $("paymentMethods");
    if (!section) return null;
    const body = section.querySelector(":scope > .member-fold-body") || section;
    let host = $("memberPaymentInline");
    if (!host) {
      body.innerHTML = "";
      host = document.createElement("div");
      host.id = "memberPaymentInline";
      host.className = "gyx-pay-ui";
      body.appendChild(host);
    }
    return host;
  }
  function title(o) {
    const key = "product." + String(o?.product_id || "") + ".name";
    if (Object.prototype.hasOwnProperty.call(I.resources.zh, key))
      return tr(key);
    return (
      o?.matched_answer_title ||
      o?.product_name ||
      o?.product_id ||
      tr("memberPayDelivery")
    );
  }
  async function fetchOrderByRef(r = ref) {
    const u = await window.gyxGetVerifiedUser?.();
    if (!u) return null;
    let q = db
      .from("orders")
      .select(
        "id,order_no,user_id,product_id,product_name,payable_amount,currency,network,wallet_address,status,txid,matched_answer_title,created_at",
      )
      .eq("user_id", u.id);
    if (r) q = /^\d+$/.test(r) ? q.eq("id", Number(r)) : q.eq("order_no", r);
    else
      q = q
        .eq("status", "pending")
        .order("created_at", { ascending: false })
        .limit(1);
    const { data: data } = r ? await q.maybeSingle() : await q;
    return r ? data || null : (data || [])[0] || null;
  }
  function startCountdown(o, host, full) {
    clearInterval(timer);
    const el = host.querySelector("#payCountdown");
    if (!el) return;
    const base = Date.parse(o.created_at || ""),
      end = (Number.isFinite(base) ? base : Date.now()) + 30 * 60 * 1e3;
    const tick = () => {
      const left = end - Date.now();
      if (left <= 0) {
        el.textContent = tr("memberPayExpired");
        clearInterval(timer);
        timer = null;
        host.querySelector("#submitPay")?.setAttribute("disabled", "disabled");
        host.querySelector("#payTx")?.setAttribute("disabled", "disabled");
        host
          .querySelector("#submitManualPay")
          ?.setAttribute("disabled", "disabled");
        host
          .querySelector("#manualPayRef")
          ?.setAttribute("disabled", "disabled");
        const m = host.querySelector("#payMsg");
        if (m) m.textContent = tr("memberPayTimeout");
        if (full)
          setTimeout(() => window.GYX_PAY.watch(o.order_no || o.id), 1200);
        return;
      }
      const m = Math.floor(left / 6e4),
        s = Math.floor((left % 6e4) / 1e3);
      el.textContent = `${tr("memberPayRemaining")} ${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    };
    tick();
    timer = setInterval(tick, 1e3);
  }
  function paymentMarkup(o) {
    const wallet = o.wallet_address || window.GYX_CONFIG?.wallet || "",
      orderRef = o.order_no || o.id;
    return `<div class="p"><div class="head"><h2 style="margin:6px 0">${esc(tr("memberPayFinish"))}</h2><div id="payCountdown" class="count"></div></div><section class="section"><small>${esc(tr("memberPayDelivery"))}</small><h3 style="margin:5px 0 0">${esc(title(o))}</h3></section><section class="section"><b>${esc(tr("memberPayMethods"))}</b>${methodCards(orderRef, "usdt")}</section><div class="separator"></div><section class="section"><div>${esc(tr("memberPayAmount"))}</div><div class="amount">${esc(money(o.payable_amount))} USDT</div><span class="network">${esc(tr("memberPayUsdt"))}</span><div style="margin-top:13px;font-weight:950;font-size:16px">${esc(tr("memberPayWallet"))}</div><div class="wallet"><code>${esc(wallet)}</code><button id="copyPay" type="button">${esc(tr("memberPayCopy"))}</button></div><div class="tip">${esc(tr("memberPayTip"))}</div></section><div class="separator"></div><section class="section"><label for="payTx" style="font-weight:950">${esc(tr("memberPayTxLabel"))}</label><input id="payTx" maxlength="64" placeholder="${esc(tr("memberPayTxPlaceholder"))}" style="margin-top:8px" value="${esc(o.txid || "")}"><div class="muted" style="margin-top:7px">${esc(tr("memberPayTxHelp"))}</div><button id="submitPay" type="button" style="width:100%;margin-top:10px">${esc(tr("memberPaySubmit"))}</button><div id="payMsg" style="margin-top:8px;font-weight:800"></div></section></div>`;
  }
  function methodName(method) {
    return method === "wechat"
      ? tr("memberPayWechat")
      : method === "alipay"
        ? tr("memberPayAlipay")
        : tr("memberPayBank");
  }
  function manualReferenceHint(method) {
    if (method === "wechat") return tr("memberPayWechatRefHint");
    if (method === "alipay") return tr("memberPayAlipayRefHint");
    return tr("memberPayBankRefHint");
  }
  async function loadManualData(o) {
    const key = String(o.id);
    if (manualCache.has(key)) return manualCache.get(key);
    const [settingsResult, quote] = await Promise.all([
      db
        .from("manual_payment_settings")
        .select("method,account_value,qr_url,is_active")
        .eq("is_active", true)
        .order("method"),
      window
        .gyxInvokeFunction("manual-payment-quote", { order_id: o.id })
        .catch(() => null),
    ]);
    if (
      settingsResult.error ||
      !quote?.ok ||
      !Number.isFinite(Number(quote.quote_amount))
    )
      throw new Error("MANUAL_PAYMENT_DATA_UNAVAILABLE");
    const data = { settings: settingsResult.data || [], quote: quote };
    manualCache.set(key, data);
    return data;
  }
  function manualMarkup(o, method, data) {
    const setting = data.settings.find((x) => x.method === method),
      quote = data.quote,
      orderRef = o.order_no || o.id;
    const account = setting?.account_value || "";
    const paymentBody = setting
      ? `${setting.qr_url ? `<img class="gyx-manual-qr" src="${esc(setting.qr_url)}" alt="${esc(methodName(method))}">` : ""}<div style="font-weight:950;margin-top:12px">${esc(tr("memberPayReceivingAccount"))}</div><div class="wallet"><code>${esc(account)}</code><button id="copyManual" type="button">${esc(tr("memberPayCopy"))}</button></div><div class="separator"></div><div class="gyx-manual-form"><label for="manualPayRef">${esc(tr("memberPayReferenceLabel"))}</label><div class="gyx-manual-help">${esc(tr("memberPayReferenceHelp"))}</div><input id="manualPayRef" class="manual-ref" maxlength="120" placeholder="${esc(manualReferenceHint(method))}"><button id="submitManualPay" type="button">${esc(tr("memberPaySubmit"))}</button><div id="manualPayMsg" style="font-weight:800"></div></div>`
      : `<div class="gyx-pay-error">${esc(tr("memberPayMethodUnconfigured"))}</div>`;
    return `<div class="p"><div class="head"><h2 style="margin:6px 0">${esc(tr("memberPayFinish"))}</h2><div id="payCountdown" class="count"></div></div><section class="section"><small>${esc(tr("memberPayDelivery"))}</small><h3 style="margin:5px 0 0">${esc(title(o))}</h3></section><section class="section"><b>${esc(tr("memberPayMethods"))}</b>${methodCards(orderRef, method)}</section><div class="separator"></div><section class="section"><div>${esc(tr("memberPayCnyAmount"))}</div><div class="amount">¥${Number(quote.quote_amount).toFixed(2)} CNY</div><div class="muted">${esc(tr("memberPayOriginalOrder"))} ${money(quote.base_amount || o.payable_amount)} USDT · 1 USDT ≈ ¥${Number(quote.rate || 0).toFixed(4)}</div><div style="margin-top:12px;font-weight:950">${esc(methodName(method))}</div>${paymentBody}</section></div>`;
  }
  function bindMethodSwitch(host, o, full) {
    host.querySelectorAll("[data-pay-method]").forEach((button) => {
      button.onclick = () =>
        renderMethod(host, o, button.dataset.payMethod || "usdt", full);
    });
  }
  function bindPayment(host, o, full) {
    const wallet = o.wallet_address || window.GYX_CONFIG?.wallet || "",
      cp = host.querySelector("#copyPay"),
      sb = host.querySelector("#submitPay");
    bindMethodSwitch(host, o, full);
    if (cp)
      cp.onclick = async () => {
        try {
          await navigator.clipboard.writeText(wallet);
          cp.textContent = tr("memberPayCopied");
        } catch {
          cp.textContent = tr("memberPayLongCopy");
        }
      };
    if (sb) sb.onclick = () => submit(o, host, full);
    startCountdown(o, host, full);
  }
  function bindManualPayment(host, o, method, setting, full) {
    bindMethodSwitch(host, o, full);
    const cp = host.querySelector("#copyManual"),
      submitButton = host.querySelector("#submitManualPay");
    if (cp)
      cp.onclick = async () => {
        try {
          await navigator.clipboard.writeText(setting?.account_value || "");
          cp.textContent = tr("memberPayCopied");
        } catch {
          cp.textContent = tr("memberPayLongCopy");
        }
      };
    if (submitButton)
      submitButton.onclick = () => submitManual(o, method, host);
    startCountdown(o, host, full);
  }
  async function renderMethod(host, o, method = "usdt", full = true) {
    clearTimers();
    if (method === "usdt") {
      host.innerHTML = paymentMarkup(o);
      bindPayment(host, o, full);
      return;
    }
    host.innerHTML = `<div class="p"><div class="center"><h2>${esc(tr("memberPayLoading"))}</h2></div></div>`;
    try {
      const data = await loadManualData(o);
      host.innerHTML = manualMarkup(o, method, data);
      bindManualPayment(
        host,
        o,
        method,
        data.settings.find((x) => x.method === method),
        full,
      );
    } catch {
      host.innerHTML = `<div class="p"><section class="section"><b>${esc(tr("memberPayMethods"))}</b>${methodCards(o.order_no || o.id, method)}</section><div class="gyx-pay-error">${esc(tr("memberPayManualDataFailed"))}</div></div>`;
      bindMethodSwitch(host, o, full);
    }
  }
  async function renderInline() {
    const host = inlineHost();
    if (!host) return;
    const o = await fetchOrderByRef(null);
    if (!o) {
      host.innerHTML = `<div class="p">${methodCards()}<p class="muted">${esc(tr("memberPayNoActive"))}</p></div>`;
      return;
    }
    const orderRef = String(o.order_no || o.id || "").trim();
    host.innerHTML = `<div class="p">${methodCards(orderRef)}</div>`;
    host.querySelectorAll("[data-pay-method]").forEach((button) => {
      button.onclick = () => {
        try {
          sessionStorage.setItem(
            "gyx_pay_method",
            button.dataset.payMethod || "usdt",
          );
        } catch (e) { window.gyxWarn?.(e); }
        window.GYX_PAY.open(orderRef);
      };
    });
  }
  async function submit(o, host, full) {
    const i = host.querySelector("#payTx"),
      b = host.querySelector("#submitPay"),
      m = host.querySelector("#payMsg"),
      tx = String(i?.value || "")
        .trim()
        .toUpperCase();
    if (!/^[0-9A-F]{64}$/.test(tx)) {
      m.textContent = tr("memberPayTxInvalid");
      return;
    }
    b.disabled = true;
    b.textContent = tr("memberPaySubmitting");
    m.textContent = "";
    try {
      const r = await window.gyxInvokeFunction("submit-payment", {
        order_id: o.id,
        order_no: o.order_no,
        txid: tx,
      });
      try {
        await window.gyxInvokeFunction("notify-payment-status", {
          order_id: o.id,
          order_no: o.order_no,
          txid: tx,
        });
      } catch (e) { window.gyxWarn?.(e); }
      await window.GYX_PAY.watch(o.order_no || o.id);
    } catch {
      m.textContent = tr("memberPaySubmitFailed");
      b.disabled = false;
      b.textContent = tr("memberPaySubmit");
    }
  }
  async function submitManual(o, method, host) {
    const input = host.querySelector("#manualPayRef"),
      button = host.querySelector("#submitManualPay"),
      message = host.querySelector("#manualPayMsg"),
      reference = String(input?.value || "").trim();
    if (reference.length < 3) {
      message.textContent = tr("memberPayReferenceRequired");
      return;
    }
    button.disabled = true;
    button.textContent = tr("memberPaySubmitting");
    message.textContent = "";
    try {
      const result = await window.gyxInvokeFunction("manual-payment-submit", {
        order_id: o.id,
        method: method,
        reference: reference,
      });
      if (!result?.ok) throw new Error(result?.error || "SUBMIT_FAILED");
      await window.GYX_PAY.watch(o.order_no || o.id);
    } catch {
      message.textContent = tr("memberPayManualSubmitFailed");
      button.disabled = false;
      button.textContent = tr("memberPaySubmit");
    }
  }
  async function loadFull() {
    const host = mountFull();
    host.innerHTML = `<div class="p"><div class="center"><h2>${esc(tr("memberPayLoading"))}</h2></div></div>`;
    const u = await window.gyxGetVerifiedUser?.();
    if (!u) {
      location.replace(
        "login.html?next=" + encodeURIComponent("member.html?pay=" + ref),
      );
      return;
    }
    const o = await fetchOrderByRef(ref);
    if (!o) {
      host.innerHTML = `<div class="p"><div class="center"><h2>${esc(tr("memberPayNotFound"))}</h2><a class="action" href="member.html#orders">${esc(tr("memberPayReturnOrders"))}</a></div></div>`;
      return;
    }
    if (o.status === "pending") {
      let initialMethod = "usdt";
      try {
        const saved = sessionStorage.getItem("gyx_pay_method") || "";
        sessionStorage.removeItem("gyx_pay_method");
        if (["usdt", "wechat", "alipay", "bank"].includes(saved))
          initialMethod = saved;
      } catch (e) { window.gyxWarn?.(e); }
      await renderMethod(host, o, initialMethod, true);
      return;
    }
    await watch(o.order_no || o.id);
  }
  function open(orderNo) {
    const orderRef = String(orderNo || "").trim();
    if (!orderRef) return false;
    const target = "member.html?pay=" + encodeURIComponent(orderRef);
    const currentRef = new URLSearchParams(location.search).get("pay") || "";
    const onTarget =
      /\/member\.html$/.test(location.pathname) && currentRef === orderRef;
    if (onTarget) {
      ref = orderRef;
      loadFull();
      return true;
    }
    location.replace(target);
    return true;
  }
  function notifyDownload(orderNo) {
    const orderRef = String(orderNo || "").trim();
    if (!orderRef) return false;
    if (window.GYX_DOWNLOAD?.open) return window.GYX_DOWNLOAD.open(orderRef);
    window.__GYX_PENDING_DOWNLOAD__ = orderRef;
    window.addEventListener(
      "gyx:download-ready",
      () => {
        if (!window.GYX_DOWNLOAD?.open) return;
        delete window.__GYX_PENDING_DOWNLOAD__;
        window.GYX_DOWNLOAD.open(orderRef);
      },
      { once: true },
    );
    return true;
  }
  async function watch(orderNo) {
    const orderRef = String(orderNo || "").trim();
    if (!orderRef) return false;
    const order = await fetchOrderByRef(orderRef);
    if (["paid", "delivered", "completed"].includes(order?.status))
      return notifyDownload(orderRef);
    location.replace("member.html#orders");
    return true;
  }
  async function init() {
    clearTimers();
    if (ref) await loadFull();
    else await renderInline();
  }
  window.GYX_PAY = Object.freeze({ open: open, watch: watch });
  window.addEventListener("gyx:languagechange", init);
  window.addEventListener("pagehide", clearTimers, { once: true });
  document.readyState === "loading"
    ? document.addEventListener("DOMContentLoaded", init, { once: true })
    : init();
})();
