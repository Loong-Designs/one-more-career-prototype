// v1.4 规则小测：搬家重算房租、花钱选项分档、持久物品、首付。用法：node tests/rules.test.mjs
import assert from "node:assert/strict";
import { Sim } from "../src/engine/sim.js?v=0.8.1";
import * as Po from "../src/engine/policies.js?v=0.8.1";
import { PARAMS } from "../src/content/params.js?v=0.8.1";

const mk = (seed = 1) => { const s = new Sim(PARAMS.D1, new Po.Balanced(), { seed, weeks: 20 }); s.w = 1; s.start_week(); s.begin_play(); return s; };
let n = 0; const ok = (name, f) => { f(); n++; };

ok("搬家后旧房东的涨幅清零，待处理的涨租事件作废", () => {
  const s = mk(); s.M = 3000;
  s.apply_rent("accept"); assert.equal(s.rent_up, 40);
  s.newEv({ kind: "expense", sub: "rent", worsened: false, opp: false, born: 1, name: "房租上涨补差", cost: 0 });
  s.act("housing");
  assert.equal(s.housing, true); assert.equal(s.rent_up, 0);
  assert.equal(s.queue.some((e) => e.sub === "rent"), false);
  s.M = 1000; const m0 = s.M; s.end_week();
  assert.equal(m0 - s.M, PARAMS.D1.expense - (s.w % PARAMS.D1.pay_every === 0 ? PARAMS.D1.pay[s.level] : 0), "只扣生活开销，不再扣旧房东涨幅");
});
ok("先搬家：之后不会再出现涨租事件", () => {
  for (let seed = 1; seed <= 60; seed++) {
    const s = new Sim(PARAMS.D1, new Po.Balanced(), { seed, weeks: 20 }); s.housing = true; s.run();
    assert.equal(s.rent_up, 0, "seed " + seed);
  }
});
ok("花钱选项按职级分档；旅行 1 级起才有", () => {
  const s = mk();
  assert.equal(s.weekend_opt("feast").M, -150); assert.equal(s.weekend_opt("trip"), null);
  s.level = 1; assert.equal(s.weekend_opt("feast").M, -200); assert.equal(s.weekend_opt("trip").M, -650);
  s.level = 2; assert.equal(s.weekend_opt("feast").M, -300); assert.equal(s.weekend_opt("trip").M, -900);
});
ok("钱不够时周末花钱选项退回休息；够就扣钱回精力降压力", () => {
  const s = mk(); s.level = 1; s.M = 100; s.E = 30; s.S = 60;
  assert.equal(s.weekend_scene("trip"), "rest");
  s.M = 2000; s.E = 30; s.S = 60; s.weekend_scene("trip");
  assert.equal(s.M, 1350); assert.equal(s.E, 46); assert.equal(s.S, 34);
});
ok("持久物品：买一次、扣钱、职级门槛、效果生效", () => {
  const s = mk(); s.M = 5000;
  assert.equal(s.buy("phones"), false, "0 级买不了耳机");
  assert.equal(s.buy("kbd"), true); assert.equal(s.buy("kbd"), false, "不能重复买"); assert.equal(s.M, 4700);
  const e0 = s.E; s.do_project(1, 0); assert.equal(e0 - s.E, PARAMS.D1.proj_E - 1 - (s.talent === "结果导向" ? 2 : 0));
  s.level = 1; assert.equal(s.buy("bed"), true); assert.equal(s.sfx("e_regen"), 1); assert.equal(s.sfx("s_regen"), 1);
});
ok("首付：存款到目标就算攒够，之后花掉也不撤销，也不扣钱", () => {
  const s = mk(); s.M = PARAMS.D1.dp_goal; s.check_dp();
  assert.equal(s.dp_week, 1); assert.equal(s.M, PARAMS.D1.dp_goal);
  s.M = 0; s.w = 5; s.check_dp(); assert.equal(s.dp_week, 1);
});
console.log(`规则小测 ${n} 项通过`);
