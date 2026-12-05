/* 界面层（场景 UI）：只做展示与输入；规则全部在 src/engine/sim.js。
 * URL 参数：?ot=1 加班开关  ?dd=D1|D2|off 动态难度  ?debug=1 调试面板  ?seed=N 固定种子  ?font=s|m|l
 *   ?autoplay=1 自动试玩（按「均衡」策略点真实按钮，冒烟测试用；&autopol=random|projfirst 换策略）
 *   ?stopat=N 自动试玩停在第 N 周周报  ?stopweek=N 停在第 N 周开头（&stopmodal=event|interact|personal）  ?speed=ms
 *   ?mocksend=ok|fail 反馈发送自测（不真发）  ?guide=0|1 */
import { VERSION, VERSION_SHORT, RULES } from "../version.js?v=0.8.1";
import * as Eng from "../engine/sim.js?v=0.8.1";
import * as Po from "../engine/policies.js?v=0.8.1";
import { PARAMS } from "../content/params.js?v=0.8.1";
import T from "../content/text_zh.js?v=0.8.1";
import * as Scene from "./scene_svg.js?v=0.8.1";
import { fmt, esc, $, pick, moneyNum, btn, card, p } from "./util.js?v=0.8.1";
import * as Store from "../state/storage.js?v=0.8.1";
import { createFeedback } from "../telemetry/feedback.js?v=0.8.1";

var STORE_RESET = Store.checkVersion(VERSION_SHORT);
var NPCS = Eng.NPCS;
var Q = {}; location.search.replace(/^\?/, "").split("&").forEach(function (kv) { if (!kv) return; var p = kv.split("="); Q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || "1"); });
var DD = (Q.dd && PARAMS[Q.dd]) ? Q.dd : "D1";
var OT = Q.ot === "1", DEBUG = Q.debug === "1", AUTO = Q.autoplay === "1";
var G = null, errors = [];


// ---------- 档位（玩家只看到这些文字） ----------
var tier = {
  E: function (v) { return v >= 60 ? 3 : v >= 30 ? 2 : v >= 15 ? 1 : 0; },
  S: function (v) { return v < 40 ? 0 : v < 60 ? 1 : v < 75 ? 2 : 3; },
  M: function (v) { return v < 20 ? 0 : v < 50 ? 1 : v < 120 ? 2 : 3; },
  P: function (v) { return v < 30 ? 0 : v < 45 ? 1 : v < 60 ? 2 : 3; },
  C: function (v) { return v < 30 ? 0 : v < 45 ? 1 : v < 60 ? 2 : 3; },
  R: function (v) { return v <= -6 ? 0 : v <= -1 ? 1 : v < 4 ? 2 : v < 8 ? 3 : 4; },
  Mo: function (v) { return v < 30 ? 0 : v < 60 ? 1 : 2; }
};
function projName(s, n) { return pick(T.projectNames, n === undefined ? s.completed : n); }
function progText(s) {
  var b = s.blocked_reviewer();
  if (b) return T.progBlocked[b];
  return T.progT[s.progress < 50 ? 0 : s.progress < 90 ? 1 : 2];
}
function vis(s) {
  return { E: T.energyT[tier.E(s.E)], S: T.stressT[tier.S(s.S)], M: moneyNum(s.M), P: T.skillT[tier.P(s.Pr)], C: T.collabT[tier.C(s.C)],
    rel: { zhou: T.relT[tier.R(s.r.zhou)], lin: T.relT[tier.R(s.r.lin)], chen: T.relT[tier.R(s.r.chen)] },
    relI: { zhou: tier.R(s.r.zhou), lin: tier.R(s.r.lin), chen: tier.R(s.r.chen) },
    prog: progText(s), proj: projName(s), level: T.levels[s.level], stage: T.stages[G ? G.stage.idx : 0],
    morale: s.level === 2 ? T.moraleT[tier.Mo(s.morale)] : null, sick: s.sick, housing: s.housing, launches: s.completed };
}
function evLabel(ev) {
  var s = "";
  if (ev.kind === "generic") s = ev.team ? T.ev.team : (ev.did ? T.daily[ev.did].t : (ev.opp ? pick(T.ev.opp, ev.id) : pick(T.ev.generic, ev.id)));
  else if (ev.kind === "review") s = T.ev.review[ev.who];
  else if (ev.kind === "chain") s = T.ev.chain;
  else if (ev.kind === "expense") s = fmt(T.ev.expense, { name: T.ev.expName[ev.name] || ev.name });
  else if (ev.kind === "disturb") s = fmt(T.ev.disturb[ev.dtype], { who: T.npc[ev.who] });
  return s;
}
function npcRole(n) { return n === "chen" && G.sim.w >= 9 ? T.npcRoleChen9 : T.npcRole[n]; }

// ---------- 本地保存日志 ----------
function uiSummary() {
  if (!G || !G.log || !G.log.ui) return;
  G.log.ui.font_now = G.font;
}
function save() { uiSummary(); Store.saveLog(G.log); }
function exportText() {
  if (G && G.modal && G.modal.prev) return JSON.stringify(Store.loadPrevLog() || {}, null, 1);
  uiSummary();
  return JSON.stringify(G.log, null, 1);
}

// ---------- 游戏流程 ----------
function human() {
  return { choices: {},
    chen_choice: function () { return this.choices.chain === "silent" ? null : this.choices.chain; },
    disturb_choice: function (s, ev) { return this.choices[ev.id] || "pass"; },
    expense_choice: function (s, ev) { return this.choices[ev.id] || "skip"; },
    rent_choice: function (s, ev) { return this.choices[ev.id] || "accept"; },
    daily_choice: function (s, ev) { return this.choices[ev.id] || s.avail_opts(ev)[0].id; },
    pick_events: function (s) {
      if (!this.pickedIds) return s.default_pick();
      var ids = this.pickedIds;
      // 0.7.3：按界面显示的顺序（= 引擎默认顺序）处理，避免与引擎随机数顺序不一致
      return s.eventOrder().filter(function (e) { return ids.indexOf(e.id) >= 0; });
    },
    weekendPick: null,
    weekend_choice: function () { return this.weekendPick || "rest"; } };
}
function newGame() {
  var seed = Q.seed ? parseInt(Q.seed, 10) : (Math.floor(Math.random() * 1e9) + 1);
  var h = human();
  var sim = new Eng.Sim(PARAMS[DD], h, { seed: seed, weeks: 20 });
  G = { sim: sim, human: h, phase: "intro", modal: null, feedback: [], ms: {}, stage: { idx: 0, pts: 0, level: 0 },
    lastVis: null, log: { meta: { game: "再上一次班", version: VERSION, rules: RULES, seed: seed, dd: DD, overtime_switch: OT, talent: sim.talent,
      started: new Date().toString(), ua: navigator.userAgent, screen: screen.width + "x" + screen.height }, weeks: [], end: null } };
  G.lastVis = vis(sim);
  initUi();
  save();
}
function beginWeek() {
  var s = G.sim;
  s.next_week();
  G.phase = "week"; G.feedback = []; G.modal = null; G.focus = null; G.ceremony = false;
  G.weekStartedAt = Date.now(); G.weekFirstTap = {};
  G.startNotes = s.notes.slice(); G.startNotesN = s.notes.length;
  G.weekLog = { w: s.w, focus: s.focus, ap: s.ap_this_week, crisis_cut: !!s.crisis_last, overtime: false,
    start_notes: G.startNotes.map(noteKey), new_events: s.queue.map(function (e) { return evLabel(e) + (e.worsened ? "[恶化]" : ""); }),
    actions: [], visible_start: vis(s), hidden_start: s.snap() };
}
function noteKey(n) { return n.type + (n.who ? ":" + n.who : "") + (n.t ? ":" + n.t : "") + (n.to ? ":" + n.to : ""); }
function chenTag() { return (G && G.sim && G.sim.chen_tag) || "none"; }
function noteStoryText(n) {
  if (n.type === "chen_w6") return (T.notes.chen_w6 || {})[n.tag] || null;
  if (n.type === "chen_promoted") {
    var o = T.notes.chen_promoted, tag = n.tag || chenTag();
    return (o && typeof o === "object") ? (o[tag] || o.none) : o;
  }
  if (n.type === "obs_start") return T.obsIntro || T.notes.obs_start;
  var t = T.notes[n.type];
  return typeof t === "string" ? t : null;
}
function eventFeedback(x, ev, choices) {
  if (ev.kind === "chain") {
    var ch = x.choice || (choices && choices.chain) || "silent";
    return (T.fb.chain && T.fb.chain[ch]) || T.fb.chain.silent;
  }
  if (ev.worsened) return fmt(T.fb.worsenHandle, { e: evLabel(ev) });
  if (ev.kind === "generic" && ev.did && x.opt) {
    var d = T.daily[ev.did];
    return fmt(T.fb.dailyPick, { t: d.t, o: d.o[x.opt][0] });
  }
  if (ev.kind === "review") return fmt(T.fb.reviewHandle, { e: evLabel(ev), n: T.npc[ev.who] });
  if (ev.kind === "expense" && ev.sub === "rent") return fmt(x.choice === "haggle" ? T.fb.rentHaggle : T.fb.rentAccept, { m: moneyNum(G.sim.rent_up) });
  if (ev.kind === "expense") return fmt(x.choice === "pay" ? T.fb.expensePay : T.fb.expenseSkip, { e: evLabel(ev) });
  if (ev.kind === "disturb") {
    if (x.choice === "take") return fmt(T.fb.disturbTake, { e: evLabel(ev) });
    if (x.choice === "pass") return fmt(T.fb.disturbPass, { e: evLabel(ev) });
  }
  return fmt(T.fb.eventOne, { e: evLabel(ev) });
}
var STORY_NOTES = { chen_w6: 1, chen_promoted: 1, chen_bonus: 1, chen_block: 1, chen_fixed: 1 };

