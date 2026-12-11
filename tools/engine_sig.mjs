// 引擎直接跑一局（与界面自动试玩同策略），输出与界面 AUTOTEST 同格式的签名。ui_vs_engine.sh 用。
import { Sim } from "../src/engine/sim.js?v=0.10.0";
import * as Po from "../src/engine/policies.js?v=0.10.0";
import { PARAMS } from "../src/content/params.js?v=0.10.0";
const seed = +process.argv[2], q = new URLSearchParams(process.argv[3] || "");
const dd = q.get("dd") || "D1", ot = q.get("ot") === "1";
const pol = q.get("autopol") === "projfirst" ? new Po.ProjectFirst({ ot }) : new Po.Balanced({ ot });
const s = new Sim(PARAMS[dd], pol, { seed, overtime: ot, weeks: 20 }); s.run();
const sg = [s.talent, s.E.toFixed(2), s.S.toFixed(2), s.Pr.toFixed(2), s.C.toFixed(2), s.M, s.r.zhou, s.r.lin, s.r.chen, s.progress.toFixed(2), s.completed, s.level, s.log.events_handled, Object.keys(s.owned).length, s.dp_week].join(",");
console.log(`ended=${s.ended} weeks=${s.w} level=${s.level}|${sg}`);
