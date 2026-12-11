// 批量模拟器（Node 直接跑 src/engine，规则唯一来源）。口径同旧 prototype-sim/v12_tune.py。
// 用法：node tools/sim.mjs [局数=300] [难度=D1] [--json]
//   例：node tools/sim.mjs 1000        node tools/sim.mjs 300 D2
// 改参数做对比：node tools/sim.mjs 300 D1 --set rent_up_accept=60 --set e_regen=14
import { Sim } from "../src/engine/sim.js?v=0.10.0";
import * as Po from "../src/engine/policies.js?v=0.10.0";
import { PARAMS, V15_OVERRIDE, V16_OVERRIDE, V17_OVERRIDE } from "../src/content/params.js?v=0.10.0";
import { profileParams, MAJORS, COMPANIES } from "../src/content/profile.js?v=0.10.0";

const args = process.argv.slice(2);
const N = +(args.find((a) => /^\d+$/.test(a)) || 300);
const DD = args.find((a) => /^(D1|D2|off)$/.test(a)) || "D1";
const P = Object.assign({}, PARAMS[DD], args.includes("--v15") ? V15_OVERRIDE : args.includes("--v16") ? V16_OVERRIDE : args.includes("--v17") ? V17_OVERRIDE : {});   // --v15 / --v16 / --v17 = 旧规则（0.9.1 / 0.9.2 / 0.9.3）对照
args.forEach((a, i) => { if (a === "--set") { const [k, v] = args[i + 1].split("="); if (!(k in P)) console.error("警告：参数 " + k + " 不存在（拼写？）"); P[k] = JSON.parse(v); } });

// 0.9 开局：--major=cs|math|arts --company=big|startup|stable；--mix = 每局按种子轮换 9 种组合（近似真人各种选法）
const optv = (k) => { const a = args.find((x) => x.startsWith("--" + k + "=")); return a ? a.split("=")[1] : null; };
const MAJ = optv("major") || "cs", COM = optv("company") || "big", MIX = args.includes("--mix");
const MK = Object.keys(MAJORS), CK = Object.keys(COMPANIES);
const profP = (seed) => MIX ? profileParams(P, MK[seed % 3], CK[Math.floor(seed / 3) % 3]) : profileParams(P, MAJ, COM);
const KEEP = process.env.KEEP ? JSON.parse(process.env.KEEP) : undefined;   // 调参用：KEEP='{"keep":2000,"shop_keep":1800}'
const GOAL = +((args.find((a) => a.startsWith("--goal=")) || "").slice(7)) || P.dp_goal || 5000;
const hard = () => { const p = new Po.Noisy(0.2); p.inner.rest_E = 15; p.inner.rest_S = 72; return p; };  // 近似真人测试者：两成随手点、透支或压力≥72 才休息
const POLS = { "均衡": () => new Po.Balanced(KEEP), "均衡+30%随手": () => new Po.Noisy(0.3), "硬扛型": hard, "随机": () => new Po.RandomP(), "爱花钱": () => new Po.Balanced({ keep: 300, shop_keep: 300 }), "攒钱型": () => new Po.Balanced({ keep: 4000, shop_keep: 2500 }), "新手(弱)": () => new Po.Rookie(), "节俭休息": () => new Po.Balanced({ rest_pay: 2500 }), "老手(强)": () => new Po.Veteran(),
  // v1.8：推进迭代只用一种做法（看有没有哪种永远最优）；找人帮忙没人愿意帮时自动退回稳妥
  "只稳妥": () => new Po.Balanced({ pm: "safe" }), "只冒进": () => new Po.Balanced({ pm: "bold" }), "只找人帮": () => new Po.Balanced({ pm: "help" }) };
