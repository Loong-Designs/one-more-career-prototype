// 批量模拟器（Node 直接跑 src/engine，规则唯一来源）。口径同旧 prototype-sim/v12_tune.py。
// 用法：node tools/sim.mjs [局数=300] [难度=D1] [--json]
//   例：node tools/sim.mjs 1000        node tools/sim.mjs 300 D2
// 改参数做对比：node tools/sim.mjs 300 D1 --set rent_up_accept=60 --set e_regen=14
import { Sim } from "../src/engine/sim.js?v=0.8.0";
import * as Po from "../src/engine/policies.js?v=0.8.0";
import { PARAMS } from "../src/content/params.js?v=0.8.0";

const args = process.argv.slice(2);
const N = +(args.find((a) => /^\d+$/.test(a)) || 300);
const DD = args.find((a) => /^(D1|D2|off)$/.test(a)) || "D1";
const P = Object.assign({}, PARAMS[DD]);
args.forEach((a, i) => { if (a === "--set") { const [k, v] = args[i + 1].split("="); if (!(k in P)) console.error("警告：参数 " + k + " 不存在（拼写？）"); P[k] = JSON.parse(v); } });

const hard = () => { const p = new Po.Noisy(0.2); p.inner.rest_E = 15; p.inner.rest_S = 72; return p; };  // 近似真人测试者：两成随手点、透支或压力≥72 才休息
const POLS = { "均衡": () => new Po.Balanced(), "均衡+30%随手": () => new Po.Noisy(0.3), "硬扛型": hard, "随机": () => new Po.RandomP() };
const tierE = (e) => (e < 15 ? 0 : e < 30 ? 1 : e < 60 ? 2 : 3), tierS = (s) => (s < 40 ? 0 : s < 60 ? 1 : s < 75 ? 2 : 3);
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const median = (a) => { if (!a.length) return 0; const b = a.slice().sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
const pct = (x) => (100 * x).toFixed(0);

const t0 = Date.now(), rows = [];
let totalWeeks = 0;
for (const [name, mk] of Object.entries(POLS)) {
  const Et = [0, 0, 0, 0], St = [0, 0, 0, 0], qe = [], ql = [], ne = [], nl = [];
  const obs = [], l1 = [], l2 = [], sick = [], minM = [], finM = [], zero = [], tight = [], rent = [], dft = [];
  let late = 0;
  for (let seed = 1; seed <= N; seed++) {
    const s = new Sim(P, mk(), { seed, weeks: 20 });
    let mM = Infinity;
    for (let w = 1; w <= 20; w++) {
      s.w = w; s.start_week();
      const q = s.queue.filter((e) => e.kind !== "review");
      (w <= 8 ? qe : ql).push(q.length); (w <= 8 ? ne : nl).push(q.filter((e) => e.born === w).length);
      s.play_week(); s.end_week(); totalWeeks++;
      Et[tierE(s.E)]++; St[tierS(s.S)]++; mM = Math.min(mM, s.M);
      if (s.check_end()) break;
      s.joy_week(); s.weekend_scene();
    }
    if (!s.ended) s.ended = "window_end";
    if (s.obs_result) obs.push(s.obs_result === "success");
    if (s.level_week[1]) { l1.push(s.level_week[1]); if (s.level_week[1] >= 12) late++; }
    if (s.level_week[2]) l2.push(s.level_week[2]);
    sick.push(s.log.sick_weeks); minM.push(mM); finM.push(s.M); zero.push(s.log.zero_weeks > 0); tight.push(s.log.tight_weeks);
    rent.push(s.log.rent_up || 0); dft.push(s.log.exp_defaulted || 0);
  }
  const tE = Et.reduce((a, b) => a + b), tS = St.reduce((a, b) => a + b), rented = rent.filter((x) => x);
  rows.push({
    name,
    E: `透支${pct(Et[0] / tE)}/疲惫${pct(Et[1] / tE)}/还行${pct(Et[2] / tE)}/充沛${pct(Et[3] / tE)}`,
    S: `轻松${pct(St[0] / tS)}/有点紧${pct(St[1] / tS)}/紧绷${pct(St[2] / tS)}/快撑不住${pct(St[3] / tS)}`,
    q: `待办 前8周${mean(qe).toFixed(2)} 后${mean(ql).toFixed(2)}｜新事 前${mean(ne).toFixed(2)} 后${mean(nl).toFixed(2)} 后期待办≤1件周${pct(ql.filter((k) => k <= 1).length / Math.max(1, ql.length))}%`,
    obs: `观察期通过${(100 * obs.filter(Boolean).length / Math.max(1, obs.length)).toFixed(1)}%`,
    lv: `独立${pct(l1.length / N)}%@${mean(l1).toFixed(1)}周 小主管${pct(l2.length / N)}%@${mean(l2).toFixed(1)}周 晚晋升(≥12周)占${pct(late / N)}% 生病周${mean(sick).toFixed(2)}`,
    money: `期末存款 中位¥${median(finM).toFixed(0)} 均值¥${mean(finM).toFixed(0)}｜最低存款中位¥${median(minM).toFixed(0)}｜存款见底的局${pct(zero.filter(Boolean).length / N)}%｜紧巴周均${mean(tight).toFixed(2)}｜涨租局${pct(rented.length / N)}%(议价占${pct(rented.filter((x) => x < P.rent_up_accept).length / Math.max(1, rented.length))}%)｜开销默认结算/局${mean(dft).toFixed(2)}`,
  });
}
const ms = Date.now() - t0;
if (args.includes("--json")) console.log(JSON.stringify({ dd: DD, n: N, rows, ms }, null, 1));
else {
  console.log(`== ${P.name}  每策略 ${N} 局`);
  for (const r of rows) console.log(` ${r.name.padEnd(8)} 精力[${r.E}] 压力[${r.S}]\n          ${r.q} ${r.obs} ${r.lv}\n          ${r.money}`);
  console.log(`用时 ${ms} ms（${4 * N} 局 / ${totalWeeks} 周，约 ${Math.round((4 * N) / (ms / 1000))} 局/秒）`);
}
