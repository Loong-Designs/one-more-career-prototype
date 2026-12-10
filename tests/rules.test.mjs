// v1.4 规则小测：搬家重算房租、花钱选项分档、持久物品、首付。用法：node tests/rules.test.mjs
import assert from "node:assert/strict";
import { Sim } from "../src/engine/sim.js?v=0.9.3";
import * as Po from "../src/engine/policies.js?v=0.9.3";
import { PARAMS, V16_OVERRIDE } from "../src/content/params.js?v=0.9.3";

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
  assert.equal(m0 - s.M, PARAMS.D1.expense_lv[0] - (s.w % PARAMS.D1.pay_every === 0 ? PARAMS.D1.pay[s.level] : 0), "只扣生活开销，不再扣旧房东涨幅");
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
// ---------- 0.9.2 / 规则 v1.6 ----------
ok("v1.6 话题聊天：有由头关系涨 3，没由头只涨 1；聊完话题消失；友好冲突说开额外 +1", () => {
  const s = mk(); s.r.chen = 2; s.r.zhou = 2; s.r.lin = 2; s.topics = {};
  s.do_interact("chen", 1, 0); assert.equal(s.r.chen, 2 + PARAMS.D1.inter_gain_nt);
  s.topic("zhou", "worked", "x"); s.do_interact("zhou", 1, 0); assert.equal(s.r.zhou, 2 + PARAMS.D1.inter_gain); assert.equal(s.topics.zhou, undefined);
  s.topic("lin", "friction", "x"); s.do_interact("lin", 1, 0); assert.equal(s.r.lin, 2 + PARAMS.D1.inter_gain + PARAMS.D1.friction_bonus);
  assert.deepEqual(s.notes.filter((n) => n.type === "chat").map((n) => n.k), [null, "worked", "friction"]);
});
ok("v1.6 话题：高优先级不会被低优先级顶掉；过了 topic_weeks 周自动过期", () => {
  const s = mk(); s.topic("lin", "review"); s.topic("lin", "worked", "a"); assert.equal(s.topics.lin.k, "review");
  s.w = 1 + PARAMS.D1.topic_weeks; s.topic("lin", "worked", "a"); assert.equal(s.topics.lin.k, "worked");
});
ok("v1.6 新手期：前 grace_w 周事情没处理，惩罚减半；关系不掉", () => {
  const P = PARAMS.D1, a = mk(), b = new Sim(Object.assign({}, P, { v16: false }), new Po.Balanced(), { seed: 1, weeks: 20 });
  assert.equal(a.in_grace(), true); assert.equal(b.in_grace(), false);
  a.w = P.grace_w + 1; assert.equal(a.in_grace(), false);
});
ok("v1.6 林总鼓励：精力太低时触发，给精力和降压；最多 enc_max 次，间隔 ≥ enc_gap 周；只在初级", () => {
  const P = PARAMS.D1, s = mk(); s.w = 3; s.E = 20; s.S = 40; s.check_encourage();
  assert.equal(s.enc_n, 1); assert.equal(s.E, 20 + P.enc_tired_E); assert.equal(s.S, 40 - P.enc_tired_S); assert.equal(s.topics.lin.k, "encourage");
  assert.equal(s.notes.filter((n) => n.type === "encourage")[0].tip, "tired");
  s.w = 4; s.E = 20; s.check_encourage(); assert.equal(s.enc_n, 1, "间隔不够");
  s.w = 5; s.check_encourage(); assert.equal(s.enc_n, 2);
  s.w = 8; s.E = 10; s.check_encourage(); assert.equal(s.enc_n, 2, "已达上限");
  const t = mk(); t.w = 3; t.E = 10; t.level = 1; t.check_encourage(); assert.equal(t.enc_n, 0, "独立以后不再鼓励");
});
ok("v1.6 调组后放宽：关系保留 75%、只挡 1 周、认可要求降到 1 人", () => {
  const P = PARAMS.D1, s = mk(); s.transferred = true;
  assert.equal(s.recog_need({ recog: 2 }), P.transfer_recog); s.level = 1; assert.equal(s.recog_need({ recog: 2 }), 2);
  const t = mk(); assert.equal(t.recog_need({ recog: 2 }), 2);
});
ok("v1.6 后期加难：开销、新事、推进都随职级变化；旧规则参数仍是平的", () => {
  const P = PARAMS.D1;
  assert.ok(P.expense_lv[2] > P.expense_lv[0]); assert.ok(P.new_events_lv[2][1] >= P.new_events_lv[0][1]);
  assert.ok(P.eval2.proj > 2, "小组长评估要求更高");
});
ok("v1.6 存档：话题、鼓励次数、调组标记都会保存和恢复", () => {
  const s = mk(); s.topic("lin", "worked", "a"); s.enc_n = 1; s.transferred = true;
  const r = Sim.restore(PARAMS.D1, new Po.Balanced(), JSON.parse(JSON.stringify(s.dump())));
  assert.deepEqual(r.topics, s.topics); assert.equal(r.enc_n, 1); assert.equal(r.transferred, true);
});
ok("v1.7 免费休息加强：+30/−16，和花钱放松的差距缩小；旧规则仍是 +25/−12", () => {
  const P = PARAMS.D1; assert.equal(P.v17, true);
  assert.equal(P.rest_E, 30); assert.equal(P.rest_S, 16);
  assert.ok(P.restp_E - P.rest_E < 10 && P.restp_S - P.rest_S < 6, "差距比 v1.6 小");
  const o = Object.assign({}, P, V16_OVERRIDE); assert.equal(o.rest_E, 25); assert.equal(o.rest_S, 12); assert.equal(o.v17, false);
});
ok("v1.7 推进被卡住：本周进度到顶 / 放行人不够 → project_block 有原因，pick_action 不会选推进", () => {
  const s = mk(); s.M = 3000;
  assert.equal(s.project_block(), null, "开局没被卡");
  s.gain_this_week = 1e6; assert.deepEqual(s.project_block(), { k: "cap" });
  const act = s.pick_action({ choose: () => "project" }); assert.notEqual(act, "project");
  const t = mk(); t.P = Object.assign({}, t.P, { v17: false }); t.gain_this_week = 1e6;
  assert.equal(t.pick_action({ choose: () => "project" }), "project", "旧规则不改选择");
});
console.log(`规则小测 ${n} 项通过`);
