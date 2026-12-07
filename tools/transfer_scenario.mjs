// 新手试玩者式场景：能力强、但观察期没找林总（所以观察期失败 → 调组），之后看能不能晋升。
// 用法：node tools/transfer_scenario.mjs [局数=1000] [--v15]     （--v15 = 旧规则对照）
import { Sim } from "../src/engine/sim.js?v=0.9.2";
import * as Po from "../src/engine/policies.js?v=0.9.2";
import { PARAMS, V15_OVERRIDE } from "../src/content/params.js?v=0.9.2";
import { profileParams } from "../src/content/profile.js?v=0.9.2";
const args = process.argv.slice(2), N = +(args.find((a) => /^\d+$/.test(a)) || 1000), v15 = args.includes("--v15");
const P = Object.assign({}, PARAMS.D1, v15 ? V15_OVERRIDE : {});
// 强玩家：均衡策略，但观察期内从不主动找林总（模拟 tester07 的第一次失败）；失败调组后恢复正常（会找人聊）
function Strong() { Po.Balanced.call(this, { ot: true }); }
Strong.prototype = Object.create(Po.Balanced.prototype);
Strong.prototype.choose = function (s) {
  var a = Po.Balanced.prototype.choose.call(this, s);
  if (s.obs_active && typeof a === "string" && a === "interact:lin") return "project";
  return a;
};
let transferred = 0, lv1 = 0, lv1w16 = 0, lead = 0, wk = [], fin = [], collapsed = 0, hist = {};
for (let seed = 1; seed <= N; seed++) {
  const s = new Sim(profileParams(P, "cs", "big"), new Strong(), { seed, weeks: 20 });
  for (let w = 1; w <= 20; w++) {
    s.w = w; s.start_week(); s.play_week(); s.end_week();
    if (s.check_end()) break;
    s.joy_week(); s.weekend_scene();
  }
  if (s.obs_result !== "fail") continue;
  transferred++;
  if (s.level_week[1]) { lv1++; wk.push(s.level_week[1]); if (s.level_week[1] <= 16) lv1w16++; }
  if (s.level_week[2]) lead++;
  fin.push(s.M);
}
const med = (a) => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; };
console.log((v15 ? "旧规则 v1.5" : "新规则 v1.6") + `：${N} 局里观察期失败调组 ${transferred} 局（${(100 * transferred / N).toFixed(0)}%）`);
console.log(`  调组后：第 16 周前升到独立 ${(100 * lv1w16 / Math.max(1, transferred)).toFixed(0)}%｜整局升到独立 ${(100 * lv1 / Math.max(1, transferred)).toFixed(0)}%（中位第 ${med(wk)} 周）｜升到小组长 ${(100 * lead / Math.max(1, transferred)).toFixed(0)}%｜期末存款中位 ¥${med(fin)}`);
