(() => {
  "use strict";
  const db = window.gyxSupabase,
    $ = (s) => document.querySelector(s),
    $$ = (s) => Array.from(document.querySelectorAll(s));
  if (!db) return;
  const nav = $("[data-member-security-nav]") || $('[data-panel="members"]'),
    panel = $("#membersPanel"),
    box = $('[data-table="members"]');
  if (!nav || !panel || !box) return;
  window.GYX_ADMIN_MEMBERS_OWNED = true;
  nav.removeAttribute("data-panel");
  nav.setAttribute("data-admin-members-nav", "1");
  nav.onclick = null;
  const oldRefresh =
    $("[data-member-security-refresh]") || $('[data-refresh="members"]');
  if (oldRefresh) {
    oldRefresh.removeAttribute("data-refresh");
    oldRefresh.setAttribute("data-admin-members-refresh", "1");
  }
  let rows = [];
  const esc = (v) =>
    String(v ?? "—").replace(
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
  const fmt = (v) => {
    if (!v) return "—";
    try {
      return new Date(v).toLocaleString();
    } catch {
      return String(v);
    }
  };
  async function session() {
    const { data } = await db.auth.getSession();
    const s = data?.session;
    if (!s) {
      location.replace("admin-login.html");
      throw new Error("登录已失效");
    }
    return s;
  }
  async function request(url, body) {
    const s = await session();
    const r = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: "Bearer " + s.access_token,
      },
      body: JSON.stringify(body),
    });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401) {
      location.replace("admin-login.html");
      throw new Error("登录已失效");
    }
    if (r.status === 403) throw new Error("无管理员权限");
    if (!r.ok || j.error) throw new Error(j.message || j.error || "请求失败");
    return j;
  }
  const api = (body) =>
    request(
      "https://afzcohtnljnmucrkgcaz.supabase.co/functions/v1/admin-api",
      body,
    );
  const levelApi = (body) =>
    request(
      "https://afzcohtnljnmucrkgcaz.supabase.co/functions/v1/admin-member-level",
      body,
    );
  function style() {
    if ($("#adminMembersStyle")) return;
    const s = document.createElement("style");
    s.id = "adminMembersStyle";
    s.textContent = `
.admin-member-summary{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 10px;margin-bottom:7px;border:1px solid #dce8fb;border-radius:10px;background:#f8fbff}.admin-member-summary strong{font-size:15px}.admin-member-list{display:grid;gap:7px}.admin-member-card{padding:9px;border:1px solid #e2e8f0;border-radius:10px;background:#fff}.admin-member-top{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}.admin-member-email{font-weight:900;font-size:12px;word-break:break-all}.admin-member-name{font-size:11px;color:#475467;margin-top:2px}.admin-member-level{font-size:10px;white-space:nowrap;color:#1767e8}.admin-member-meta{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 8px;margin-top:7px;font-size:10px;color:#667085}.admin-member-meta span{min-width:0;word-break:break-word}.admin-member-meta b{color:#344054}.admin-member-actions{display:flex;gap:4px;flex-wrap:wrap;margin-top:8px}.admin-member-actions button{border:0;border-radius:7px;padding:6px 7px;font-size:9.5px;font-weight:800;background:#edf4ff;color:#1767e8}.admin-member-actions .danger{background:#fff0ee;color:#b42318}.admin-member-actions .level-active{background:#1767e8;color:#fff}@media(max-width:640px){.admin-member-meta{grid-template-columns:1fr 1fr}.admin-member-card{padding:8px}.admin-member-actions button{padding:6px}}
`;
    document.head.appendChild(s);
  }
  function render(data) {
    rows = Array.isArray(data) ? data : [];
    box.className = "";
    box._rows = rows;
    if (!rows.length) {
      box.innerHTML = '<div class="empty">暂无会员资料</div>';
      return;
    }
    box.innerHTML = `<div class="admin-member-summary"><span>会员总数</span><strong>${rows.length}</strong></div><div class="admin-member-list">${rows.map((r, i) => `<article class="admin-member-card"><div class="admin-member-top"><div><div class="admin-member-email">${esc(r.email)}</div><div class="admin-member-name">${esc(r.display_name || "未填写姓名")}</div></div><div class="admin-member-level">Lv.${Number(r.member_level) || 1}</div></div><div class="admin-member-meta"><span><b>电话：</b>${esc(r.phone || "未填写")}</span><span><b>语言：</b>${esc(r.locale || "—")}</span><span><b>IP：</b>${esc(r.ip_address || "—")}</span><span><b>地区：</b>${esc([r.country_code, r.region, r.city].filter(Boolean).join(" / ") || "—")}</span><span><b>设备：</b>${esc([r.device_type, r.browser_name, r.os_name].filter(Boolean).join(" / ") || "—")}</span><span><b>注册：</b>${esc(fmt(r.registered_at))}</span><span><b>最近登录：</b>${esc(fmt(r.last_sign_in_at))}</span><span><b>Telegram：</b>${esc(r.telegram || "—")}</span><span><b>WhatsApp：</b>${esc(r.whatsapp || "—")}</span><span><b>邮箱状态：</b>${r.email_confirmed_at ? "已确认" : "未确认"}</span><span><b>账号状态：</b>${r.banned_until ? "已限制" : "正常"}</span></div><div class="admin-member-actions"><button data-edit="${i}">编辑</button>${[1, 2, 3, 4].map((n) => `<button data-level="${n}" data-i="${i}" class="${Number(r.member_level) === n ? "level-active" : ""}">Lv.${n}</button>`).join("")}<button data-auto="${i}">自动等级</button>${!r.email_confirmed_at ? `<button data-confirm="${i}">确认邮箱</button>` : ""}${r.banned_until ? `<button data-unban="${i}">解除限制</button>` : `<button class="danger" data-ban="${i}">限制</button>`}</div></article>`).join("")}</div>`;
    wire();
  }
  async function load() {
    style();
    box.className = "loading";
    box.textContent = "正在读取会员资料…";
    try {
      const r = await db.rpc("gyx_admin_members_overview", { p_limit: 300 });
      if (r.error) throw r.error;
      render(r.data || []);
    } catch (e) {
      box.className = "empty";
      box.textContent = e?.message || "会员资料读取失败";
    }
  }
  async function edit(r) {
    const display_name = prompt("姓名", r.display_name || "");
    if (display_name === null) return;
    const phone = prompt("电话", r.phone || "");
    if (phone === null) return;
    const locale = prompt("语言", r.locale || "zh-CN");
    if (locale === null) return;
    const telegram = prompt("Telegram", r.telegram || "");
    if (telegram === null) return;
    const wechat = prompt("微信", r.wechat || "");
    if (wechat === null) return;
    const whatsapp = prompt("WhatsApp", r.whatsapp || "");
    if (whatsapp === null) return;
    await api({
      action: "member_action",
      kind: "update_profile",
      user_id: r.user_id,
      profile: {
        display_name,
        phone,
        phone_country_code: r.phone_country_code || null,
        phone_country_name: r.phone_country_name || null,
        locale,
        telegram,
        wechat,
        whatsapp,
      },
    });
    await load();
  }
  async function setLevel(r, n) {
    try {
      await levelApi({ action: "set", user_id: r.user_id, level: n });
      await load();
    } catch (e) {
      alert(e.message);
    }
  }
  async function autoLevel(r) {
    try {
      await levelApi({ action: "auto", user_id: r.user_id });
      await load();
    } catch (e) {
      alert(e.message);
    }
  }
  async function memberAction(r, kind) {
    try {
      if (kind === "confirm_email") {
        if (!confirm("确认该会员邮箱？")) return;
        await api({ action: "member_action", kind, user_id: r.user_id });
      } else if (kind === "ban") {
        const h = prompt("限制小时数", "24");
        if (h === null) return;
        await api({
          action: "member_action",
          kind,
          user_id: r.user_id,
          hours: Number(h) || 24,
        });
      } else if (kind === "unban") {
        if (!confirm("解除该会员限制？")) return;
        await api({ action: "member_action", kind, user_id: r.user_id });
      }
      await load();
    } catch (e) {
      alert(e.message);
    }
  }
  function wire() {
    box
      .querySelectorAll("[data-edit]")
      .forEach((b) => (b.onclick = () => edit(rows[Number(b.dataset.edit)])));
    box
      .querySelectorAll("[data-level]")
      .forEach(
        (b) =>
          (b.onclick = () =>
            setLevel(rows[Number(b.dataset.i)], Number(b.dataset.level))),
      );
    box
      .querySelectorAll("[data-auto]")
      .forEach(
        (b) => (b.onclick = () => autoLevel(rows[Number(b.dataset.auto)])),
      );
    box
      .querySelectorAll("[data-confirm]")
      .forEach(
        (b) =>
          (b.onclick = () =>
            memberAction(rows[Number(b.dataset.confirm)], "confirm_email")),
      );
    box
      .querySelectorAll("[data-ban]")
      .forEach(
        (b) =>
          (b.onclick = () => memberAction(rows[Number(b.dataset.ban)], "ban")),
      );
    box
      .querySelectorAll("[data-unban]")
      .forEach(
        (b) =>
          (b.onclick = () =>
            memberAction(rows[Number(b.dataset.unban)], "unban")),
      );
  }
  function show() {
    $$(".admin-panel-v2").forEach((x) => x.classList.add("hidden"));
    panel.classList.remove("hidden");
    $$(".admin-nav-v2 button").forEach((x) => x.classList.remove("active"));
    nav.classList.add("active");
    try {
      history.replaceState(null, "", "#members");
    } catch (e) { window.gyxWarn?.(e); }
    load();
  }
  nav.addEventListener("click", (e) => {
    e.preventDefault();
    show();
  });
  oldRefresh?.addEventListener("click", (e) => {
    e.preventDefault();
    load();
  });
  document.getElementById("memberLevelAdminBox")?.remove();
  if (location.hash === "#members") show();
})();