function doAction(a, choices) {
  var s = G.sim, pre = { progress: s.progress, completed: s.completed, nl: s.notes.length };
  G.human.pickedIds = (a === "event" && choices && choices.__pick) ? choices.__pick.slice() : null;
  var takenEv = a === "event" ? s.peekEvents() : null;
  var taken = takenEv ? takenEv.map(function (e) { return { id: e.id, kind: e.kind, label: evLabel(e), worsened: e.worsened, did: e.did || null }; }) : null;
  var offeredBefore = a === "event" ? s.eventOrder().slice() : null;
  if (choices) G.human.choices = choices;
  s.spend(a);
  var fb = [], newNotes = s.notes.slice(pre.nl), kind = a.split(":")[0];
  if (kind === "project" || (kind === "manage" && s.level < 2)) {
    if (s.completed > pre.completed) fb.push(fmt(T.fb.launch, { p: projName(s, pre.completed) }));
    else if (s.progress > pre.progress + 1e-9) fb.push(fmt(T.fb.project, { p: projName(s) }));
    else if (s.blocked_reviewer()) fb.push(fmt(T.blockTitle + "：" + T.block[s.blocked_reviewer()], { rel: vis(s).rel[s.blocked_reviewer()] }));
    else fb.push(s.dd_cap_mult < 1 ? T.capLeave : T.capHit);
  } else if (kind === "event") {
    newNotes.filter(function (x) { return x.type === "handled"; }).forEach(function (x) {
      var ev = x.ev, line = eventFeedback(x, ev, choices);
      if (line) fb.push(line);
      if (ev.kind === "generic" && ev.did && x.opt) {
        if (x.tal && x.tal.length) {
          var tn = T.talNote[s.talent] || {}, tline = null;
          ["no", "help", "unlock", "fx"].forEach(function (k) { if (!tline && x.tal.indexOf(k) >= 0 && tn[k]) tline = tn[k]; });
          if (tline) fb.push("（" + s.talent + "）" + tline);
        }
        if (x.risk === true) fb.push(T.fb.riskGood); else if (x.risk === false) fb.push(T.fb.riskBad);
        var tl = taken.filter(function (t) { return t.id === ev.id; })[0]; if (tl) { tl.picked = x.opt; tl.tal = x.tal || []; tl.risk = x.risk; }
      }
    });
  } else if (kind === "interact") {
    var n = a.split(":")[1];
    fb.push(fmt(T.fb.interact, { n: T.npc[n] }));
    newNotes.forEach(function (x) { if (x.type === "story" && T.story[x.id]) fb.push(T.story[x.id]); });
    newNotes.forEach(function (x) { if (x.type === "chen_try") fb.push(T.fb.chenTry); if (x.type === "chen_fixed") fb.push(T.fb.chenFixed); if (x.type === "obs_lowered") fb.push(T.notes.obs_lowered); if (x.type === "obs_mentor") fb.push(T.notes.obs_mentor); });
  } else if (kind === "manage") fb.push(T.fb.manage);
  else if (kind === "rest") fb.push(T.fb.rest);
  else if (kind === "rest+") fb.push(T.fb.restp);
  else if (kind === "treat") fb.push(T.fb.treat);
  else if (kind === "housing") fb.push(T.fb.housing);
  newNotes.forEach(function (x) { if (x.type === "recovered") fb.push(T.notes.recovered); if (x.type === "launch" && kind !== "project") fb.push(fmt(T.notes.launch, { p: projName(s, x.n - 1) })); });
  G.feedback = G.feedback.concat(fb);
  var act = { a: a, choices: choices || null, events: taken, feedback: fb, hidden_after: s.snap() };
  if (a === "event") {
    act.offered = (offeredBefore || []).length;
    act.selected = (taken || []).map(function (t) { return t.label; });
    act.offered_list = (offeredBefore || []).map(function (e) { return evLabel(e); });
  }
  G.weekLog.actions.push(act);
  G.human.pickedIds = null;
  G.modal = null; G.focus = null; save(); render();
}
function takeOvertime() { G.sim.take_overtime(); G.weekLog.overtime = true; G.weekLog.ap += 1; save(); render(); }

function startCeremony() {
  if (AUTO || G.ceremony) { endWeek(); return; }
  G.ceremony = true; G.focus = null; G.modal = null;
  render();
  setTimeout(function () { G.ceremony = false; endWeek(); }, 750);
}

function endWeek() {

  var s = G.sim;
  var nlStart = s.notes.length;
  var ended = s.finish_week();
  var v = vis(s), prev = G.lastVis;
  // 小阶段（只用于展示）：上线 ×30 + 关系升档 ×10 + 状态健康周 ×3；晋升后重置
  if (G.stage.level !== s.level) G.stage = { idx: 0, pts: 0, level: s.level };
  var ups = 0; NPCS.forEach(function (n) { if (v.relI[n] > prev.relI[n]) ups++; });
  var launches = s.notes.filter(function (x) { return x.type === "launch"; }).length;
  var oldIdx = G.stage.idx;
  G.stage.pts += 30 * launches + 10 * ups + ((s.E >= 30 && s.S < 60 && !s.sick) ? 3 : 0);
  G.stage.idx = G.stage.pts < 30 ? 0 : G.stage.pts < 70 ? 1 : 2;
  v.stage = T.stages[G.stage.idx];
  var rep = buildReport(prev, v, s, G.stage.idx > oldIdx);
  G.bankHist = G.bankHist || []; (s.money_log || []).forEach(function (it) { if (it.d) G.bankHist.push({ w: s.w, k: it.k, d: it.d }); });
  G.report = rep; G.ended = ended; G.phase = "report";
  G.weekLog.week_actions = Object.assign({}, s.week_ap); G.weekLog.ap_unused = s.ap_left;
  G.weekLog.notes = s.notes.map(noteKey); G.weekLog.visible_end = v; G.weekLog.hidden_end = s.snap();
  G.weekLog.report = rep.lines.concat(rep.ms).concat(rep.hints); G.weekLog.stage_pts = G.stage.pts;
  G.log.weeks.push(G.weekLog);
  if (ended) G.log.end = { ended: s.ended, week: s.w, level: s.level, level_weeks: s.level_week, completed: s.completed, obs: s.obs_result, chen: s.chen_tag, housing: s.housing, owned: Object.keys(s.owned), dp_week: s.dp_week, final_visible: v, final_hidden: s.snap(), finished: new Date().toString() };
  G.lastVis = v; save(); render();
}

function buildReport(a, b, s, stageUp) {
  var L = [], ms = [], hints = [];
  var wa = s.week_ap, parts = [];
  ["project", "event", "interact", "manage", "rest", "treat", "housing"].forEach(function (k) { if (wa[k]) parts.push(T.actName[k] + (wa[k] > 1 ? (T.times[wa[k]] || "") : "")); });
  L.push(parts.length ? fmt(T.repActs, { list: parts.join("、") }) : T.repNoAct);
  var seen = {};
  s.notes.forEach(function (n, i) {
    var isStart = i < (G.startNotesN || 0);
    if (isStart && !STORY_NOTES[n.type]) return;
    var k = noteKey(n), txt = null;
    if (n.type === "handled" || n.type === "chen_try" || n.type === "obs_lowered" || n.type === "obs_mentor") return;
    if (n.type === "payday") return; // 金额并入下面的「存款」一行
    if (n.type === "launch") txt = fmt(T.notes.launch, { p: projName(s, n.n - 1) });
    else if (n.type === "worsen" && s.notes.some(function (x) { return (x.type === "left_soft" || x.type === "left_dl") && x.ev === n.ev; })) txt = null;
    else if (n.type === "worsen") {
      var e = evLabel(n.ev);
      txt = n.t === "dd" ? fmt(T.notes.worsenDD, { e: e, n: T.npc[n.ev.who] }) : n.t === "S" ? fmt(T.notes.worsenS, { e: e }) : n.t === "rel" ? fmt(T.notes.worsenRel, { e: e, n: T.npc[n.who] }) : fmt(T.notes.worsenProg, { e: e });
      k += n.ev.id;
    } else if (n.type === "decay") txt = fmt(T.notes.decay, { n: T.npc[n.who] });
    else if (n.type === "left_soft" || n.type === "left_dl") {
      var le = evLabel(n.ev);
      if (n.type === "left_dl") txt = n.who ? fmt(T.leftDlWho, { e: le, n: T.npc[n.who] }) : fmt(T.leftDl, { e: le });
      else if (n.team && !n.crisis) txt = T.notes.team_left;
      else txt = n.who ? fmt(T.leftSoftWho, { e: le, n: T.npc[n.who] }) : fmt(T.leftSoft, { e: le });
      k += n.ev.id;
    } else if (n.type === "joy" || n.type === "story" || n.type === "weekend" || n.type === "rent_set" || n.type === "bought") txt = null;
    else if (n.type === "rent_default") txt = fmt(T.notes.rent_default, { m: moneyNum(n.amount) });
    else if (n.type === "exp_default") { txt = fmt(T.notes.exp_default, { e: evLabel(n.ev) }); k += n.ev.id; }
    else if (n.type === "luck_save") {
      var ls = (n.ev && n.ev.kind === "expense" && T.notes.luck_save_expense) ? T.notes.luck_save_expense : T.notes.luck_save;
      txt = fmt(ls, { e: evLabel(n.ev) }); k += n.ev.id;
    }
    else if (n.type === "chen_w6" || n.type === "chen_promoted") txt = noteStoryText(n);
    else if (n.type === "promote") txt = n.to === 1 ? T.notes.promote1 : T.notes.promote2;
    else if (n.type === "eval_miss") txt = evalMissText(s, n.to === 2 ? s.P.eval2 : s.P.eval1);
    else if (n.type === "recovered") txt = T.notes.recovered;
    else txt = (typeof T.notes[n.type] === "string") ? T.notes[n.type] : noteStoryText(n);
    if (txt && !seen[k]) { seen[k] = 1; L.push(txt); }
  });
  var eEnd = tier.E(s.E);
  if (a.prog !== b.prog && s.notes.slice(G.startNotesN || 0).every(function (n) { return n.type !== "launch"; })) L.push(fmt(T.repProg, { p: b.proj, a: a.prog, b: b.prog }));
  NPCS.forEach(function (n) { if (a.rel[n] !== b.rel[n]) L.push(fmt(T.repRel, { n: T.npc[n], a: a.rel[n], b: b.rel[n] })); });
  if (a.E !== b.E) L.push(fmt(T.repE, { a: a.E, b: b.E }));
  if (a.S !== b.S) L.push(fmt(T.repS, { a: a.S, b: b.S }));
  if (G.weekLog.hidden_start.M !== undefined) {
    var m0 = G.weekLog.hidden_start.M, m1 = s.M, parts2 = [];
    var log = (s.money_log || []).slice();
    var LAB = T.moneyFlow;
    log.forEach(function (it) {
      var k = it.k, d = it.d, abs = moneyNum(Math.abs(d)), line = null;
      if (k === "pay") line = fmt(LAB.pay, { m: moneyNum(d) });
      else if (k === "living") line = fmt(LAB.living, { m: abs });
      else if (k === "rent") line = fmt(LAB.rent, { m: abs });
      else if (k === "restp") line = fmt(LAB.restp, { m: abs });
      else if (k === "housing") line = fmt(LAB.housing, { m: abs });
      else if (k === "shop") line = fmt(LAB.shop, { m: abs });
      else if (k === "treat") line = fmt(LAB.treat, { m: abs });
      else if (k === "expense") line = fmt(LAB.expense, { m: abs });
      else if (k === "transfer") line = fmt(LAB.transfer, { m: abs });
      else if (k === "shortfall") line = fmt(LAB.shortfall, { m: abs });
      else if (k === "promo_pay") line = fmt(LAB.promo_pay, { m: moneyNum(d) });
      else if (k === "fx") line = fmt(d < 0 ? LAB.fxOut : LAB.fxIn, { m: abs });
      else line = fmt(d < 0 ? LAB.fxOut : LAB.fxIn, { m: abs });
      if (line) parts2.push(line);
    });
    L.push(fmt(LAB.line, { a: moneyNum(m0), b: moneyNum(m1), list: parts2.join("，") }));
  } else if (a.M !== b.M) L.push(fmt(T.repM, { a: a.M, b: b.M }));
  if (a.P !== b.P) L.push(fmt(T.repSkill, { b: b.P }));
  if (a.C !== b.C) L.push(fmt(T.repCollab, { b: b.C }));
  if (stageUp) L.push(fmt(T.repStage, { s: T.stages[G.stage.idx], h: T.stageHint[G.stage.idx] }));
  // 里程碑
  function M(key, cond) { if (cond && !G.ms[key]) { G.ms[key] = s.w; ms.push(T.ms[key]); } }
  M("first_launch", s.completed >= 1); M("recog1", s.recog_count() >= 1); M("recog2", s.recog_count() >= 2);
  M("promote1", s.level >= 1); M("promote2", s.level >= 2); M("obs_success", s.obs_result === "success");
  M("chen_fixed", s.chen_fixed); M("housing", s.housing); M("dp", s.dp_week !== null);
  // 下周提示
  var b2 = s.blocked_reviewer();
  if (b2) hints.push(fmt(T.hints.block, { n: T.npc[b2] }));
  if (s.sick) hints.push(T.hints.sick);
  if (s.E < 15) hints.push(T.hints.exhausted || T.hints.tired);
  else if (s.E < 30) hints.push(T.hints.tired);
  if (s.S >= 60) hints.push(T.hints.stressed);
  if (s.worsened_count() >= 2) hints.push(T.hints.pile);
  if (s.obs_enabled) {
    if (s.w === 3) L.push(T.obsFore.w3_end);
    if (s.w === 4) L.push(T.obsFore.w4_end);
    if (s.w === 5) { L.push(T.obsFore.w5_report); if (s.queue.length >= 2) L.push(T.obsFore.w5_pile); }
  }
  if (T.energyLife) {
    var band = eEnd === 0 ? "zero" : eEnd === 1 ? "low" : "ok";
    var pool = T.energyLife[band];
    var li = s.w % pool.length;
    if (G.lastEnergyLine === pool[li] && pool.length > 1) li = (li + 1) % pool.length;
    G.lastEnergyLine = pool[li];
    L.push(pool[li]);
    if (band !== "ok") {
      G.tiredStreak = (G.tiredStreak || 0) + 1;
      if (G.tiredStreak === 2) L.push(pick(T.energyCare, s.w));
    } else G.tiredStreak = 0;
  }
  if (s.M < (s.P.broke_M != null ? s.P.broke_M : s.msc(20))) hints.push(T.hints.broke);
  if (s.level === 2 && s.morale < 60) hints.push(T.hints.morale);
  return { lines: L, ms: ms, hints: hints };
}
function recogMissLine(s) {
  var need = s.P.gate_need, who = NPCS.filter(function (n) { return s.r[n] < need; });
  var lin = who.indexOf("lin") >= 0;
  var others = who.filter(function (n) { return n !== "lin"; });
  var list = others.map(function (n) { return T.npc[n]; }).join("、");
  var M = T.notes.missing;
  if (lin && others.length) return fmt(M.recogLinAndOthers, { list: list });
  if (lin) return M.recogLin;
  if (others.length === 1) return fmt(M.recogWho, { n: list });
  if (others.length > 1) return fmt(M.recogWhos, { list: list });
  return M.recog;
}
function evalMissText(s, e) {
  var m = [];
  if (s.completed < e.proj) m.push(T.notes.missing.proj);
  if (s.recog_count() < e.recog) m.push(recogMissLine(s));
  if (s.Pr < e.P) m.push(T.notes.missing.P);
  if (s.C < e.C) m.push(T.notes.missing.C);
  if (s.S >= e.S) m.push(T.notes.missing.S);
  return fmt(T.notes.eval_miss, { list: m.join("；") });
}

