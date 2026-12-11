// 引擎回归对照：9 种策略/难度 × 300 个种子，逐周比较状态哈希（与 0.7.3 引擎 + Python 模拟器最后一次对拍结果相同）。
// 用法：node tests/golden.test.mjs            检查
//       node tests/golden.test.mjs --write    有意改规则/数值后重写对照表（并在 README「规则变更」里记一笔）
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { Sim } from "../src/engine/sim.js?v=0.10.0";
import * as Po from "../src/engine/policies.js?v=0.10.0";
import { PARAMS, V15_OVERRIDE, V16_OVERRIDE, V17_OVERRIDE } from "../src/content/params.js?v=0.10.0";

// 0.9.3 / 规则 v1.7：金样重写为 golden_v17.json；旧的 golden_v16.json 用 V16 兼容参数回放；旧的 golden_v15.json 保留，用「V15 兼容参数」（v16:false 等）回放，证明新引擎里旧规则没被改坏。
// 0.10.0 / 规则 v1.8：金样重写为 golden_v18.json；golden_v17.json 用 V17 兼容参数（v18:false）回放。
const FILE = new URL("./golden_v18.json", import.meta.url);
const FILE17 = new URL("./golden_v17.json", import.meta.url);
const FILE16 = new URL("./golden_v16.json", import.meta.url);
const FILE15 = new URL("./golden_v15.json", import.meta.url);
const CASES = [["D1", "balanced"], ["D1", "noisy30"], ["D1", "random"], ["D1", "projfirst"], ["D1", "balanced_ot"], ["D2", "balanced"], ["off", "noisy15"], ["D1", "spender"], ["D1", "saver"]];
const mk = { spender: () => new Po.Balanced({ keep: 300, shop_keep: 300 }), saver: () => new Po.Balanced({ keep: 4000, shop_keep: 2500 }), balanced: () => new Po.Balanced(), noisy30: () => new Po.Noisy(0.3), noisy15: () => new Po.Noisy(0.15),
  random: () => new Po.RandomP(), projfirst: () => new Po.ProjectFirst(), balanced_ot: () => new Po.Balanced({ ot: true }) };
const FIELDS = ["E", "S", "Pr", "C", "M", "progress", "level", "completed", "q", "focus", "sick", "obs", "obs_active", "dd_streak", "housing", "morale", "chen_tag", "chen_block", "talent"];
const h = (x) => createHash("sha1").update(JSON.stringify(x)).digest("hex").slice(0, 10);

export function runCase(dd, pol, seed, compat) {
  const s = new Sim(compat === "v15" ? Object.assign({}, PARAMS[dd], V15_OVERRIDE) : compat === "v16" ? Object.assign({}, PARAMS[dd], V16_OVERRIDE) : compat === "v17" ? Object.assign({}, PARAMS[dd], V17_OVERRIDE) : PARAMS[dd], mk[pol](), { seed, overtime: pol === "balanced_ot", weeks: 20 });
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
function check(file, compat, label) {
  const ref = JSON.parse(readFileSync(file, "utf8"));
  let bad = 0, weeks = 0, first = null, total = 0;
  for (const [dd, pol] of CASES) for (let seed = 1; seed <= N; seed++) {
    const key = `${dd}|${pol}|${seed}`, r = runCase(dd, pol, seed, compat), g = ref.cases[key];
    weeks += r.weeks.length; total++;
    const i = g ? r.weeks.findIndex((x, k) => x !== g.weeks[k]) : 0;
    if (!g || i >= 0 || g.weeks.length !== r.weeks.length || g.ended !== r.ended) { bad++; if (!first) first = { key, week: i >= 0 ? i + 1 : "len/ended" }; }
  }
  console.log(`${label}：${total} 局，${weeks} 周，不一致 ${bad} 局（${Date.now() - t0} ms）`);
  if (first) console.log("首个不一致：", JSON.stringify(first));
  return bad;
}
if (write) {
  const out = { note: "rules v1.8 golden per-week hashes", cases: {} };
  for (const [dd, pol] of CASES) for (let seed = 1; seed <= N; seed++) out.cases[`${dd}|${pol}|${seed}`] = runCase(dd, pol, seed, false);
  writeFileSync(FILE, JSON.stringify(out)); console.log(`已重写对照表：${Object.keys(out.cases).length} 局`);
} else {
  const bad = check(FILE, false, "引擎对照（规则 v1.8）") + check(FILE17, "v17", "旧规则回放（v1.7 兼容参数 vs golden_v17）") + check(FILE16, "v16", "旧规则回放（v1.6 兼容参数 vs golden_v16）") + check(FILE15, "v15", "旧规则回放（v1.5 兼容参数 vs golden_v15）");
  process.exit(bad ? 1 : 0);
}