const tierE = (e) => (e < 15 ? 0 : e < 30 ? 1 : e < 60 ? 2 : 3), tierS = (s) => (s < 40 ? 0 : s < 60 ? 1 : s < 75 ? 2 : 3);
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const median = (a) => { if (!a.length) return 0; const b = a.slice().sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
const pct = (x) => (100 * x).toFixed(0);

const t0 = Date.now(), rows = [];
let totalWeeks = 0;
for (const [name, mk] of Object.entries(POLS)) {
  const Et = [0, 0, 0, 0], St = [0, 0, 0, 0], qe = [], ql = [], ne = [], nl = [];
  const obs = [], l1 = [], l2 = [], sick = [], minM = [], finM = [], zero = [], tight = [], rent = [], dft = [], late9 = [], wsp = [], bought = [], dpHit = [], peakHit = [], dpWk = [], outs = [], shopSp = [];
  let late = 0; const pmT = { safe: 0, bold: 0, help: 0 }; let pmBad = 0, launches = [];
  for (let seed = 1; seed <= N; seed++) {
    const s = new Sim(profP(seed), mk(), { seed, weeks: 20 });
    let mM = Infinity, prevM = P.m_start, peak = 0;
    for (let w = 1; w <= 20; w++) {
      s.w = w; s.start_week();
      const q = s.queue.filter((e) => e.kind !== "review");
      (w <= 8 ? qe : ql).push(q.length); (w <= 8 ? ne : nl).push(q.filter((e) => e.born === w).length);
      s.play_week(); s.end_week(); totalWeeks++;
      Et[tierE(s.E)]++; St[tierS(s.S)]++; mM = Math.min(mM, s.M);
      if (w >= 9) late9.push(s.M - prevM);
      prevM = s.M; peak = Math.max(peak, s.M);
      if (s.check_end()) break;
      s.joy_week(); const mb = s.M; s.weekend_scene(); if (s.M < mb) wsp.push(1);
      prevM = s.M;
    }
    if (!s.ended) s.ended = "window_end";
    if (s.pm_n) { for (const k in pmT) pmT[k] += s.pm_n[k]; pmBad += s.pm_bad; }
    launches.push(s.completed);
    if (s.obs_result) obs.push(s.obs_result === "success");
    if (s.level_week[1]) { l1.push(s.level_week[1]); if (s.level_week[1] >= 12) late++; }
    if (s.level_week[2]) l2.push(s.level_week[2]);
    sick.push(s.log.sick_weeks); minM.push(mM); finM.push(s.M); zero.push(s.log.zero_weeks > 0); tight.push(s.log.tight_weeks);
    bought.push(Object.keys(s.owned || {}).length); shopSp.push(s.log.shop_spent || 0);
    peakHit.push(peak >= GOAL); if (s.dp_week != null) { dpHit.push(1); dpWk.push(s.dp_week); } else dpHit.push(0);
    outs.push(((s.log.weekend || {}).feast || 0) + ((s.log.weekend || {}).trip || 0));
    rent.push(s.log.rent_up || 0); dft.push(s.log.exp_defaulted || 0);
  }
  const q = (a, f) => { const b = a.slice().sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(f * b.length))]; };
  const tE = Et.reduce((a, b) => a + b), tS = St.reduce((a, b) => a + b), rented = rent.filter((x) => x);
  rows.push({
    name,
    E: `透支${pct(Et[0] / tE)}/疲惫${pct(Et[1] / tE)}/还行${pct(Et[2] / tE)}/充沛${pct(Et[3] / tE)}`,
    S: `轻松${pct(St[0] / tS)}/有点紧${pct(St[1] / tS)}/紧绷${pct(St[2] / tS)}/快撑不住${pct(St[3] / tS)}`,
    q: `待办 前8周${mean(qe).toFixed(2)} 后${mean(ql).toFixed(2)}｜新事 前${mean(ne).toFixed(2)} 后${mean(nl).toFixed(2)} 后期待办≤1件周${pct(ql.filter((k) => k <= 1).length / Math.max(1, ql.length))}%`,
    obs: `观察期通过${(100 * obs.filter(Boolean).length / Math.max(1, obs.length)).toFixed(1)}%`,
    lv: `独立${pct(l1.length / N)}%@${mean(l1).toFixed(1)}周 小主管${pct(l2.length / N)}%@${mean(l2).toFixed(1)}周 晚晋升(≥12周)占${pct(late / N)}% 生病周${mean(sick).toFixed(2)}`,
    money2: `期末存款 P10/P50/P90 ¥${q(finM, 0.1).toFixed(0)}/${q(finM, 0.5).toFixed(0)}/${q(finM, 0.9).toFixed(0)}｜后期(第9周起)每周净变化均值¥${mean(late9).toFixed(0)}｜花钱的周末/局${(wsp.length / N).toFixed(2)}（其中吃好的/旅行 ${mean(outs).toFixed(2)}）｜买物品/局${mean(bought).toFixed(2)}（均花¥${mean(shopSp).toFixed(0)}）｜首付目标¥${GOAL}：存款峰值达到${pct(peakHit.filter(Boolean).length / N)}%${P.dp_goal ? `／算攒够${pct(dpHit.reduce((a, b) => a + b, 0) / N)}%@第${dpWk.length ? mean(dpWk).toFixed(1) : '—'}周` : ''}`,
    pm: (() => { const t = pmT.safe + pmT.bold + pmT.help; return t ? `迭代做法 稳妥${pct(pmT.safe / t)}%/冒进${pct(pmT.bold / t)}%/找人帮${pct(pmT.help / t)}%（冒进出岔子${pct(pmBad / Math.max(1, pmT.bold))}%）上线/局${mean(launches).toFixed(2)}` : `上线/局${mean(launches).toFixed(2)}`; })(),
    money: `期末存款 中位¥${median(finM).toFixed(0)} 均值¥${mean(finM).toFixed(0)}｜最低存款中位¥${median(minM).toFixed(0)}｜存款见底的局${pct(zero.filter(Boolean).length / N)}%｜紧巴周均${mean(tight).toFixed(2)}｜涨租局${pct(rented.length / N)}%(议价占${pct(rented.filter((x) => x < P.rent_up_accept).length / Math.max(1, rented.length))}%)｜开销默认结算/局${mean(dft).toFixed(2)}`,
  });
}
const ms = Date.now() - t0;
if (args.includes("--json")) console.log(JSON.stringify({ dd: DD, n: N, rows, ms }, null, 1));
else {
  console.log(`== ${P.name}${P.v18 === false ? "（旧规则对照）" : "（规则 v1.8）"}  每策略 ${N} 局  开局 ${MIX ? "9 种组合轮换" : MAJ + "/" + COM}`);
  for (const r of rows) console.log(` ${r.name.padEnd(8)} 精力[${r.E}] 压力[${r.S}]\n          ${r.q} ${r.obs} ${r.lv}\n          ${r.pm}\n          ${r.money}\n          ${r.money2}`);
  console.log(`用时 ${ms} ms（${4 * N} 局 / ${totalWeeks} 周，约 ${Math.round((Object.keys(POLS).length * N) / (ms / 1000))} 局/秒）`);
}