// ---------- 渲染 ----------

// ---------- 0.7 场景界面（只改展示，不改规则） ----------
function savePrefs() { Store.savePrefs({ font: G.font }); }
function uiLog() {
  if (!G.log.ui) G.log.ui = { taps: [], first_tap: [], guide: { shown: false, skipped: false, completed: false }, longpress_list: 0, todo_button: 0, font: [], end_confirms: [], energy_tips: 0, sends: [] };
  return G.log.ui;
}
function nowMs() { return Date.now(); }
function initUi() {
  var pref = Store.loadPrefs();
  G.font = (Q.font === "s" || Q.font === "l" || Q.font === "m") ? Q.font : (pref.font || "m");
  G.focus = null; G.phoneTab = "chat"; G.ceremony = false; G.guideStep = 0; G.guideOn = false;
  G.weekStartedAt = nowMs(); G.weekFirstTap = {};
  uiLog();
  applyBodyUi();
}
function applyBodyUi() {
  var b = document.body;
  b.classList.toggle("scene-on", G.phase !== "intro" && G.phase !== "end");
  b.classList.remove("fs-s", "fs-m", "fs-l");
  b.classList.add("fs-" + (G.font || "m"));
}
function setFont(f) {
  if (["s", "m", "l"].indexOf(f) < 0) return;
  G.font = f;
  uiLog().font.push({ t: nowMs(), size: f, w: G.sim ? G.sim.w : 0 });
  savePrefs();
  applyBodyUi();
}
function noteTap(obj) {
  var u = uiLog();
  var t = nowMs();
  var w = G.sim ? G.sim.w : 0;
  u.taps.push({ t: t, w: w, obj: obj, phase: G.phase });
  if (!G.weekFirstTap) G.weekFirstTap = {};
  if (G.weekStartedAt && !G.weekFirstTap[obj]) {
    G.weekFirstTap[obj] = t - G.weekStartedAt;
    u.first_tap.push({ w: w, obj: obj, ms: G.weekFirstTap[obj] });
  }
}
function energyCups(s) {
  var e = s.E;
  if (e >= 80) return 4;
  if (e >= 60) return 3;
  if (e >= 30) return 2;
  if (e >= 15) return 1;
  return 0;
}
function stressLevel(s) { return tier.S(s.S); }
function lightOfWeek(s) {
  var tot = s.ap_this_week || 1;
  var used = tot - s.ap_left;
  var r = used / tot;
  if (r < 0) r = 0; if (r > 1) r = 1;
  return r;
}
function plateText(level) {
  return level >= 2 ? "小组长（试岗）" : level === 1 ? "高级开发工程师" : "开发工程师";
}
function monthInfo(w) {
  var month = Math.floor((w - 1) / 4) + 1;
  var inMonth = (w - 1) % 4; // torn pages
  return { month: month, torn: inMonth, label: "第" + month + "月" };
}
function evalCountdown(s) {
  var cutoff = s.g ? s.g("a3_cutoff", 16) : 16;
  if (s.level >= 2) {
    var end = (s.level_week[2] || s.w) + 4;
    var left = end - s.w;
    if (left <= 0) return "试岗本周结束";
    return "试岗还剩 " + left + " 周";
  }
  if (s.level === 0) {
    var e = s.P.eval1 || {};
    var start = e.start || 8, every = e.every || 2;
    var cand = start;
    while (cand < s.w) cand += every;
    if (cand > cutoff) return "评估窗口已过";
    var d = cand - s.w;
    return d === 0 ? "本周有晋升评估" : "距晋升评估 " + d + " 周";
  }
  var e2 = s.P.eval2 || {};
  var base = (s.level_week[1] || 1) + (e2.min_stage_weeks || 4);
  var every2 = e2.every || 1;
  var c2 = base;
  while (c2 < s.w) c2 += every2;
  var d2 = c2 - s.w;
  return d2 === 0 ? "本周有晋升评估" : "距晋升评估 " + d2 + " 周";
}
// 0.7：关系只通过消息语气体现（每人一套口吻，按关系档位取一句；纯展示）
var TONE = {
  zhou: ["（已读，没回）", "「嗯。」", "「代码我晚点看。」", "「这块你写得挺干净，下次评审直接提。」", "「有啥拿不准的直接来问我，别憋着。」"],
  lin: ["「收到。」", "「进度同步一下。」", "「这周的事别拖，有问题早说。」", "「上次那个做得不错，继续。」", "「下周的方案你来牵头吧，我信你。」"],
  chen: ["（已读，没回）", "「哦，好。」", "「中午一起吃饭吗？」", "「那个接口我帮你看过了，没问题～」", "「有事喊我！奶茶我请」"]
};
function relTone(n, s) {
  var r = Math.max(0, Math.min(4, tier.R(s.r[n])));
  return (TONE[n] || TONE.zhou)[r];
}

