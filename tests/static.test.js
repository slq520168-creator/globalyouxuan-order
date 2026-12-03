import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const jsFiles = readdirSync(ROOT).filter((f) => f.endsWith(".js"));
const htmlFiles = readdirSync(ROOT).filter((f) => f.endsWith(".html"));

test("所有前端 JS 通过语法检查", () => {
  for (const f of jsFiles) {
    execFileSync(process.execPath, ["--check", join(ROOT, f)], { stdio: "pipe" });
  }
  assert.ok(jsFiles.length > 50, `JS 文件数异常: ${jsFiles.length}`);
});

test("HTML 引用的脚本/样式全部带内容哈希版本号", () => {
  const bare = [];
  for (const f of htmlFiles) {
    const html = readFileSync(join(ROOT, f), "utf8");
    const refs = [...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))(?:\?[^"]*)?"/g)];
    for (const m of refs) {
      if (!m[0].includes("?v=")) bare.push(`${f} -> ${m[1]}`);
    }
  }
  assert.deepEqual(bare, [], `存在无版本号引用:\n${bare.join("\n")}`);
});

test("Service Worker 预缓存清单与版本号存在", () => {
  const sw = readFileSync(join(ROOT, "sw.js"), "utf8");
  assert.match(sw, /const VERSION = "gyx-sw-[a-f0-9]+"/);
  assert.match(sw, /const PRECACHE = \[/);
  const listed = [...sw.matchAll(/"([^"]+\.(?:js|css|webp))\?v=[a-f0-9]+"/g)].map((m) => m[1]);
  assert.ok(listed.length >= 40, `预缓存条目过少: ${listed.length}`);
  for (const f of listed) assert.ok(existsSync(join(ROOT, f)), `预缓存文件不存在: ${f}`);
});

test("三语词条键集合完全一致", () => {
  const keys = (file) => {
    const src = readFileSync(join(ROOT, file), "utf8");
    const set = new Set();
    for (const m of src.matchAll(/(?:^|[\s,{])([A-Za-z][\w.]{1,40}):\s*"/gm)) {
      if (!["zh", "en", "km"].includes(m[1])) set.add(m[1]);
    }
    return set;
  };
  const zh = keys("i18n.js");
  const en = keys("i18n-en.js");
  const km = keys("i18n-km.js");
  assert.ok(zh.size > 1500, `中文词条数量异常: ${zh.size}`);
  const missingEn = [...zh].filter((k) => !en.has(k));
  const missingKm = [...zh].filter((k) => !km.has(k));
  assert.deepEqual(missingEn, [], `英文缺失 ${missingEn.length} 个键`);
  assert.deepEqual(missingKm, [], `高棉语缺失 ${missingKm.length} 个键`);
});

test("安全响应头齐备且 script-src 不含 unsafe-inline", () => {
  const headers = readFileSync(join(ROOT, "_headers"), "utf8");
  for (const need of [
    "X-Content-Type-Options: nosniff",
    "X-Frame-Options: DENY",
    "strict-origin-when-cross-origin",
    "Strict-Transport-Security",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
  ]) {
    assert.ok(headers.includes(need), `缺少响应头指令: ${need}`);
  }
  const csp = headers.split("\n").find((l) => l.includes("Content-Security-Policy:"));
  assert.ok(csp, "缺少 CSP");
  const scriptSrc = csp.split(";").find((p) => p.trim().startsWith("script-src "));
  assert.ok(!scriptSrc.includes("'unsafe-inline'"), "script-src 仍含 unsafe-inline");
  assert.match(scriptSrc, /'sha256-[A-Za-z0-9+/=]+'/);
});

test("无 eval / new Function / 硬编码服务端密钥", () => {
  const bad = [];
  const secret = /(service_role\s*[:=]\s*['"][A-Za-z0-9._-]{20,}|sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY)/;
  for (const f of jsFiles) {
    const src = readFileSync(join(ROOT, f), "utf8");
    if (/\beval\s*\(/.test(src)) bad.push(`${f}: eval`);
    if (/new\s+Function\s*\(/.test(src)) bad.push(`${f}: new Function`);
    if (secret.test(src)) bad.push(`${f}: 疑似密钥`);
  }
  assert.deepEqual(bad, [], bad.join("\n"));
});

test("收款地址与客服配置保持原值", () => {
  const src = readFileSync(join(ROOT, "supabase-client.js"), "utf8");
  assert.ok(src.includes("TKfQoN7kZirALGYxMkxU4SoqMWJRqXsh7k"), "收款地址被改动");
  assert.ok(src.includes("@qqyousubot"), "客服账号被改动");
  assert.ok(src.includes("USDT-TRC20"), "收款网络被改动");
});