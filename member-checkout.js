(() => {
  "use strict";
  const db = window.gyxSupabase,
    I = window.GYXI18N;
  if (!db || !I) return;
  const $ = (id) => document.getElementById(id);
  let currentUser = null,
    currentProduct = null,
    currentMatch = null,
    profile = null,
    products = [];
  const tr = (k) => I.t(k);
  const toast = (text, error = false) => {
    const e = $("toast");
    if (!e) return;
    e.textContent = text;
    e.className = "toast show" + (error ? " error" : "");
    clearTimeout(window.__memberCheckoutToast);
    window.__memberCheckoutToast = setTimeout(
      () => (e.className = "toast"),
      1800,
    );
  };
  function applyLanguage() {
    if (!$("memberOrderModal")) return;
    $("memberCheckoutTitle").textContent = tr("memberCheckoutTitle");
    $("memberCheckoutLead").textContent = tr("memberCheckoutLead");
    document.querySelector('label[for="memberOrderName"]').textContent = tr(
      "memberCheckoutAccountName",
    );
    document.querySelector('label[for="memberOrderPhone"]').textContent = tr(
      "memberCheckoutPhone",
    );
    document.querySelector('label[for="memberOrderEmail"]').textContent = tr(
      "memberCheckoutEmail",
    );
    $("memberCancelOrder").textContent = tr("memberCheckoutCancel");
    if (!$("memberCreateOrder").disabled)
      $("memberCreateOrder").textContent = tr("memberCheckoutCreate");
  }
  function productText(p, match) {
    const nameKey = "product." + p.id + ".name",
      descriptionKey = "product." + p.id + ".description",
      hasName = Object.prototype.hasOwnProperty.call(I.resources.zh, nameKey),
      hasDescription = Object.prototype.hasOwnProperty.call(
        I.resources.zh,
        descriptionKey,
      ),
      localizedMatchTitle =
        I.locale === "zh" ||
        !/[\u3400-\u9fff]/.test(String(match?.answer?.title || "")),
      localizedMatchSummary =
        I.locale === "zh" ||
        !/[\u3400-\u9fff]/.test(String(match?.answer?.answer_summary || ""));
    return [
      match?.answer?.title && localizedMatchTitle
        ? match.answer.title
        : hasName
          ? tr(nameKey)
          : p.product_name || p.id,
      match?.answer?.answer_summary && localizedMatchSummary
        ? match.answer.answer_summary
        : hasDescription
          ? tr(descriptionKey)
          : p.description || "",
    ];
  }
  function setEditable(id, editable) {
    const e = $(id);
    if (!e) return;
    e.readOnly = !editable;
    e.tabIndex = editable ? 0 : -1;
    e.setAttribute("aria-readonly", editable ? "false" : "true");
    e.setAttribute(
      "autocomplete",
      editable ? (id === "memberOrderPhone" ? "tel" : "name") : "off",
    );
  }
  function ensureModal() {
    if ($("memberOrderModal")) {
      applyLanguage();
      return;
    }
    const m = document.createElement("div");
    m.id = "memberOrderModal";
    m.className = "modal";
    m.setAttribute("aria-hidden", "true");
    m.innerHTML = `<div class="modal-card" style="max-height:88vh;overflow:auto"><div class="modal-head"><div><h2 id="memberCheckoutTitle"></h2><p id="memberCheckoutLead"></p></div><button id="memberCloseOrder" class="icon-btn" type="button">✕</button></div><div class="modal-product"><div><h3 id="memberOrderProductName">—</h3><p id="memberOrderProductDescription">—</p></div><div class="modal-price"><span id="memberOrderProductPrice">—</span> <small>USDT</small></div></div><form id="memberOrderForm" class="form-stack"><div class="form-row"><div class="form-group"><label for="memberOrderName"></label><input id="memberOrderName" class="field" type="text" required></div><div class="form-group"><label for="memberOrderPhone"></label><input id="memberOrderPhone" class="field" type="tel" required></div></div><div class="form-group"><label for="memberOrderEmail"></label><input id="memberOrderEmail" class="field" type="email" required readonly tabindex="-1" aria-readonly="true" autocomplete="off"></div><div id="memberOrderMessage" class="form-message"></div><div class="modal-actions"><button id="memberCancelOrder" class="btn btn-secondary" type="button"></button><button id="memberCreateOrder" class="btn" type="submit"></button></div></form></div>`;
    document.body.appendChild(m);
    applyLanguage();
    $("memberCloseOrder").addEventListener("click", close);
    $("memberCancelOrder").addEventListener("click", close);
    $("memberOrderForm").addEventListener("submit", createOrder);
    m.addEventListener("click", (e) => {
      if (e.target === m) close();
    });
  }
  function close() {
    const m = $("memberOrderModal");
    m?.classList.remove("show", "open");
    m?.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    document.body.style.overflow = "";
  }
  function fillProfile() {
    if (!currentUser) return;
    const name = String(
        profile?.display_name || currentUser.user_metadata?.display_name || "",
      ).trim(),
      phone = String(profile?.phone || "").trim();
    $("memberOrderName").value = name;
    $("memberOrderPhone").value = phone;
    $("memberOrderEmail").value = String(currentUser.email || "")
      .trim()
      .toLowerCase();
    setEditable("memberOrderName", !name);
    setEditable("memberOrderPhone", !phone);
  }
  async function refreshCheckoutData() {
    try {
      currentUser = (await window.gyxGetVerifiedUser?.(true)) || null;
    } catch {
      currentUser = null;
    }
    if (!currentUser) return false;
    const [pr, ps] = await Promise.all([
      db
        .from("profiles")
        .select("display_name,phone")
        .eq("user_id", currentUser.id)
        .maybeSingle(),
      db
        .from("products")
        .select("id,product_name,product_price,description,is_active")
        .eq("is_active", true)
        .order("product_price", { ascending: true }),
    ]);
    profile = pr.data || null;
    products = ps.data || [];
    return true;
  }
  async function prewarm() {
    ensureModal();
    await refreshCheckoutData();
  }
  async function open(productId, match = null) {
    ensureModal();
    applyLanguage();
    currentMatch = match;
    if (!products.length || !currentUser) await refreshCheckoutData();
    currentProduct = products.find((p) => p.id === productId) || null;
    if (!currentProduct) {
      await refreshCheckoutData();
      currentProduct = products.find((p) => p.id === productId) || null;
    }
    if (!currentProduct) {
      toast(tr("memberCheckoutUnavailable"), true);
      return false;
    }
    const pt = productText(currentProduct, match);
    $("memberOrderProductName").textContent = pt[0];
    $("memberOrderProductDescription").textContent = pt[1];
    const matchedPrice = Number(currentMatch?.price_usdt);
    $("memberOrderProductPrice").textContent = (
      Number.isFinite(matchedPrice)
        ? matchedPrice
        : Number(currentProduct.product_price || 0)
    ).toFixed(2);
    $("memberOrderMessage").textContent = "";
    $("memberOrderMessage").className = "form-message";
    fillProfile();
    const m = $("memberOrderModal");
    m.classList.add("show", "open");
    m.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    document.body.style.overflow = "hidden";
    return true;
  }
  async function goExistingOrder() {
    if (!currentUser)
      try {
        currentUser = (await window.gyxGetVerifiedUser?.()) || null;
      } catch (e) { window.gyxWarn?.(e); }
    if (!currentUser) return false;
    let q = db
      .from("orders")
      .select("id,order_no,status,product_id,created_at,hidden_by_user")
      .eq("user_id", currentUser.id)
      .eq("hidden_by_user", false)
      .in("status", ["pending", "checking"])
      .order("created_at", { ascending: false })
      .limit(20);
    const r = await q;
    let row =
      (r.data || []).find(
        (x) => !currentProduct?.id || x.product_id === currentProduct.id,
      ) ||
      (r.data || [])[0] ||
      null;
    if (!row) return false;
    const ref = String(row.order_no || row.id || "").trim();
    if (!ref) return false;
    location.href = "member.html?pay=" + encodeURIComponent(ref);
    return true;
  }
  async function createOrder(e) {
    e.preventDefault();
    if (!currentProduct) return;
    const name = $("memberOrderName").value.trim(),
      email = $("memberOrderEmail").value.trim().toLowerCase(),
      phone = $("memberOrderPhone").value.trim(),
      b = $("memberCreateOrder");
    if (!name || !phone || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      $("memberOrderMessage").textContent = tr("memberCheckoutProfileRequired");
      $("memberOrderMessage").className = "form-message show error";
      return;
    }
    b.disabled = true;
    b.textContent = tr("memberCheckoutCreating");
    try {
      const deliveryLocale = I.locale === "zh" ? "zh-CN" : I.locale;
      const input = {
        product_id: currentProduct.id,
        customer_name: name,
        customer_email: email,
        customer_phone: phone,
        delivery_locale: deliveryLocale,
      };
      if (currentProduct.id.startsWith("answer-") && currentMatch) {
        input.answer_id = Number(currentMatch.answer?.id);
        input.customer_question = String(currentMatch.question || "");
        input.selection_path = Array.isArray(currentMatch.selections)
          ? currentMatch.selections
          : [];
        input.answer_tier = String(currentMatch.tier || "");
      } else if (
        currentProduct.id === "knowledge-decision-standard" &&
        currentMatch
      ) {
        input.customer_question = String(currentMatch.question || "");
        input.selection_path = Array.isArray(currentMatch.selections)
          ? currentMatch.selections
          : [];
        input.generated_delivery =
          currentMatch.delivery_package &&
          typeof currentMatch.delivery_package === "object"
            ? currentMatch.delivery_package
            : null;
      } else if (currentProduct.id.startsWith("spare-time-") && currentMatch) {
        input.customer_question = String(
          currentMatch.question || I.source("sparePlanName"),
        );
        input.selection_path = Array.isArray(currentMatch.selections)
          ? currentMatch.selections
          : [];
        input.generated_delivery =
          currentMatch.delivery_package &&
          typeof currentMatch.delivery_package === "object"
            ? currentMatch.delivery_package
            : null;
      } else if (currentProduct.id === "business-growth" && currentMatch) {
        input.case_id = String(currentMatch.case_id || "").trim();
        input.days = Number(currentMatch.days || 0);
        input.price_usdt = Number(currentMatch.price_usdt || 0);
        input.execution_consent = currentMatch.execution_consent === true;
      }
      const r = await window.gyxInvokeFunction("create-order", input);
      if (!r?.order) throw new Error("ORDER_CREATE_FAILED");
      const ref = String(r.order.order_no || r.order.id || "").trim();
      if (!ref) throw new Error("ORDER_REFERENCE_MISSING");
      close();
      location.href = "member.html?pay=" + encodeURIComponent(ref);
    } catch (err) {
      const code = String(err?.code || err?.message || "");
      if (code.includes("OPEN_ORDER_ALREADY_EXISTS") || code.includes("409")) {
        if (await goExistingOrder()) return;
        $("memberOrderMessage").textContent = tr("memberCheckoutExistingOrder");
        $("memberOrderMessage").className = "form-message show error";
        b.disabled = false;
        b.textContent = tr("memberCheckoutCreate");
        return;
      }
      $("memberOrderMessage").textContent = tr("memberCheckoutFailed");
      $("memberOrderMessage").className = "form-message show error";
      b.disabled = false;
      b.textContent = tr("memberCheckoutCreate");
    }
  }
  window.GYX_ORDER = Object.freeze({ create: open });
  window.addEventListener("gyx:languagechange", () => {
    applyLanguage();
    if (currentProduct) {
      const pt = productText(currentProduct, currentMatch);
      $("memberOrderProductName").textContent = pt[0];
      $("memberOrderProductDescription").textContent = pt[1];
    }
  });
  if (document.readyState === "loading")
    document.addEventListener(
      "DOMContentLoaded",
      () => {
        ensureModal();
        prewarm();
      },
      { once: true },
    );
  else {
    ensureModal();
    prewarm();
  }
})();