function apDots(s) {
  var dots = "";
  for (var i = 0; i < s.ap_this_week; i++) dots += i < s.ap_left ? "●" : "○";
  return dots;
}
var GUIDE = [
  { obj: "apbanner", text: "先看左上角：本周还能做几件事。不同的事要点桌上不同的物件，物件上的数字表示那边有几件可做的。" },
  { obj: "goalbar", text: "横幅下面这一行是本周重点；观察期时还会列出要做到的目标和进度。点它看详细说明。" },
  { obj: "computer", text: "电脑：看这周的安排，推进迭代。下班后的周报也会出现在这块屏幕上。" },
  { obj: "phone", text: "手机：同事的消息，还有银行里的存款。" },
  { obj: "folder", text: "文件夹和便利贴：处理待办的事，一次最多两件。" },
  { obj: "calendar", text: "台历：现在第几周，离晋升评估还有多久。每周撕掉一页，一个月四周。" },
  { obj: "coffee", text: "咖啡杯：想休息、看病或换租房，点它。左上角的文字是大概的精力状态，不显示数字。" },
  { obj: "offwork", text: "下班：结束这一周。长按「下班」，或点旁边的「清单」，可以看本周待办。" }
];
function maybeStartGuide() {
  if (G.phase !== "week" || G.sim.w !== 1) return;
  if (G.guideDone) return;
  if (AUTO && Q.guide !== "1") return;
  if (Q.guide === "0") return;
  if (!G.guideOn) {
    G.guideOn = true; G.guideStep = 0;
    uiLog().guide.shown = true;
  }
}
function energyHudText(s) {
  return ["快撑不住了", "有点累", "精力还行", "精力充沛"][tier.E(s.E)];
}
function energyCls(s) {
  var i = tier.E(s.E);
  return i === 0 ? " zero" : i === 1 ? " low" : "";
}
function dpRatio(s) { var g = s.P.dp_goal || 0; return !g ? -1 : (s.dp_week !== null ? 1 : Math.min(1, s.M / g)); }
function weekendPickN(s) {
  return 1; // 规则：周末四选一，只选 1 项
}
function apBannerText(s, kind) {
  if (kind === "weekend") return "周末：选 " + weekendPickN(s) + " 项";
  if (s.ap_left > 0) return "本周还能做 " + s.ap_left + "/" + s.ap_this_week + " 件事";
  return "本周的事做完了 0/" + s.ap_this_week;
}
function apBanner(s, kind) {
  var ring = (G.guideOn && GUIDE[G.guideStep] && GUIDE[G.guideStep].obj === "apbanner") ? " guide-ring" : "";
  return '<div class="apbanner' + ring + '">' + esc(apBannerText(s, kind)) + "</div>";
}
// 0.8：下属士气（只在带组试岗时出现），文字档位、不显示数字；点开是「带组」卡片
function moraleTier(s) { return tier.Mo(s.morale); }
function moraleChip(s) {
  if (s.level !== 2 || s.morale === null || s.morale === undefined) return "";
  var i = moraleTier(s);
  return '<button type="button" class="energy-lab morale' + (i === 0 ? " zero" : i === 1 ? " low" : "") + '" data-act="focus" data-obj="team" aria-label="组里士气">' + esc(T.moraleChip[i]) + "</button>";
}
function trialWeekK(s) { return s.level === 2 ? Math.min(4, s.w - s.level_week[2] + 1) : 0; }
function energyChip(s) {
  return '<button type="button" class="energy-lab' + energyCls(s) + '" data-act="energy_tip" aria-label="精力">' + esc(energyHudText(s)) + "</button>" + moraleChip(s) +
    (G.energyTip ? '<div class="energytip">这是大概的精力状态，不显示数字。想休息的话，点桌上的咖啡杯。</div>' : "");
}
function objectBadges(s) {
  var ap = s.ap_left > 0, coffee = 0;
  if (ap) {
    coffee = 1;
    if (s.M >= s.P.restp_cost && !s.broke) coffee++;
    if (s.sick && s.M >= s.P.treat_cost) coffee++;
    if (!s.housing && s.M >= s.P.housing_cost) coffee++;
  }
  return { computer: ap ? 1 : 0, phone: ap ? 1 : 0, folder: s.queue.length, coffee: coffee, whiteboard: (ap && s.level >= 2) ? 1 : 0, calendar: 0 };
}
function hotspot(obj, label, style, n) {
  var ring = (G.guideOn && GUIDE[G.guideStep] && GUIDE[G.guideStep].obj === obj) ? " guide-ring" : "";
  var badge = (n && n > 0) ? '<span class="badge">' + (n > 9 ? "9+" : n) + "</span>" : "";
  return '<button class="hotspot' + ring + '" data-act="focus" data-obj="' + obj + '" style="' + style + '" aria-label="' + esc(label) + (n ? "，" + n + "件" : "") + '">' +
    badge + '<span class="lab">' + esc(label) + "</span></button>";
}
function noteEndConfirm(choice) {
  var u = uiLog();
  u.end_confirms = u.end_confirms || [];
  u.end_confirms.push({ t: nowMs(), w: G.sim ? G.sim.w : 0, ap_left: G.sim ? G.sim.ap_left : 0, choice: choice || "shown" });
}
function autoHooks() {
  if (!AUTO) return "";
  return '<div class="auto-hooks" aria-hidden="true">' +
    '<button data-act="project">p</button><button data-act="event">e</button><button data-act="interact">i</button>' +
    '<button data-act="personal">pe</button><button data-act="manage">m</button><button data-act="endweek">end</button>' +
    '<button data-act="wk" data-w="rest">r</button><button data-act="wk" data-w="social">s</button>' +
    '<button data-act="wk" data-w="learn">l</button><button data-act="wk" data-w="cook">c</button><button data-act="wk_out">o</button><button data-act="wk" data-w="feast">f</button><button data-act="wk" data-w="trip">t</button>' +
    '<button data-act="wk_next">n</button><button data-act="to_weekend">w</button><button data-act="next">nx</button><button data-act="toend">te</button>' +
    "</div>";
}
function sceneHud(s, kind) {
  var mi = monthInfo(s.w);
  var date = kind === "weekend"
    ? '<div class="datechip"><b>周末回家</b><span>第 ' + s.w + ' 周</span></div>'
    : '<div class="datechip"><b>第 ' + s.w + ' 周</b><span>' + esc(mi.label) + " · " + esc(evalCountdown(s)) + "</span></div>";
  return '<div class="hud"><div class="hud-bar">' + apBanner(s, kind) + "</div>" +
    '<div class="hud-row"><div class="hud-left">' + energyChip(s) + '</div><div class="hud-right">' + date +
    '<button class="menu" data-act="menu">' + esc(T.menu) + "</button></div></div></div>";
}
// 0.7.3：本周重点 + 观察期目标 / 卡点 / 新职位，一眼可见（测试反馈：场景版不清楚这周重点和考核目标）
function goalBar(s) {
  var ring = (G.guideOn && GUIDE[G.guideStep] && GUIDE[G.guideStep].obj === "goalbar") ? " guide-ring" : "";
  var fo = T.focus[s.focus] || [s.focus, ""], l1 = "<b>" + esc(fo[0]) + "</b>：" + esc((T.focusShort || {})[s.focus] || ""), l2 = "", cls = "";
  if (s.obs_active) {
    var met = s.obs_met_last || [false, false, false];
    cls = " obs";
    l2 = "<b>观察期 " + s.obs_start + "–" + (s.obs_start + s.obs_len - 1) + "周</b>·需" + s.obs_goals_needed + "项：" +
      T.obsGoalsShort.map(function (g, i) { return '<span class="' + (met[i] ? "ok" : "no") + '">' + esc(g) + (met[i] ? "✓" : "✗") + "</span>"; }).join(" ");
  } else {
    var b = s.blocked_reviewer();
    if (b) { cls = " blk"; l2 = "<b>卡住了</b>：迭代在等" + esc(T.npc[b]) + "放行，先去找" + esc(T.npc[b]) + "聊聊"; }
    else if (s.level === 2 && s.level_week[2] !== s.w - 1) {
      var mi2 = moraleTier(s);
      cls = " team"; l2 = "<b>" + esc(fmt(T.trialWeek, { k: trialWeekK(s) })) + '</b> · <span class="' + (mi2 === 2 ? "ok" : "no") + '">' + esc(T.moraleChip[mi2]) + "</span>";
    }
    else if (s.level >= 1 && s.level_week[s.level] === s.w - 1) {
      cls = " promo"; l2 = esc(fmt(T.promo.firstWeek, { lv: T.levels[s.level], m: moneyNum(s.P.pay[s.level]) }));
    }
  }
  return '<button type="button" class="goalbar' + cls + ring + '" data-act="focus" data-obj="goal"><span class="gl">' + l1 + "</span>" + (l2 ? '<span class="gl">' + l2 + "</span>" : "") + "</button>";
}
function promoNew(s) { return s.level >= 1 && s.level_week[s.level] !== undefined && s.w - s.level_week[s.level] <= 1; }
function promoCard(s) {
  var hs = G.weekLog && G.weekLog.hidden_start;
  if (!hs || hs.level === s.level || s.level < 1) return "";
  var a0 = s.P.pay[s.level - 1], b0 = s.P.pay[s.level], pct = Math.round(100 * (b0 - a0) / a0);
  var h = '<div class="promo-card"><div class="pc-badge">★</div><div class="pc-body"><b class="pc-title">' + esc(T.promo.title) + "：" + esc(T.levels[s.level]) + "</b>";
  h += "<p>" + esc(fmt(T.promo.pay, { a: moneyNum(a0), b: moneyNum(b0), p: pct })) + "</p>";
  if (s.g("promo_pay_now", false)) h += "<p>" + esc(fmt(T.promo.now, { m: moneyNum(b0) })) + "</p>";
  h += '<p class="muted">' + esc(T.office[s.level]) + "</p></div></div>";
  return h;
}
function deskHotspots(s) {
  var b = objectBadges(s), h = "";
  h += hotspot("computer", "电脑", "left:22%;top:28%;width:46%;height:22%", b.computer);
  h += hotspot("calendar", "台历", "left:72%;top:36%;width:24%;height:16%", b.calendar);
  h += hotspot("phone", "手机", "left:4%;top:56%;width:26%;height:20%", b.phone);
  h += hotspot("folder", "待办", "left:32%;top:60%;width:34%;height:20%", b.folder);
  h += hotspot("coffee", "咖啡", "left:70%;top:60%;width:26%;height:18%", b.coffee);
  if (s.level >= 2) h += hotspot("whiteboard", "白板", "left:3%;top:10%;width:34%;height:14%", b.whiteboard);
  return h;
}
function sceneDock(s) {
  var ring = (G.guideOn && GUIDE[G.guideStep] && GUIDE[G.guideStep].obj === "offwork") ? " guide-ring" : "";
  var h = '<div class="scene-dock">';
  if (OT && !s.ot_used && s.ap_left === s.ap_this_week && G.phase === "week") {
    h += '<button class="otbtn" data-act="overtime">加班</button>';
  } else h += "<span></span>";
  h += '<button class="offwork' + ring + '" data-act="endweek">下班</button>';
  h += '<button class="todobtn" data-act="todo" aria-label="本周清单">☰ 清单</button>';
  h += "</div>";
  return h;
}
function renderDeskScene() {
  var s = G.sim;
  maybeStartGuide();
  var mi = monthInfo(s.w);
  var svg = Scene.deskSvg({ owned: s.owned, dp: dpRatio(s),
    level: s.level, stress: stressLevel(s), light: lightOfWeek(s),
    monitorOff: !!G.ceremony, week: s.w, monthLabel: mi.label, torn: mi.torn,
    folderPending: s.queue.length > 0, pendingN: s.queue.length,
    phoneGlow: s.queue.some(function (e) { return e.kind === "chain"; }),
    traceDrink: true, plate: plateText(s.level), promoNew: promoNew(s)
  });
  var h = '<div class="scene-root' + (G.ceremony ? " dim" : "") + (G.focus ? " zoomed" : "") + '">';
  h += '<div class="scene-top">' + sceneHud(s, "week") + goalBar(s);
  if (stressLevel(s) >= 3) h += '<div class="stresscue">桌上越堆越乱，屏幕边贴满了便利贴。你有点绷不住了。</div>';
  else if (stressLevel(s) >= 2) h += '<div class="stresscue">桌上开始乱了，屏幕边上多了几张便利贴。</div>';
  h += "</div>";
  h += '<div class="scene-stage-wrap"><div class="scene-stage">' + svg;
  if (!G.ceremony && G.phase === "week") h += deskHotspots(s);
  h += "</div></div>";
  if (G.feedback.length) {
    h += '<div class="scenefb">' + G.feedback.slice(-2).map(function (x) { return "<div>" + esc(x) + "</div>"; }).join("") + "</div>";
  }
  if (!G.ceremony) h += sceneDock(s);
  else h += '<div class="scene-dock"></div>';
  if (G.focus && !G.modal) h += renderFocusCard();
  if (G.guideOn && G.phase === "week") h += renderGuide();
  h += autoHooks();
  h += "</div>";
  return h;
}
function renderGuide() {
  var g = GUIDE[G.guideStep] || GUIDE[0];
  return '<div class="guide"><p>' + esc(g.text) + '</p><div class="row">' +
    btn("guide_skip", "跳过") +
    btn("guide_next", G.guideStep >= GUIDE.length - 1 ? "知道了" : "下一个", "", ' class="btn primary"') +
    "</div></div>";
}
function startNotesHtml(s) {
  var ban = [];
  (G.startNotes || []).forEach(function (n) {
    var txt = noteStoryText(n);
    if (typeof txt === "string" && n.type !== "launch") ban.push(p(txt));
  });
  if (s.crisis_last) ban.push(p(T.crisisAp, "badtxt"));
  if (s.broke) ban.push(p(T.brokeBanner, "badtxt"));
  if (s.w === 4 && s.obs_enabled && s.obs_result === null) ban.push(p(T.obsFore.w4_start));
  return ban.join("");
}
function renderFocusCard() {
  var s = G.sim, f = G.focus, body = "", title = "";
  if (f === "computer") {
    title = "电脑 · 这周的安排";
    var fo = T.focus[s.focus] || ["", ""];
    body += p(fo[0]) + p(fo[1], "muted");
    body += startNotesHtml(s);
    var v = vis(s);
    body += '<div class="kv"><span>' + esc(v.proj) + "</span><b>" + esc(v.prog) + "</b></div>";
    body += p("剩余行动 " + apDots(s), "muted");
    if (s.level === 2) body += '<div class="kv"><span>' + esc(T.team) + "</span><b>" + esc(T.moraleChip[moraleTier(s)]) + "</b></div>";
    if (s.ap_left > 0) {
      body += btn("project", T.act.project[0], T.act.project[1], ' class="btn primary"');
      if (s.level === 2) body += btn("manage", T.act.manage[0], T.act.manage[1]);
    } else body += p("这周的行动已经用完了。", "muted");
  } else if (f === "phone") {
    title = "手机";
    body += '<div class="tabs"><button data-act="phone_tab" data-tab="chat" class="' + (G.phoneTab !== "bank" && G.phoneTab !== "shop" ? "on" : "") + '">消息</button>' +
      '<button data-act="phone_tab" data-tab="bank" class="' + (G.phoneTab === "bank" ? "on" : "") + '">银行</button>' +
      (s.P.shop_items ? '<button data-act="phone_tab" data-tab="shop" class="' + (G.phoneTab === "shop" ? "on" : "") + '">' + esc(T.shop.tab) + "</button>" : "") + "</div>";
    if (G.phoneTab === "shop") {
      body += '<div class="bankbox"><div class="muted">存款</div><b>' + moneyNum(s.M) + "</b></div>" + p(T.shop.intro, "muted");
      Object.keys(s.P.shop_items).forEach(function (id) {
        var it = s.P.shop_items[id], nm = T.shop.items[id], own = !!s.owned[id], lock = s.level < (it.min_level || 0), poor = !own && !lock && s.M < it.cost;
        body += '<div class="shopitem' + (own ? " own" : "") + '"><div><b>' + esc(nm[0]) + "</b><small>" + esc(nm[1]) + '</small></div><button class="btn' + (own ? "" : " primary") + '" data-act="buy" data-item="' + id + '"' + (own || lock || poor ? " disabled" : "") + ">" +
          esc(own ? T.shop.owned : lock ? T.shop.locked : poor ? T.shop.noMoney + " " + moneyNum(it.cost) : T.shop.buy + " " + moneyNum(it.cost)) + "</button></div>";
      });
    } else if (G.phoneTab === "bank") {
      body += '<div class="bankbox"><div class="muted">存款</div><b>' + moneyNum(s.M) + "</b></div>";
      if (s.P.dp_goal) {
        var dpr = dpRatio(s);
        body += '<div class="dpbox"><div class="kv"><span>' + esc(T.dp.title) + "</span><b>" + (s.dp_week !== null ? esc(fmt(T.dp.reached, { w: s.dp_week })) : esc(fmt(T.dp.goalLine, { a: moneyNum(s.M), b: moneyNum(s.P.dp_goal) }))) + '</b></div><div class="dpbar"><i style="width:' + Math.round(dpr * 100) + '%"></i></div><small class="muted">' + esc(T.dp.sub) + "</small></div>";
      }
      var log = (G.bankHist || []).concat((s.money_log || []).filter(function (it) { return it.d; }).map(function (it) { return { w: s.w, k: it.k, d: it.d }; }));
      body += p(log.length ? "最近的流水：" : "还没有流水。工资每 4 周发一次，生活开销每周扣。", "muted");
      log.slice(-8).reverse().forEach(function (it) {
        var sign = it.d < 0 ? "−" : "+";
        body += '<div class="kv"><span>第 ' + it.w + " 周 · " + esc(moneyKind(it.k)) + '</span><b class="' + (it.d < 0 ? "neg" : "pos") + '">' + sign + moneyNum(Math.abs(it.d)) + "</b></div>";
      });
    } else {
      var colors = { zhou: "#6b8f71", lin: "#4d6d9a", chen: "#a56b62" };
      NPCS.forEach(function (n) {
        body += '<div class="chat"><div class="av" style="background:' + colors[n] + '">' + esc(T.npc[n].slice(0, 1)) + '</div><div><div class="who">' + esc(T.npc[n]) + " · " + esc(vis(s).rel[n]) + '</div><div class="bub">' + esc(relTone(n, s)) + "</div></div></div>";
        if (s.ap_left > 0) body += btn("do_interact", "和" + T.npc[n] + "聊聊", npcRole(n), ' data-npc="' + n + '"');
      });
      body += '<div class="chat"><div class="av" style="background:#8a7a62">家</div><div><div class="who">家人</div><div class="bub">周末记得吃饭，别总点外卖。</div></div></div>';
      var chain = s.queue.filter(function (e) { return e.kind === "chain"; })[0];
      if (chain) body += p("群里有人在问第三周那件事。可以在文件夹里处理。", "muted");
    }
  } else if (f === "team") {
    title = fmt(T.trialWeek, { k: trialWeekK(s) });
    body += '<div class="kv"><span>' + esc(T.team) + "</span><b>" + esc(T.moraleChip[moraleTier(s)]) + "</b></div>";
    body += p(T.moraleHelp, "muted");
    if (s.ap_left > 0) body += btn("manage", T.act.manage[0], T.act.manage[1], ' class="btn primary"');
  } else if (f === "goal") {
    title = "这周的重点";
    var fo2 = T.focus[s.focus] || ["", ""];
    body += p(fo2[0]) + p(fo2[1], "muted");
    if (s.obs_active) {
      var met2 = s.obs_met_last || [false, false, false];
      body += "<h3>" + esc(fmt(T.obsTitle, { a: s.obs_start, b: s.obs_start + s.obs_len - 1 })) + "</h3>";
      body += T.obsGoals.map(function (g, i) { return '<div class="kv"><span>' + esc(g) + "</span><b>" + (met2[i] ? T.obsDone : T.obsNot) + "</b></div>"; }).join("");
      body += p(s.obs_goals_needed === 2 ? T.obsNeed2 : T.obsNeed3) + p(T.obsExits, "muted");
    }
    var bk = s.blocked_reviewer();
    if (bk) body += "<h3>" + esc(T.blockTitle) + "</h3>" + p(fmt(T.block[bk], { rel: vis(s).rel[bk] }));
    if (s.level === 2) body += "<h3>" + esc(fmt(T.trialWeek, { k: trialWeekK(s) })) + "</h3>" + '<div class="kv"><span>' + esc(T.team) + "</span><b>" + esc(T.moraleChip[moraleTier(s)]) + "</b></div>" + p(T.moraleHelp, "muted");
    body += p(evalCountdown(s) + " · " + T.levels[s.level], "muted");
  } else if (f === "calendar") {
    title = "台历";
    var mi = monthInfo(s.w);
    body += p("第 " + s.w + " 周 · " + mi.label + "第 " + (mi.torn + 1) + " 周");
    body += p(evalCountdown(s));
    body += p("每周撕掉一页，一个月四周。", "muted");
    body += p(T.levels[s.level], "muted");
  } else if (f === "coffee") {
    title = "个人事务";
    body += p("现在" + energyHudText(s) + "。想休息、看病或换租房，从这里选。", "muted");
    var P = s.P;
    if (s.ap_left > 0) {
      body += btn("do_p", T.personal.rest[0], T.personal.rest[1], ' data-p="rest"');
      body += btn("do_p", T.personal.restp[0], s.M >= P.restp_cost ? T.personal.restp[1] : T.personal.noMoney, ' data-p="rest+"', s.M < P.restp_cost || s.broke);
      if (s.sick) body += btn("do_p", T.personal.treat[0], s.M >= P.treat_cost ? T.personal.treat[1] : T.personal.noMoney, ' data-p="treat"', s.M < P.treat_cost);
      if (!s.housing) body += btn("do_p", T.personal.housing[0], s.M >= P.housing_cost ? T.personal.housing[1] : T.personal.noMoney, ' data-p="housing"', s.M < P.housing_cost);
    } else body += p("这周的行动已经用完了。", "muted");
  } else if (f === "whiteboard") {
    title = "白板 · 带下属";
    if (s.ap_left > 0) body += btn("manage", T.act.manage[0], T.act.manage[1], ' class="btn primary"');
    else body += p("这周的行动已经用完了。", "muted");
  } else if (f === "todo") {
    title = "本周清单";
    var q = s.eventOrder().map(function (e) { return "<li>" + esc(evLabel(e)) + " " + evTags(s, e).join(" ") + "</li>"; }).join("");
    body += q ? "<ul>" + q + "</ul>" : p(T.noEvents, "muted");
    body += p("剩余行动 " + apDots(s), "muted");
    if (s.ap_left > 0) {
      body += btn("project", T.act.project[0], T.act.project[1]);
      body += btn("event", T.act.event[0], s.queue.length ? T.act.event[1] : T.noEvents, "", !s.queue.length);
      body += btn("focus", T.act.interact[0], T.act.interact[1], ' data-obj="phone"');
      body += btn("focus", T.act.personal[0], T.act.personal[1], ' data-obj="coffee"');
      if (s.level === 2) body += btn("manage", T.act.manage[0], T.act.manage[1]);
    }
  }
  return '<div class="focus-layer" data-act="unfocus"><div class="focus-card" data-stop="1"><h3>' + esc(title) + "</h3>" + body + btn("unfocus", T.close) + "</div></div>";
}
function moneyKind(k) {
  return ({ pay: "发工资", living: "生活开销", rent: "房租上涨", restp: "花钱放松", housing: "换租房", shop: "买东西", treat: "看病", expense: "付了开销", weekend: "周末花销", transfer: "调岗开销", shortfall: "缺口先撑过去", promo_pay: "升职新工资", fx: "其他" })[k] || k;
}
function renderSceneReport() {
  var s = G.sim, r = G.report;
  var mi = monthInfo(s.w);
  var svg = Scene.deskSvg({ owned: s.owned, dp: dpRatio(s),
    level: s.level, stress: stressLevel(s), light: 1, monitorOff: false,
    week: s.w, monthLabel: mi.label, torn: mi.torn, plate: plateText(s.level), traceDrink: true, promoNew: promoNew(s)
  });
  var h = '<div class="scene-root dim"><div class="scene-top">' + sceneHud(s, "week") + '</div><div class="scene-stage-wrap"><div class="scene-stage">' + svg + "</div></div>";
  var body = promoCard(s) + r.lines.map(function (x) { return p(x); }).join("");
  if (r.ms.length) body += "<h3>" + esc(T.milestone) + "</h3>" + r.ms.map(function (x) { return p("★ " + x); }).join("");
  if (r.hints.length && !G.ended) body += "<h3>" + esc(T.repNext) + "</h3>" + r.hints.map(function (x) { return p("· " + x); }).join("");
  var nextBtn = G.ended ? btn("toend", T.toEnding, "", ' class="btn primary"') : (s.weekend_pending ? btn("to_weekend", T.toWeekend, "", ' class="btn primary"') : btn("next", T.nextWeek, "", ' class="btn primary"'));
  h += '<div class="focus-layer"><div class="focus-card has-actions"><div class="card-body"><h3>' + fmt(T.report, { w: s.w }) + "</h3>" + body + '</div><div class="sheet-actions">' + nextBtn + "</div></div></div>";
  h += autoHooks();
  h += "</div>";
  return h;
}
function renderHomeScene() {
  var s = G.sim, W = T.weekend;
  var svg = Scene.homeSvg({ housing: !!s.housing, owned: s.owned });
  var h = '<div class="scene-root">';
  h += '<div class="scene-top">' + sceneHud(s, "weekend");
  var joy = s.notes.filter(function (n) { return n.type === "joy"; });
  if (joy.length && T.joy[joy[joy.length - 1].id]) {
    h += '<div class="joybar">' + esc(T.joy[joy[joy.length - 1].id]) + "</div>";
  }
  h += "</div>";
  h += '<div class="scene-stage-wrap"><div class="scene-stage">' + svg;
  if (!G.weekendDone) {
    var spots = { rest: ["休息", "left:3%;top:44%;width:47%;height:22%"], social: ["见朋友", "left:52%;top:50%;width:46%;height:16%"],
      learn: ["学习", "left:37%;top:68%;width:26%;height:14%"], cook: ["做饭", "left:3%;top:72%;width:32%;height:14%"] };
    ["rest", "social", "learn", "cook"].forEach(function (k) {
      var o = s.weekend_opt(k) || {}, lab = spots[k][0];
      if (o.M) lab += " " + (o.M < 0 ? "−" : "+") + moneyNum(Math.abs(o.M));
      var poor = o.M < 0 && s.M < -o.M;
      h += '<button class="hotspot' + (poor ? " poor" : "") + '" data-act="wk" data-w="' + k + '" style="' + spots[k][1] + '" aria-label="' + esc(W.opts[k][0]) + '"' + (poor ? " disabled" : "") + '><span class="lab">' + esc(lab + (poor ? "（钱不够）" : "")) + "</span></button>";
    });
    if (s.P.v14) {
      var outs = ["feast", "trip"].map(function (k) { return s.weekend_opt(k); }).filter(Boolean), cheapest = outs.length ? Math.min.apply(null, outs.map(function (o) { return -o.M; })) : 0;
      h += '<button class="hotspot" data-act="wk_out" style="left:9%;top:11%;width:21%;height:24%" aria-label="' + esc(W.outTitle) + '"><span class="lab">' + esc(W.outTitle + " " + moneyNum(cheapest) + "起") + "</span></button>";
    }
    h += "</div></div>";
    h += '<div class="homehint">点屋里的东西来选，不用花行动。<b>存款 ' + moneyNum(s.M) + "</b></div>";
  } else {
    h += "</div></div>";
    var d = G.weekendDone;
    var line = W.resultN && W.resultN[d.choice] ? W.resultN[d.choice][(d.n - 1) % W.resultN[d.choice].length] : (W.result[d.choice] || "");
    if (d.spent > 0) line += fmt(W.spent, { m: moneyNum(d.spent) });
    h += '<div class="focus-layer"><div class="focus-card has-actions"><div class="card-body"><h3>周末</h3>' + p(line) +
      '<div class="kv money-line"><span>' + esc(T.moneyNow) + "</span><b>" + moneyNum(s.M) + "</b></div></div>" +
      '<div class="sheet-actions">' + btn("wk_next", T.nextWeek, "", ' class="btn primary"') + "</div></div></div>";
  }
  if (G.outOpen && !G.weekendDone) {
    h += '<div class="focus-layer"><div class="focus-card has-actions"><div class="card-body"><h3>' + esc(W.outTitle) + "</h3>" + p(W.outIntro, "muted");
    ["feast", "trip"].forEach(function (k) {
      var o = s.weekend_opt(k), nm = W.opts[k];
      if (!o) { h += btn("noop", nm[0], W.outLocked, "", true); return; }
      var poor = s.M < -o.M;
      h += btn("wk", nm[0] + "  −" + moneyNum(-o.M), poor ? "钱不够" : nm[1], ' data-w="' + k + '"', poor);
    });
    h += '</div><div class="sheet-actions">' + btn("wk_out_close", W.outBack) + "</div></div></div>";
  }
  h += autoHooks();
  h += "</div>";
  return h;
}

