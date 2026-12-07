// 引擎回归对照：9 种策略/难度 × 300 个种子，逐周比较状态哈希（与 0.7.3 引擎 + Python 模拟器最后一次对拍结果相同）。
// 用法：node tests/golden.test.mjs            检查
//       node tests/golden.test.mjs --write    有意改规则/数值后重写对照表（并在 README「规则变更」里记一笔）
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { Sim } from "../src/engine/sim.js?v=0.9.1";
import * as Po from "../src/engine/policies.js?v=0.9.1";
import { PARAMS } from "../src/content/params.js?v=0.9.1";

const FILE = new URL("./golden_v15.json", import.meta.url);
const CASES = [["D1", "balanced"], ["D1", "noisy30"], ["D1", "random"], ["D1", "projfirst"], ["D1", "balanced_ot"], ["D2", "balanced"], ["off", "noisy15"], ["D1", "spender"], ["D1", "saver"]];
const mk = { spender: () => new Po.Balanced({ keep: 300, shop_keep: 300 }), saver: () => new Po.Balanced({ keep: 4000, shop_keep: 2500 }), balanced: () => new Po.Balanced(), noisy30: () => new Po.Noisy(0.3), noisy15: () => new Po.Noisy(0.15),
  random: () => new Po.RandomP(), projfirst: () => new Po.ProjectFirst(), balanced_ot: () => new Po.Balanced({ ot: true }) };
const FIELDS = ["E", "S", "Pr", "C", "M", "progress", "level", "completed", "q", "focus", "sick", "obs", "obs_active", "dd_streak", "housing", "morale", "chen_tag", "chen_block", "talent"];
const h = (x) => createHash("sha1").update(JSON.stringify(x)).digest("hex").slice(0, 10);

export function runCase(dd, pol, seed) {
  const s = new Sim(PARAMS[dd], mk[pol](), { seed, overtime: pol === "balanced_ot", weeks: 20 });
  const wk = [];
  for (let w = 1; w <= 20; w++) {
    s.w = w; s.start_week(); s.play_week(); s.end_week();
    const sn = s.snap();
    wk.push(h([FIELDS.map((f) => sn[f]), sn.r, s.rent_up, s.log.events_handled, Object.keys(s.owned), s.dp_week, s.queue.map((e) => [e.kind, e.did || e.name || e.dtype || "", e.worsened])]));
    if (s.check_end()) break;
    s.joy_week(); s.weekend_scene();
  }
  return { ended: s.ended || "window_end", weeks: wk };
}

const write = process.argv.includes("--write");
const N = 300, t0 = Date.now();
const ref = write ? null : JSON.parse(readFileSync(FILE, "utf8"));
const out = { note: ref ? ref.note : "rules golden per-week hashes", cases: {} };
let bad = 0, weeks = 0, first = null;
for (const [dd, pol] of CASES) for (let seed = 1; seed <= N; seed++) {
  const key = `${dd}|${pol}|${seed}`, r = runCase(dd, pol, seed);
  out.cases[key] = r; weeks += r.weeks.length;
  if (ref) {
    const g = ref.cases[key];
    const i = g ? r.weeks.findIndex((x, k) => x !== g.weeks[k]) : 0;
    if (!g || i >= 0 || g.weeks.length !== r.weeks.length || g.ended !== r.ended) { bad++; if (!first) first = { key, week: i >= 0 ? i + 1 : "len/ended" }; }
  }
}
if (write) { writeFileSync(FILE, JSON.stringify(out)); console.log(`已重写对照表：${Object.keys(out.cases).length} 局`); }
else {
  console.log(`引擎对照：${Object.keys(out.cases).length} 局，${weeks} 周，不一致 ${bad} 局（${Date.now() - t0} ms）`);
  if (first) console.log("首个不一致：", JSON.stringify(first));
  process.exit(bad ? 1 : 0);
}
