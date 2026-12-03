#!/usr/bin/env node
/**
 * 线上冒烟验收：node tools/smoke.mjs [baseUrl]
 * 默认校验 Cloudflare Pages 正式站；逐页检查 200、标题、关键元素与脚本可达性。
 * 不登录、不写数据，只做只读探测。
 */
const BASE = (process.argv[2] || process.env.SMOKE_BASE || "https://globalyouxuan-order.pages.dev").replace(/\/$/, "");

const PAGES = [
  { path: "/", must: ["GlobalYouXuan"] },
  { path: "/shop.html", must: ["GlobalYouXuan", "supabase-client.js"] },
  { path: "/member.html", must: ["GlobalYouXuan"] },
  { path: "/login.html", must: ["authEmail", "authPassword"] },
  { path: "/reset-password.html", must: ["resetPasswordForm"] },
  { path: "/community.html", must: ["GlobalYouXuan"] },
  { path: "/free-zone.html", must: ["GlobalYouXuan"] },
  { path: "/face-translate.html", must: ["GlobalYouXuan"] },
  { path: "/admin.html", must: ["admin"] },
  { path: "/admin-login.html", must: ["admin"] },
];

let failed = 0;
const ok = (m) => console.log(`  ✓ ${m}`);
const bad = (m) => { failed++; console.log(`  ✗ ${m}`); };

async function checkPage({ path, must }) {
  const url = BASE + path;
  let res;
  try {
    res = await fetch(url, { redirect: "follow", headers: { "cache-control": "no-cache" } });
  } catch (e) {
    bad(`${path} 请求失败: ${e.message}`);
    return;
  }
  if (res.status !== 200) { bad(`${path} 状态 ${res.status}`); return; }
  const html = await res.text();
  const missing = must.filter((k) => !html.includes(k));
  if (missing.length) bad(`${path} 缺少标记: ${missing.join(", ")}`);
  else ok(`${path} ${res.status} (${(html.length / 1024).toFixed(0)} KB)`);

  // 抽查页面内本地脚本是否都能取到
  const refs = [...html.matchAll(/<script[^>]+src="([^"]+\.js[^"]*)"/g)].map((m) => m[1]);
  const unique = [...new Set(refs)].slice(0, 8);
  const results = await Promise.all(
    unique.map(async (ref) => {
      const u = new URL(ref, url).href;
      try {
        const r = await fetch(u, { method: "GET", headers: { "cache-control": "no-cache" } });
        return r.ok ? null : `${ref} -> ${r.status}`;
      } catch (e) {
        return `${ref} -> ${e.message}`;
      }
    }),
  );
  const broken = results.filter(Boolean);
  if (broken.length) bad(`${path} 脚本不可达: ${broken.join("; ")}`);
  else ok(`${path} 抽查 ${unique.length} 个脚本均可达`);
}

async function checkHeaders() {
  const res = await fetch(BASE + "/shop.html", { method: "HEAD" });
  const need = ["content-security-policy", "strict-transport-security", "x-frame-options", "x-content-type-options"];
  const missing = need.filter((h) => !res.headers.get(h));
  if (missing.length) bad(`安全响应头缺失: ${missing.join(", ")}`);
  else ok("安全响应头齐全");
  const csp = res.headers.get("content-security-policy") || "";
  if (csp.includes("'unsafe-inline'") && /script-src[^;]*'unsafe-inline'/.test(csp)) bad("CSP script-src 仍含 unsafe-inline");
  else ok("CSP script-src 已无 unsafe-inline");
}

console.log(`冒烟目标: ${BASE}`);
for (const p of PAGES) await checkPage(p);
await checkHeaders();
console.log(failed ? `\n失败 ${failed} 项` : "\n全部通过");
process.exit(failed ? 1 : 0);