function render() {
  applyBodyUi();
  var h = "";
  if (G.phase === "intro") h = renderIntro();
  else if (G.phase === "week") h = renderDeskScene();
  else if (G.phase === "report") h = renderSceneReport();
  else if (G.phase === "weekend") h = renderHomeScene();
  else if (G.phase === "end") h = renderEnd();
  if (G.modal) h += renderModal();
  if (errors.length) h += '<div class="err">出错了（请把日志导出发回）：<br>' + esc(errors.join("\n")) + "</div>";
  $("app").innerHTML = h;
  if (Q.focus && G.phase === "week" && !G.focusApplied) {
    G.focusApplied = true;
    if (Q.focus === "folder" || Q.focus === "event") {
      G.modal = { type: "event", sel: {}, pick: G.sim.default_pick().map(function (e) { return e.id; }) };
    } else G.focus = Q.focus;
    render();
    return;
  }
  if (DEBUG) renderDebug();
  window.scrollTo(0, G.phase === "week" && G.keepScroll ? G.keepScroll : 0);
  if (AUTO) autoStep();
}
function header(extra) {
  return '<header><div><div class="t">' + esc(T.title) + "</div>" + (extra || "") + '</div><button class="menu" data-act="menu">' + esc(T.menu) + "</button></header>";
}
function renderIntro() {
  var s = G.sim, tl = T.talent[s.talent];
  var h = header('<div class="sub">' + esc(T.subtitle) + "</div>");
  h += card("", T.intro.map(function (x) { return p(x); }).join(""));
  h += card(T.talentIntro + tl[0], p(tl[1]));
  h += p(T.testNote, "muted");
  h += p("点桌上的电脑、手机、文件夹、台历、咖啡杯来做事。字号在「菜单」里调。", "muted");
  h += btn("start", T.start, "", ' class="btn primary"');
  h += p("版本 " + VERSION_SHORT, "muted ver-line");
  if (G.storeReset) h += p("游戏已更新到 " + VERSION_SHORT + "，旧版本留在这台设备上的记录已清空。", "muted");
  if (Store.loadPrevLog()) h += btn("export_prev", T.menuExport + "（上一局）");
  return h;
}
function renderEnd() {
  var s = G.sim, v = vis(s), h = header('<div class="sub">' + T.ending + "</div>");
  var L = [T.endReason[s.ended] || T.endReason.window_end, fmt(T.endWhere, { lv: T.levels[s.level] })];
  L.push(T.office[s.level]);
  L.push(fmt(T.endLaunch, { l: T.launches[Math.min(3, s.completed)] }));
  L.push(fmt(T.endPeople, { z: v.rel.zhou, l: v.rel.lin, c: v.rel.chen }));
  L.push(T.endChen[s.chen_tag || "none"] || T.endChen.none);
  if (s.obs_result) L.push(T.endObs[s.obs_result]);
  if (s.log.sick_weeks) L.push(T.endSick);
  if (s.housing) L.push(T.endHousing);
  if (s.dp_week !== null) L.push(T.endDp);
  if (s.level === 2) L.push(fmt(T.endTeam, { m: v.morale }));
  h += card("", L.map(function (x) { return p(x); }).join(""), "report");
  var msl = Object.keys(G.ms).map(function (k) { return p("★ " + T.ms[k]); }).join("");
  if (msl) h += card(T.milestone, msl, "ms");
  h += p(T.endThanks);
  h += renderSurvey();
  h += renderSendBox();
  h += p("如果上面的发送不可用，再下载或复制日志。", "muted");
  h += btn("download", T.exportDownload, T.exportDownloadSub);
  h += btn("copy", T.exportCopy, T.exportCopySub);
  h += '<textarea id="logbox" readonly>' + esc(exportText()) + "</textarea>";
  h += btn("restart", T.restart);
  return h;
}
function surveyVal(id) { return (G.log.survey || {})[id] || ""; }
function surveyFilled() {
  var qs = (T.survey && T.survey.q) || [], done = 0;
  qs.forEach(function (q) { if (String(surveyVal(q.id)).trim()) done++; });
  return { done: done, total: qs.length, ok: qs.length > 0 && done === qs.length };
}
function setSurvey(id, v) {
  if (!G.log.survey) G.log.survey = {};
  G.log.survey[id] = v;
  G.log.survey_saved = new Date().toString();
  save();
  var box = $("logbox"); if (box) box.value = exportText();
  var prog = $("sv-progress");
  if (prog && T.survey) {
    var n = surveyFilled();
    prog.textContent = n.ok ? T.survey.done : fmt(T.survey.progress, { n: n.done, t: n.total });
  }
}
function renderSurvey() {
  var S = T.survey; if (!S) return "";
  var n = surveyFilled();
  var h = '<div class="card survey"><h3>' + esc(S.title) + "</h3>" + p(S.intro, "muted");
  S.q.forEach(function (q, i) {
    h += '<div class="q"><div class="qt">' + (i + 1) + ". " + esc(q.text) + "</div>";
    if (q.type === "scale") {
      h += '<div class="sopts">';
      (q.opts || []).forEach(function (lab, j) {
        var v = String(j + 1), on = surveyVal(q.id) === v;
        h += '<label class="sopt' + (on ? " on" : "") + '"><input type="radio" name="sv-' + q.id + '" value="' + v + '"' + (on ? " checked" : "") + "> " + esc(lab) + "</label>";
      });
      h += "</div>";
    } else {
      h += '<textarea class="ans" data-qid="' + q.id + '" placeholder="' + esc(S.textHint) + '">' + esc(surveyVal(q.id)) + "</textarea>";
    }
    h += "</div>";
  });
  h += '<p class="muted" id="sv-progress">' + esc(n.ok ? S.done : fmt(S.progress, { n: n.done, t: n.total })) + "</p></div>";
  return h;
}
function eventOpts(s, e) {
  if (e.kind === "chain") return [["help", T.choice.chain.help], ["steal", T.choice.chain.steal], ["silent", T.choice.chain.silent]];
  if (e.kind === "disturb" && !e.worsened) return [["take", T.choice.disturb[e.dtype].take], ["pass", T.choice.disturb[e.dtype].pass]];
  if (e.kind === "expense" && e.sub === "rent") return [["accept", fmt(T.choice.rent.accept, { a: moneyNum(s.P.rent_up_accept) })], ["haggle", fmt(T.choice.rent.haggle, { b: moneyNum(s.P.rent_up_haggle) })]];
  if (e.kind === "expense" && !e.worsened) return s.M >= e.cost ? [["pay", T.choice.expense.pay], ["skip", T.choice.expense.skip]] : [["skip", T.choice.expense.cant]];
  if (e.kind === "generic" && e.did && !e.worsened) return s.avail_opts(e).map(function (o) {
    var tx = T.daily[e.did].o[o.id];
    return [o.id, tx[0] + (tx[1] ? "（" + tx[1] + "）" : ""), o.need ? fmt(T.unlockTag, { t: o.need }) : ""];
  });
  return null;
}
function evTags(s, e) {
  var t = [];
  if (e.kind === "chain") t.push('<span class="tag hot">' + esc(T.tagChain) + "</span>");
  else if (e.kind === "review") t.push('<span class="tag">' + esc(T.tagReview) + "</span>");
  else if (e.kind === "expense" && e.sub === "rent") t.push('<span class="tag hot">' + esc(T.tagRent) + "</span>");
  else if (e.kind === "expense") t.push('<span class="tag">' + esc(fmt(T.tagExpense, { m: moneyNum(e.cost) })) + "</span>");
  else if (s.is_deadline && s.is_deadline(e)) t.push('<span class="tag hot">' + esc(T.tagDeadline) + "</span>");
  else if (e.kind === "generic" && e.opp) t.push('<span class="tag opp">' + esc(T.tagOppWeek) + "</span>");
  else if (e.kind === "generic") t.push('<span class="tag">' + esc(T.tagRoutine) + "</span>");
  if (e.worsened && e.kind !== "chain") t.push('<span class="tag bad">' + esc(s.is_deadline && s.is_deadline(e) ? T.worsenedTag : T.carriedTag) + "</span>");
  return t;
}
function weekendChoose(w) {
  var s = G.sim, m0 = s.M;
  G.outOpen = false;
  var ch = s.weekend_scene(w);
  G.weekendDone = { choice: ch, spent: m0 - s.M, M: s.M, n: (s.log.weekend[ch] || 1) };
  if (m0 !== s.M) { G.bankHist = G.bankHist || []; G.bankHist.push({ w: s.w, k: "weekend", d: s.M - m0 }); }
  G.weekLog.weekend = { choice: ch, money_before: m0, money_after: s.M };
  var jn = s.notes.filter(function (n) { return n.type === "joy"; });
  if (jn.length) G.weekLog.joy = jn[jn.length - 1].id;
  save(); render();
}

