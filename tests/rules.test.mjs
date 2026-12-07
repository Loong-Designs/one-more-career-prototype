// v1.4 规则小测：搬家重算房租、花钱选项分档、持久物品、首付。用法：node tests/rules.test.mjs
import assert from "node:assert/strict";
import { Sim } from "../src/engine/sim.js?v=0.9.1";
import * as Po from "../src/engine/policies.js?v=0.9.1";
import { PARAMS } from "../src/content/params.js?v=0.9.1";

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
ok("0.9 存档：中途 dump → JSON → restore 后继续，结果与不中断完全一致（含随机数进度）", () => {
  const step = (s, w) => { s.w = w; s.start_week(); s.play_week(); s.end_week(); const e = s.check_end(); if (!e) { s.joy_week(); s.weekend_scene(); } return e; };
  for (let seed = 1; seed <= 40; seed++) {
    const a = new Sim(PARAMS.D1, new Po.Balanced(), { seed, weeks: 20 }); a.run();
    let b = new Sim(PARAMS.D1, new Po.Balanced(), { seed, weeks: 20 }), w = 1, ended = false;
    for (; w <= 20 && !ended; w++) {
      ended = step(b, w);
      if (w === 6 || w === 13) b = Sim.restore(PARAMS.D1, new Po.Balanced(), JSON.parse(JSON.stringify(b.dump())));
    }
    if (b.ended === null) b.ended = "window_end";
    assert.equal(JSON.stringify(b.snap()), JSON.stringify(a.snap()), "seed " + seed);
    assert.equal(b.ended, a.ended); assert.deepEqual(b.team.map((x) => x.id), a.team.map((x) => x.id));
  }
});
ok("0.9 面试：5 个候选人、每局固定；只能招 2–3 人；招 3 人士气略低", () => {
  const s = mk(7); s.level = 2;
  const c1 = s.candidates().map((x) => x.id), c2 = s.candidates().map((x) => x.id);
  assert.equal(c1.length, 5); assert.deepEqual(c1, c2);
  const s2 = mk(7); s2.level = 2; s2.morale = 60; s2.hire(c1.slice(0, 2));
  const s3 = mk(7); s3.level = 2; s3.morale = 60; s3.hire(c1.slice(0, 3));
  assert.equal(s2.team.length, 2); assert.equal(s3.team.length, 3); assert.ok(s3.team_out > s2.team_out);
  assert.equal(s2.hired, true);
});
console.log(`规则小测 ${n} 项通过`);
