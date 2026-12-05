// 改版本号：node tools/bump_version.mjs 0.8.1 ["一句话说明"]
// 同时改：src/version.js、index.html 与 src/ tools/ tests/ 下所有 import/资源的 ?v= 缓存参数。
import fs from "node:fs";
import path from "node:path";
const [ver, note] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+$/.test(ver || "")) { console.error("用法：node tools/bump_version.mjs 0.8.1 [\"说明\"]"); process.exit(1); }
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const files = ["index.html"];
function walk(d) { for (const f of fs.readdirSync(path.join(root, d))) { const p = path.join(d, f); if (fs.statSync(path.join(root, p)).isDirectory()) walk(p); else if (/\.(js|mjs|css|html)$/.test(f)) files.push(p); } }
["src", "tools", "tests"].forEach(walk);
let n = 0;
for (const f of files) {
  const abs = path.join(root, f), t = fs.readFileSync(abs, "utf8");
  const u = t.replace(/\?v=\d+\.\d+\.\d+/g, () => (n++, "?v=" + ver));
  if (u !== t) fs.writeFileSync(abs, u);
}
const vf = path.join(root, "src/version.js");
let v = fs.readFileSync(vf, "utf8");
v = v.replace(/VERSION_SHORT = "v[\d.]+"/, `VERSION_SHORT = "v${ver}"`)
     .replace(/one-more-career [\d.]+ \/ rules/, `one-more-career ${ver} / rules`);
if (note) v = v.replace(/(rules v[\d.]+) \([^)]*\)/, `$1 (${note.replace(/"/g, "'")})`);
const rl = /RULES = "(v[\d.]+)"/.exec(v);
if (rl) v = v.replace(/rules v[\d.]+/, "rules " + rl[1]);   // 描述串里的规则版本跟 RULES 保持一致
fs.writeFileSync(vf, v);
console.log(`已改为 v${ver}：替换 ${n} 处 ?v=，并更新 src/version.js。记得同步改 RULES（若规则变了）并重跑 npm test。`);