function renderModal() {
  var m = G.modal, s = G.sim, h = '<div class="mask"><div class="modal' + (m.type === "event" ? " ev" : "") + '">';
  if (m.type === "interact") {
    h += "<h3>" + T.act.interact[0] + "</h3>";
    NPCS.forEach(function (n) { h += btn("do_interact", T.npc[n], npcRole(n) + " · " + vis(s).rel[n], ' data-npc="' + n + '"'); });
  } else if (m.type === "personal") {
    var P = s.P;
    h += "<h3>" + T.act.personal[0] + "</h3>";
    h += btn("do_p", T.personal.rest[0], T.personal.rest[1], ' data-p="rest"');
    h += btn("do_p", T.personal.restp[0], s.M >= P.restp_cost ? T.personal.restp[1] : T.personal.noMoney, ' data-p="rest+"', s.M < P.restp_cost || s.broke);
    if (s.sick) h += btn("do_p", T.personal.treat[0], s.M >= P.treat_cost ? T.personal.treat[1] : T.personal.noMoney, ' data-p="treat"', s.M < P.treat_cost);
    if (!s.housing) h += btn("do_p", T.personal.housing[0], s.M >= P.housing_cost ? T.personal.housing[1] : T.personal.noMoney, ' data-p="housing"', s.M < P.housing_cost);
  } else if (m.type === "event") {
    var slots = s.P.event_slots, dflt = s.default_pick().map(function (e) { return e.id; });
    var order = s.eventOrder();
    h += "<h3>" + T.choiceTitle + "</h3>" + p(fmt(T.pickIntro, { n: slots }), "muted");
    h += '<div class="picklist">';
    order.forEach(function (e) {
      var on = m.pick.indexOf(e.id) >= 0;
      h += '<div class="pickrow' + (on ? " on" : "") + '"><button class="pickbox" data-act="pick" data-id="' + e.id + '" aria-pressed="' + on + '">' + (on ? "☑" : "☐") + '</button><div class="pickbody">';
      h += '<p><b>' + esc(evLabel(e)) + "</b> " + evTags(s, e).join(" ") + (dflt.indexOf(e.id) >= 0 ? ' <span class="tag rec">' + esc(T.pickDefault) + "</span>" : "") + "</p>";
      if (e.kind === "expense" && !e.worsened) h += p(e.sub === "rent" ? fmt(T.rentDefault, { m: moneyNum(s.P.rent_up_accept) }) : T.expDefault, "muted small");
      if (on) {
        var opts = eventOpts(s, e);
        if (opts) opts.forEach(function (o) {
          var key = e.kind === "chain" ? "chain" : e.id;
          h += '<button class="opt' + (m.sel[key] === o[0] ? " on" : "") + '" data-act="sel" data-k="' + key + '" data-v="' + o[0] + '">' + (o[2] ? '<span class="utag">' + esc(o[2]) + "</span> " : "") + esc(o[1]) + "</button>";
        });
        else h += p((e.worsened && (e.kind === "disturb" || e.kind === "expense" || (e.kind === "generic" && e.did))) ? T.choice.late : T.autoHandle, "muted");
      }
      h += "</div></div>";
    });
    h += "</div>";
    var chosen = order.filter(function (e) { return m.pick.indexOf(e.id) >= 0; });
    var ready = chosen.length >= 1 && chosen.every(function (e) { return !needsChoice(e) || m.sel[e.kind === "chain" ? "chain" : e.id]; });
    h += p(fmt(T.pickCount, { k: chosen.length, n: slots }), "muted");
    h += '<div class="sheet-actions">' + btn("do_event", T.confirm, "", ' class="btn primary"', !ready) + "</div>";
  } else if (m.type === "confirm_end") {
    h += p("还有 " + s.ap_left + " 件事没做，确定下班？");
    h += '<div class="row-2">' + btn("endweek_look", "去看看") + btn("endweek_yes", "下班", "", ' class="btn primary"') + "</div>";
  } else if (m.type === "menu") {
    h += '<div class="mhead"><h3>' + T.menu + ' <span class="ver">' + esc(VERSION_SHORT) + '</span></h3><button class="mclose" data-act="close" aria-label="关闭">✕</button></div>';
    h += '<div class="kv"><span>字号</span><b>' + ({ s: "小", m: "中", l: "大" }[G.font] || "中") + "</b></div>";
    h += '<div class="tabs"><button data-act="font" data-f="s">小</button><button data-act="font" data-f="m">中</button><button data-act="font" data-f="l">大</button></div>';
    h += renderSendBox();
    h += p(T.exportHint, "muted") + btn("download", T.exportDownload, T.exportDownloadSub) + btn("copy", T.exportCopy, T.exportCopySub) + '<textarea id="logbox" readonly>' + esc(exportText()) + "</textarea>" + btn("restart", T.restart);
    h += p("版本 " + VERSION_SHORT + "（" + VERSION + "）", "muted ver-line");
  }
  if (m.msg) h += p(m.msg, "muted");
  if (m.type !== "confirm_end") h += btn("close", T.close);
  h += "</div></div>";
  return h;
}
function needsChoice(e) { return e.kind === "chain" || ((e.kind === "disturb" || e.kind === "expense" || (e.kind === "generic" && e.did)) && !e.worsened); }

function renderDebug() {
  var s = G.sim, d = $("debug");
  if (!d) { d = document.createElement("pre"); d.id = "debug"; document.body.appendChild(d); }
  var x = s.snap();
  d.textContent = "DEBUG seed=" + G.log.meta.seed + " dd=" + DD + " ot=" + OT + " phase=" + G.phase + "\n" +
    "E=" + x.E.toFixed(1) + " S=" + x.S.toFixed(1) + " P=" + x.Pr.toFixed(1) + " C=" + x.C.toFixed(1) + " M=" + x.M.toFixed(0) +
    "\nr=" + JSON.stringify(x.r) + " recog=" + s.recog_count() + " lvl=" + x.level + " lw=" + JSON.stringify(s.level_week) +
    "\nprog=" + x.progress.toFixed(1) + " g1=" + s.g1 + " g2=" + s.g2 + " done=" + x.completed + " gainWk=" + s.gain_this_week.toFixed(1) + " capMult=" + s.dd_cap_mult + " eff=" + s.eff().toFixed(2) +
    "\nap=" + s.ap_left + "/" + s.ap_this_week + " weekAp=" + JSON.stringify(s.week_ap) + " sick=" + x.sick + "(" + s.sick_rest + ")" +
    "\nobs=" + (s.obs_active ? "ON need" + s.obs_goals_needed + " gain" + s.obs_prog_gain.toFixed(1) + " streak" + s.obs_state_streak : s.obs_result) +
    " dd_streak=" + s.dd_streak + " morale=" + s.morale + " chen=" + s.chen_tag + "/" + s.chen_block + " stagePts=" + G.stage.pts +
    "\nqueue=" + JSON.stringify(s.queue.map(function (e) { return e.kind[0] + (e.dtype || e.name || e.who || "") + (e.worsened ? "!" : "") + (e.opp ? "*" : ""); }));
}

// ---------- 输入 ----------
// ---------- 0.7.2 发送反馈（Web3Forms；页面里不写收件邮箱） ----------
// 官方免费套餐未公布 JSON 体积上限；付费附件示例按 1MB 校验。邮件网关常见限制更严，这里把整包保守限制在 90KB。超限则先去掉逐次点击时间戳等明细，保留汇总与问卷。
var FB = createFeedback({ get G() { return G; }, Q: Q, exportText: exportText, uiLog: uiLog, save: save, render: function () { render(); }, flash: function (m) { flash(m); } });
var renderSendBox = FB.renderSendBox, postFeedback = FB.postFeedback, shareLog = FB.shareLog;

function surveyWarn() { return G.phase === "end" && T.survey && !surveyFilled().ok ? T.survey.incomplete : ""; }
function copyLog() {
  var t = exportText(), done = function (ok) { G.modal = G.modal || (G.phase === "end" ? null : { type: "menu" }); var msg = ok ? (surveyWarn() || T.copied) : T.copyFail; if (G.modal) G.modal.msg = msg; else G.copyMsg = ok; flash(msg); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { done(true); }, function () { fallback(); });
  else fallback();
  function fallback() { var b = $("logbox"); if (b) { b.focus(); b.select(); try { done(document.execCommand("copy")); } catch (e) { done(false); } } else done(false); }
}
function flash(msg) { var f = document.createElement("div"); f.className = "flash"; f.textContent = msg; document.body.appendChild(f); setTimeout(function () { f.remove(); }, 1800); }
function download() {
  var blob = new Blob([exportText()], { type: "application/json" }), a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = "再上一次班-日志-" + (G.modal && G.modal.prev ? "上一局" : G.log.meta.seed) + ".json"; document.body.appendChild(a); a.click(); a.remove();
  var w = surveyWarn(); if (w) flash(w);
}
var lpTimer = null;
document.addEventListener("pointerdown", function (ev) {
  var el = ev.target.closest && ev.target.closest('[data-act="endweek"]');
  if (!el || !G || G.phase !== "week") return;
  clearTimeout(lpTimer);
  G.lpFired = false;
  lpTimer = setTimeout(function () {
    G.lpFired = true;
    noteTap("longpress_offwork");
    uiLog().longpress_list += 1;
    G.focus = "todo";
    render();
  }, 550);
});
function cancelLp() { clearTimeout(lpTimer); }
document.addEventListener("contextmenu", function (ev) { if (ev.target.closest && ev.target.closest('[data-act="endweek"]')) ev.preventDefault(); });
document.addEventListener("pointerup", cancelLp);
document.addEventListener("pointercancel", cancelLp);

document.addEventListener("click", function (ev) {

  var el = ev.target.closest("[data-act]"); if (!el || el.disabled) return;
  var a = el.getAttribute("data-act"), s = G.sim;
  G.keepScroll = window.scrollY;
  try {
    switch (a) {
      case "start": beginWeek(); render(); break;
      case "project": doAction("project"); break;
      case "manage": doAction("manage"); break;
      case "event": G.human.pickedIds = null; G.modal = { type: "event", sel: {}, pick: s.default_pick().map(function (e) { return e.id; }) }; render(); break;
      case "pick": {
        var pid = +el.getAttribute("data-id"), pk = G.modal.pick, ix = pk.indexOf(pid);
        if (ix >= 0) { if (pk.length > 1) pk.splice(ix, 1); }
        else { if (pk.length >= s.P.event_slots) pk.shift(); pk.push(pid); }
        render(); break; }
      case "interact": G.modal = { type: "interact" }; render(); break;
      case "personal": G.modal = { type: "personal" }; render(); break;
      case "do_interact": doAction("interact:" + el.getAttribute("data-npc")); break;
      case "do_p": doAction(el.getAttribute("data-p")); break;
      case "sel": G.modal.sel[el.getAttribute("data-k")] = el.getAttribute("data-v"); render(); break;
      case "do_event": { var ch = Object.assign({}, G.modal.sel); ch.__pick = G.modal.pick.slice(); doAction("event", ch); break; }
      case "to_weekend": G.phase = "weekend"; G.weekendDone = null; render(); break;
      case "wk": weekendChoose(el.getAttribute("data-w")); break;
      case "wk_next": beginWeek(); render(); break;
      case "overtime": takeOvertime(); break;
      case "endweek":
        if (G.lpFired) { G.lpFired = false; break; }
        if (s.ap_left > 0) { G.modal = { type: "confirm_end" }; noteEndConfirm("shown"); render(); } else startCeremony();
        break;
      case "endweek_yes":
        if (G.modal && G.modal.type === "confirm_end") noteEndConfirm("leave");
        G.modal = null; startCeremony(); break;
      case "endweek_look":
        noteEndConfirm("look");
        G.modal = null;
        G.focus = "todo";
        render(); break;
      case "energy_tip":
        noteTap("energy");
        uiLog().energy_tips = (uiLog().energy_tips || 0) + 1;
        G.energyTip = !G.energyTip;
        render(); break;
      case "focus": {
        var obj = el.getAttribute("data-obj");
        noteTap(obj);
        if (obj === "folder") {
          G.focus = null;
          G.human.pickedIds = null;
          G.modal = { type: "event", sel: {}, pick: s.default_pick().map(function (e) { return e.id; }) };
        } else {
          G.focus = obj;
          if (obj === "phone" && !G.phoneTab) G.phoneTab = "chat";
        }
        render(); break;
      }
      case "unfocus": G.focus = null; render(); break;
      case "todo": noteTap("todo"); uiLog().todo_button = (uiLog().todo_button || 0) + 1; G.focus = "todo"; render(); break;
      case "phone_tab": G.phoneTab = el.getAttribute("data-tab"); render(); break;
      case "buy": { var bid = el.getAttribute("data-item"); if (s.buy(bid)) { uiLog().shop = (uiLog().shop || []).concat([{ w: s.w, id: bid }]); flash(fmt(T.shop.flash, { n: T.shop.items[bid][0] })); save(); } render(); break; }
      case "wk_out": G.outOpen = true; render(); break;
      case "wk_out_close": G.outOpen = false; render(); break;
      case "font": setFont(el.getAttribute("data-f")); render(); break;
      case "guide_next": {
        if (G.guideStep >= GUIDE.length - 1) { G.guideOn = false; G.guideDone = true; uiLog().guide.completed = true; }
        else G.guideStep += 1;
        render(); break;
      }
      case "guide_skip": G.guideOn = false; G.guideDone = true; uiLog().guide.skipped = true; render(); break;
      case "next": beginWeek(); render(); break;
      case "toend": G.phase = "end"; render(); break;
      case "menu": G.modal = { type: "menu" }; render(); break;
      case "close": G.modal = null; render(); break;
      case "copy": copyLog(); break;
      case "download": download(); break;
      case "send_feedback": postFeedback(); break;
      case "send_again":
        if (window.confirm("已经发送过了，确定再发一次吗？")) { G.sendState = "idle"; postFeedback(); }
        break;
      case "share_log": shareLog(); break;
      case "export_prev": G.modal = { type: "menu", prev: true }; render(); break;
      case "restart": if (G.phase === "end" || window.confirm(T.restartConfirm)) { Store.savePrevLog(G.log); newGame(); render(); } break;
    }
  } catch (e) { reportErr(e); }
});
document.addEventListener("change", function (ev) {
  var el = ev.target; if (!el || !el.matches) return;
  if (el.matches('input[type="radio"][name^="sv-"]')) {
    setSurvey(el.name.slice(3), el.value);
    var root = el.closest(".q");
    if (root) root.querySelectorAll(".sopt").forEach(function (l) { l.classList.toggle("on", l.contains(el)); });
  }
});
document.addEventListener("input", function (ev) {
  var el = ev.target; if (el && el.matches && el.matches("textarea.ans[data-qid]")) setSurvey(el.getAttribute("data-qid"), el.value);
});
function reportErr(e) { errors.push(String(e && e.stack || e)); try { G.log.errors = errors.slice(); save(); } catch (x) {} document.title = "ERROR"; var d = document.createElement("div"); d.className = "err"; d.textContent = String(e && e.stack || e); document.body.appendChild(d); }
window.addEventListener("error", function (e) { reportErr(e.error || e.message); });

// ---------- 自动试玩（冒烟测试：按「均衡」策略点真实按钮） ----------
var autoPol = !AUTO ? null : Q.autopol === "random" ? new Po.RandomP() : Q.autopol === "projfirst" ? new Po.ProjectFirst({ ot: OT }) : new Po.Balanced({ ot: OT }), autoTimer = null, autoPlan = null;
function click(sel) { var el = document.querySelector(sel); if (!el) throw new Error("autoplay: 找不到按钮 " + sel); if (el.disabled) throw new Error("autoplay: 按钮不可用 " + sel); el.click(); }
function sig(s) { return [s.talent, s.E.toFixed(2), s.S.toFixed(2), s.Pr.toFixed(2), s.C.toFixed(2), s.M, s.r.zhou, s.r.lin, s.r.chen, s.progress.toFixed(2), s.completed, s.level, s.log.events_handled, Object.keys(s.owned).length, s.dp_week].join(","); }
function autoStep() {
  clearTimeout(autoTimer);
  autoTimer = setTimeout(function () {
    try {
      var s = G.sim;
      if (G.phase === "intro") return click('[data-act="start"]');
      if (G.phase === "report") {
        if (Q.stopat && s.w >= +Q.stopat) { document.title = "AUTOPLAY_STOP"; return; }
        return click(G.ended ? '[data-act="toend"]' : (s.weekend_pending ? '[data-act="to_weekend"]' : '[data-act="next"]'));
      }
      if (Q.stopstory && G.phase === "week" && G.feedback.join("").length && s.notes.some(function (n) { return n.type === "story"; }) && !G.modal) { document.title = "AUTOPLAY_STOP"; return; }
      if (G.phase === "weekend") {
        if (Q.stopwk && s.w < +Q.stopwk) { /* 继续 */ }
        else if ((Q.stopweekend || Q.stopwkresult) && (Q.stopwkresult ? G.weekendDone : !G.weekendDone)) { document.title = "AUTOPLAY_STOP"; return; }
        if (G.weekendDone) return click('[data-act="wk_next"]');
        if (s.g("v14", false) && autoPol.shop_choice && !G.outOpen) { var sid = autoPol.shop_choice(s); if (sid && s.buy(sid)) { save(); render(); return; } }
        if (G.autoWcW !== s.w) { G.autoWcW = s.w; G.autoWc = autoPol.weekend_choice ? autoPol.weekend_choice(s) : "rest"; }
        var wc = G.autoWc, wo = s.weekend_opt(wc);
        if (!wo || (wo.M < 0 && s.M < -wo.M)) wc = "rest";
        if ((wc === "feast" || wc === "trip") && !G.outOpen) return click('[data-act="wk_out"]');
        return click('[data-act="wk"][data-w="' + wc + '"]');
      }
      if (G.phase === "end") {
        var t = $("logbox").value, lg = JSON.parse(t);
        var r = document.createElement("div"); r.id = "autotest"; r.textContent = "AUTOTEST ended=" + s.ended + " weeks=" + lg.weeks.length + " level=" + s.level + " logBytes=" + t.length + " errors=" + errors.length + " sig=" + sig(s);
        document.body.appendChild(r); document.title = errors.length ? "ERROR" : "AUTOPLAY_DONE"; return;
      }
      if (Q.stopweek && G.phase === "week" && s.w >= +Q.stopweek && (!G.modal || Q.stopmodal) && s.ap_left === (Q.stopmodal ? s.ap_this_week : s.ap_this_week)) {
        if (Q.stopmodal && !G.modal) return click('[data-act="' + Q.stopmodal + '"]');
        document.title = "AUTOPLAY_STOP"; return;
      }
      if (G.modal) {
        var m = G.modal;
        if (m.type === "interact") return click('[data-act="do_interact"][data-npc="' + autoPlan.split(":")[1] + '"]');
        if (m.type === "personal") return click('[data-act="do_p"][data-p="' + autoPlan + '"]');
        if (m.type === "event") {
          // 引擎是逐件调用策略的（前一件的结果会影响后一件的选择），所以先在副本上用「均衡」策略跑一遍，记录它的选择
          if (!m.autoSel) {
            var rec = {}, c = Object.create(Eng.Sim.prototype), raw = JSON.parse(JSON.stringify(Object.assign({}, s, { policy: null, rng: null, P: null })));
            Object.assign(c, raw); c.P = s.P; c.rng = new Eng.Mulberry(0); c.rng.a = s.rng.a;
            c.queue = raw.queue; // 副本里的事件对象带同样的 id
            c.policy = { chen_choice: function (x) { var v = autoPol.chen_choice(x); rec.chain = v || "silent"; return v; },
              disturb_choice: function (x, e) { var v = autoPol.disturb_choice(x, e); rec[e.id] = v; return v; },
              expense_choice: function (x, e) { var v = autoPol.expense_choice(x, e); rec[e.id] = v; return v; },
              rent_choice: function (x, e) { var v = autoPol.rent_choice(x, e); rec[e.id] = v; return v; },
              daily_choice: function (x, e) { var v = autoPol.daily_choice(x, e); rec[e.id] = v; return v; } };
            c.spend("event"); m.autoSel = rec;
          }
          var evs = s.peekEvents();
          for (var i = 0; i < evs.length; i++) {
            var e = evs[i]; if (!needsChoice(e)) continue;
            var k = e.kind === "chain" ? "chain" : e.id;
            if (m.sel[k]) continue;
            var v = m.autoSel[k];
            if (e.kind === "expense" && s.M < e.cost) v = "skip";
            return click('[data-act="sel"][data-k="' + k + '"][data-v="' + v + '"]');
          }
          return click('[data-act="do_event"]');
        }
        return click('[data-act="close"]');
      }
      if (OT && !s.ot_used && s.ap_left === s.ap_this_week && autoPol.wants_overtime(s)) return click('[data-act="overtime"]');
      if (s.ap_left <= 0) return click('[data-act="endweek"]');
      var a = autoPol.choose(s); autoPlan = a;
      if (a === "project" || a === "manage") return click('[data-act="' + a + '"]');
      if (a === "event") return click(s.queue.length ? '[data-act="event"]' : '[data-act="project"]');
      if (a.indexOf("interact") === 0) return click('[data-act="interact"]');
      // 个人事务：rest / rest+ / treat / housing
      if ((a === "rest+" && (s.M < s.P.restp_cost || s.broke)) || (a === "treat" && s.M < s.P.treat_cost) || (a === "housing" && (s.housing || s.M < s.P.housing_cost))) autoPlan = "rest";
      return click('[data-act="personal"]');
    } catch (e) { reportErr(e); }
  }, +(Q.speed || 15));
}

Store.rotateLastLog();
newGame();
G.storeReset = STORE_RESET;
render();
window.__G = function () { return G; };
window.__fbPayload = function () { return FB.buildMailPayload(); }; // 自测用：查看将要发送的内容（不发送）
