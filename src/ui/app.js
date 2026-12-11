/* 界面层（场景 UI）：只做展示与输入；规则全部在 src/engine/sim.js。
 * URL 参数：?ot=1 加班开关  ?dd=D1|D2|off 动态难度  ?debug=1 调试面板  ?seed=N 固定种子  ?font=s|m|l
 *   ?autoplay=1 自动试玩（按「均衡」策略点真实按钮，冒烟测试用；&autopol=random|projfirst 换策略）
 *   ?stopat=N 自动试玩停在第 N 周周报  ?stopweek=N 停在第 N 周开头（&stopmodal=event|interact|personal）  ?speed=ms
 *   ?mocksend=ok|fail 反馈发送自测（不真发）  ?guide=0|1 */
import { VERSION, VERSION_SHORT, RULES } from "../version.js?v=0.10.0";
import * as Eng from "../engine/sim.js?v=0.10.0";
import * as Po from "../engine/policies.js?v=0.10.0";
import { PARAMS } from "../content/params.js?v=0.10.0";
import TZ from "../content/text_zh.js?v=0.10.0";
import TE from "../content/text_en.js?v=0.10.0";
import TX from "../content/text_v09.js?v=0.10.0";
import T16 from "../content/text_v16.js?v=0.10.0";
import T18 from "../content/text_v18.js?v=0.10.0";
import { TEXT_V18 } from "../content/events_v18.js?v=0.10.0";
import { profileParams, mbtiTalents, MBTI_LETTERS } from "../content/profile.js?v=0.10.0";
import * as Scene from "./scene_svg.js?v=0.10.0";
import * as Detail from "./detail.js?v=0.10.0";
import { fmt, esc, $, pick, moneyNum, btn, card, p } from "./util.js?v=0.10.0";
import * as Store from "../state/storage.js?v=0.10.0";
import { createFeedback } from "../telemetry/feedback.js?v=0.10.0";
import * as Stats from "../telemetry/stats.js?v=0.10.0";

var STORE_RESET = Store.checkVersion(VERSION_SHORT);
// 0.9 语言：中文 / English。T 是当前语言包（模块级变量，切换语言时整体换掉）；app.js 里零散的界面字用 L(中, 英)。
function mergeText(base, x) { var o = Object.assign({}, base, x); o.survey = Object.assign({}, base.survey, { q: base.survey.q.concat(x.survey2) }); return o; }
// 0.9.2：并入 text_v16（桌上物件、话题聊天、林总鼓励、新引导）；notes / 场景 / 精力提示并进原有的键
function addV16(t, x) {
  t.chat = x.chat; t.rest = x.rest; t.v17 = x.v17; t.housingIntro = x.housingIntro; t.guide = x.guide; t.energyTip = x.energyTip;
  t.notes = Object.assign({}, t.notes, { encourage: x.notes16.encourage, obs_fail: x.notes16.obs_fail, grace: x.notes16.grace });
  t.detail = Object.assign({}, t.detail, { scenes: Object.assign({}, t.detail.scenes, x.scenes) });
  return t;
}
// 0.10.0：并入 text_v18（推进三种做法、评估前提醒、小里程碑、周报生活句、短问卷）和按职级分开的事件文字
function addV18(t, x, ev) {
  t.v18 = x; t.daily = Object.assign({}, t.daily, ev); t.ms = Object.assign({}, t.ms); Object.keys(x.ms).forEach(function (k) { t.ms["s_" + k] = x.ms[k]; }); t.endThanks = x.endThanks;
  t.notes = Object.assign({}, t.notes, { pm_bad: x.pm.fb.boldBad });
  t.detail = Object.assign({}, t.detail, { scenes: Object.assign({}, t.detail.scenes, { obs_fail: [x.obsFailScene] }) });
  return t;
}
var TEXTS = { zh: addV18(addV16(mergeText(TZ, TX.zh), T16.zh), T18.zh, TEXT_V18.zh), en: addV18(addV16(mergeText(TE, TX.en), T16.en), T18.en, TEXT_V18.en) };
var LANG = "zh", T = TEXTS.zh;
function L(zh, en) { return LANG === "en" ? en : zh; }
function setLang(l) {
  if (!TEXTS[l]) return;
  LANG = l; T = TEXTS[l];
  document.documentElement.lang = l === "en" ? "en" : "zh-CN";
  document.title = l === "en" ? "One More Career · Test build" : "再上一次班 · 测试版";
  var pr = Store.loadPrefs(); pr.lang = l; Store.savePrefs(pr);
  if (G && G.log && G.log.ui) uiLog().lang = (uiLog().lang || []).concat([{ t: Date.now(), lang: l, phase: G.phase }]);
}
function talName(k) { return (T.talent[k] || [k])[0]; }
var NPCS = Eng.NPCS;
var Q = {}; location.search.replace(/^\?/, "").split("&").forEach(function (kv) { if (!kv) return; var p = kv.split("="); Q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || "1"); });
var DD = (Q.dd && PARAMS[Q.dd]) ? Q.dd : "D1";
// 0.10.0：测试者专属链接 ?t=名字（限 20 字，只留字母、数字、汉字、- _），存本机，写进日志和邮件标题
function cleanTester(x) { return String(x || "").replace(/[^A-Za-z0-9_\-\u4e00-\u9fff]/g, "").slice(0, 20); }
var TESTER = (function () {
  var t = Q.t !== undefined ? cleanTester(Q.t) : "";
  try { if (t) localStorage.setItem("omc_tester", t); else t = cleanTester(localStorage.getItem("omc_tester")); } catch (e) {}
  return t;
})();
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
  if (ev.kind === "generic") s = ev.team ? (ev.sub ? fmt(T.people.teamEv, { n: T.people.names[ev.sub], r: subRole(ev.sub) }) : T.ev.team) : (ev.did ? T.daily[ev.did].t : (ev.opp ? pick(T.ev.opp, ev.id) : pick(T.ev.generic, ev.id)));
  else if (ev.kind === "review") s = T.ev.review[ev.who];
  else if (ev.kind === "chain") s = T.ev.chain;
  else if (ev.kind === "expense") s = fmt(T.ev.expense, { name: T.ev.expName[ev.name] || ev.name });
  else if (ev.kind === "disturb") s = fmt(T.ev.disturb[ev.dtype], { who: T.npc[ev.who] });
  return s;
}
function subRole(id) { var t = (G && G.sim && G.sim.team || []).filter(function (x) { return x.id === id; })[0]; return t ? T.people.roles[t.role] : ""; }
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
// ---------- 0.9 场景路由：title（开始页）→ create（角色创建）→ week（工位）→ report（结算）→ weekend（家）→ … → end ----------
// 弹层（G.modal / G.focus）和细节场景（G.dq）叠在当前场景上，不是新的 phase。
function freshG(phase) {
  G = { sim: null, human: human(), phase: phase || "title", modal: null, feedback: [], ms: {}, stage: { idx: 0, pts: 0, level: 0 },
    lastVis: null, dq: [], dc: {}, dWeek: {}, log: { meta: { game: "再上一次班", version: VERSION, rules: RULES, dd: DD, overtime_switch: OT, lang: LANG,
      started: new Date().toString(), ua: navigator.userAgent, screen: screen.width + "x" + screen.height }, weeks: [], end: null } };
  if (TESTER) G.log.meta.tester = TESTER;
  initUi();
}
function statCtx() { var m = (G && G.log && G.log.meta) || {}; return { version: VERSION_SHORT, id: m.anon || Stats.runId(), tester: TESTER }; }
function statTrack(name, extra) { try { Stats.track(name, statCtx(), extra); } catch (e) {} }
function startCreate() {
  var seed = Q.seed ? parseInt(Q.seed, 10) : (Math.floor(Math.random() * 1e9) + 1);
  freshG("create");
  // 简历：投几家才拿到 offer 只由种子决定（独立随机数流，不动规则引擎的随机数）
  var rr = new Eng.Mulberry((seed * 7919 + 13) >>> 0), x = rr.random();
  G.cr = { step: 0, seed: seed, major: null, company: null, mbti: [null, null, null, null], mbtiMode: null, fails: x < 0.35 ? 0 : x < 0.75 ? 1 : 2, sent: [], offer: null };
  G.log.meta.seed = seed; G.log.meta.anon = Stats.newRunId(); G.log.meta.device = Stats.deviceClass();
  Store.clearRun();
}
function companyName(i) { var c = G.cr || G.prof || {}; return T.create.names[c.company || "big"][i % 3]; }
function finishCreate() {
  var c = G.cr, h = G.human;
  var mbti = c.mbti.every(Boolean) ? c.mbti.join("") : null;
  var P = profileParams(PARAMS[DD], c.major || "cs", c.company || "big");
  var sim = new Eng.Sim(P, h, { seed: c.seed, weeks: 20, talentPool: mbtiTalents(mbti, P.talents) });
  G.sim = sim;
  G.prof = { major: c.major || "cs", company: c.company || "big", mbti: mbti, mbtiMode: c.mbtiMode || "skip", firm: c.offer, fails: c.sent.length - 1 };
  Object.assign(G.log.meta, { seed: c.seed, talent: sim.talent, major: G.prof.major, company: G.prof.company, mbti: mbti, mbti_mode: G.prof.mbtiMode, resume_fails: G.prof.fails, firm: c.offer });
  G.lastVis = vis(sim);
  statTrack("start", { lang: LANG });
  c.step = 4;
  save();
}
function beginWeek() {
  var s = G.sim;
  if ((s.w % 4) === 0) G.monthStart = { w: s.w + 1, M: s.M, completed: s.completed, acts: {}, outings: 0 };
  s.next_week();
  G.phase = "week"; G.feedback = []; G.modal = null; G.focus = null; G.ceremony = false;
  G.weekStartedAt = Date.now(); G.weekFirstTap = {};
  G.startNotes = s.notes.slice(); G.startNotesN = s.notes.length;
  G.weekLog = { w: s.w, focus: s.focus, ap: s.ap_this_week, crisis_cut: !!s.crisis_last, overtime: false,
    start_notes: G.startNotes.map(noteKey), new_events: s.queue.map(function (e) { return evLabel(e) + (e.worsened ? "[恶化]" : ""); }), lang: LANG,
    actions: [], visible_start: vis(s), hidden_start: s.snap() };
  sceneTriggersWeekStart(s);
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
    else if (s.v18() && s.last_pm && s.last_pm.bad) { /* 冒进出岔子：只说返工那句，不说「往前推了」也不说「到顶」 */ }
    else if (s.progress > pre.progress + 1e-9) fb.push(fmt(T.fb.project, { p: projName(s) }));
    else if (s.blocked_reviewer()) fb.push(fmt(T.blockTitle + L("：", ": ") + T.block[s.blocked_reviewer()], { rel: vis(s).rel[s.blocked_reviewer()] }));
    else fb.push(s.dd_cap_mult < 1 ? T.capLeave : T.capHit);
    if (s.v18() && s.last_pm && kind === "project") {   // 0.10.0：这次用了哪种做法
      var lp = s.last_pm, PF = T.v18.pm.fb;
      fb.push(lp.mode === "bold" ? (lp.bad ? PF.boldBad : PF.bold) : lp.mode === "help" ? fmt(PF.help, { n: T.npc[lp.who] }) : PF.safe);
      (G.weekLog.pm = G.weekLog.pm || []).push(lp.mode + (lp.bad ? "!" : ""));
    }
  } else if (kind === "event") {
    newNotes.filter(function (x) { return x.type === "handled"; }).forEach(function (x) {
      var ev = x.ev, line = eventFeedback(x, ev, choices);
      if (line) fb.push(line);
      if (ev.kind === "generic" && ev.did && x.opt) {
        if (x.tal && x.tal.length) {
          var tn = T.talNote[s.talent] || {}, tline = null;
          ["no", "help", "unlock", "fx"].forEach(function (k) { if (!tline && x.tal.indexOf(k) >= 0 && tn[k]) tline = tn[k]; });
          if (tline) fb.push(L("（" + talName(s.talent) + "）", "(" + talName(s.talent) + ") ") + tline);
        }
        if (x.risk === true) fb.push(T.fb.riskGood); else if (x.risk === false) fb.push(T.fb.riskBad);
        var tl = taken.filter(function (t) { return t.id === ev.id; })[0]; if (tl) { tl.picked = x.opt; tl.tal = x.tal || []; tl.risk = x.risk; }
      }
    });
  } else if (kind === "interact") {
    var n = a.split(":")[1];
    var chatN = newNotes.filter(function (x) { return x.type === "chat"; })[0];
    fb.push(fmt((chatN && T.chat.fb[chatN.k || "none"]) || T.chat.fb.none, { n: T.npc[n] }));
    newNotes.forEach(function (x) { if (x.type === "story" && T.story[x.id]) fb.push(T.story[x.id]); });
    newNotes.forEach(function (x) { if (x.type === "chen_try") fb.push(T.fb.chenTry); if (x.type === "chen_fixed") fb.push(T.fb.chenFixed); if (x.type === "obs_lowered") fb.push(T.notes.obs_lowered); if (x.type === "obs_mentor") fb.push(T.notes.obs_mentor); });
  } else if (kind === "manage") fb.push(T.fb.manage);
  else if (kind === "rest") fb.push(T.fb.rest);
  else if (kind === "rest+") fb.push(T.fb.restp);
  else if (kind === "treat") fb.push(T.fb.treat);
  else if (kind === "housing") fb.push(T.fb.housing);
  newNotes.forEach(function (x) { if (x.type === "chen_fixed") queueScene("chen_fixed"); });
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
  var acts0 = 0; for (var ak0 in s.week_ap) acts0 += s.week_ap[ak0];
  var healthy = s.E >= 30 && s.S < 60 && !s.sick && (!s.v18() || acts0 >= 2);   // 0.10.0：零操作 / 很少操作的周不算「状态健康周」
  G.stage.pts += 30 * launches + 10 * ups + (healthy ? 3 : 0) + 10 * smallMs(s);
  G.stage.pts = Math.min(G.stage.pts, 100);
  G.stage.idx = G.stage.pts < 30 ? 0 : G.stage.pts < 70 ? 1 : 2;
  v.stage = T.stages[G.stage.idx];
  if (G.monthStart) { var wa0 = s.week_ap; for (var ak in wa0) G.monthStart.acts[ak] = (G.monthStart.acts[ak] || 0) + wa0[ak]; }
  var rep = buildReport(prev, v, s, G.stage.idx > oldIdx);
  if (s.w % 2 === 0 || ended) statTrack("week", { w: s.w, lv: s.level });
  G.bankHist = G.bankHist || []; (s.money_log || []).forEach(function (it) { if (it.d) G.bankHist.push({ w: s.w, k: it.k, d: it.d }); });
  G.report = rep; G.ended = ended; G.phase = "report";
  G.weekLog.week_actions = Object.assign({}, s.week_ap); G.weekLog.ap_unused = s.ap_left;
  G.weekLog.notes = s.notes.map(noteKey); G.weekLog.visible_end = v; G.weekLog.hidden_end = s.snap();
  G.weekLog.report = rep.lines.concat(rep.ms).concat(rep.hints); G.weekLog.stage_pts = G.stage.pts;
  G.log.weeks.push(G.weekLog);
  if (ended) statTrack("end", { w: s.w, lv: s.level, end: s.ended });
  if (ended) G.log.end = { ended: s.ended, week: s.w, level: s.level, level_weeks: s.level_week, completed: s.completed, obs: s.obs_result, chen: s.chen_tag, housing: s.housing, owned: Object.keys(s.owned), dp_week: s.dp_week, final_visible: v, final_hidden: s.snap(), finished: new Date().toString() };
  G.lastVis = v;
  sceneTriggersWeekEnd(s, nlStart);
  save(); render();
}

// ---------- 0.10.0：第 4–8 周的小里程碑（只用于展示，每周最多一个；加小阶段积累 10 点，卡在初级的人也能看到往前走） ----------
function smallMs(s) {
  if (!s.v18() || s.w < 3 || s.w > 10) return 0;
  G.msWeek = G.msWeek || {};
  if (G.msWeek[s.w]) return 0;
  var wa = s.week_ap, acts = 0; for (var ka in wa) acts += wa[ka];
  if (acts < 2) return 0;   // 零操作 / 很少操作的周不发小里程碑
  var list = [
    ["review", s.g1 || s.completed >= 1],
    ["own", s.log.events_handled >= 4],
    ["praise", (wa.project || 0) >= 2 && s.S < 60],
    ["skill", tier.P(s.Pr) >= 1],
    ["settle6", s.w >= 6 && !Object.keys(G.msWeek).some(function (k) { return +k >= 4; })],
    ["settle8", s.w >= 8 && Object.keys(G.msWeek).filter(function (k) { return +k >= 4; }).length < 2]
  ];
  for (var i = 0; i < list.length; i++) {
    var k = list[i][0];
    if (list[i][1] && !G.ms["s_" + k] && (s.w >= 4 || k === "review" || k === "own")) { G.ms["s_" + k] = s.w; G.msWeek[s.w] = k; G.msNew = k; return 1; }
  }
  return 0;
}
function recogNames(s) {
  var need = s.P.gate_need;
  return NPCS.filter(function (n) { return s.r[n] < need; }).map(function (n) { return T.npc[n]; }).join(L("、", " and "));
}
// 评估前一周的提醒：只说定性的「卡在哪」（最多两条），不显示数值
function evalSoonText(s) {
  var nx = s.eval_next(), V = T.v18.soon, m = [];
  if (!nx) return null;
  if (nx.obs) {
    var ml = s.obs_met_last || [false, false, false];
    var miss = [];
    if (!ml[0]) miss.push(V.obs.d); if (!ml[1]) miss.push(V.obs.r); if (!ml[2]) miss.push(V.obs.s);
    var met = 3 - miss.length;
    return V.obsHead + (met >= s.obs_goals_needed ? V.obsOk : fmt(V.list, { list: miss.slice(0, 2).join(L("；", "; ")) }));
  }
  var e = nx.e;
  if (s.completed < e.proj) m.push(e.proj - s.completed >= 2 ? V.projN : V.proj1);
  if (s.recog_count() < s.recog_need(e)) m.push(fmt(V.recog, { who: recogNames(s) }));
  if (s.S >= e.S - 8) m.push(V.S);
  if (s.Pr < e.P) m.push(V.P);
  if (s.C < e.C) m.push(V.C);
  return V.head + (m.length ? fmt(V.list, { list: m.slice(0, 2).join(L("；", "; ")) }) : V.ok);
}
function obsFailList(s) {
  var ml = s.obs_met_last || [false, false, false], V = T.v18.soon.obs, m = [];
  if (!ml[0]) m.push(V.d); if (!ml[1]) m.push(V.r); if (!ml[2]) m.push(V.s);
  return m.join(L("；", "; "));
}
function actsN(s) { var n = 0; for (var k in s.week_ap) n += s.week_ap[k]; return n; }
function stageCells() {
  var p0 = G.stage.pts, n = p0 >= 100 ? 3 : p0 >= 70 ? 2 : p0 >= 30 ? 1 : 0, c = "";
  for (var i = 0; i < 3; i++) c += i < n ? "▰" : (i === n ? "◩" : "▱");
  return T.v18.stageLab + " " + c + " " + T.stages[G.stage.idx];
}
// 周报的生活句：按这周做了多少、压力、忙不忙选，最近 6 周用过的句子不重复
function lifeLine(s) {
  var wa = s.week_ap, acts = 0; for (var k in wa) acts += wa[k];
  var Lf = T.v18.life, pool = acts <= 1 ? Lf.idle : tier.S(s.S) >= 1 ? Lf.tense : (acts >= 3 && (wa.project || 0) + (wa.event || 0) >= 2) ? Lf.busy : Lf.calm;
  G.lifeHist = G.lifeHist || [];
  var st = s.w % pool.length, pickL = pool[st];
  for (var i = 0; i < pool.length; i++) { var c = pool[(st + i) % pool.length]; if (G.lifeHist.indexOf(c) < 0) { pickL = c; break; } }
  G.lifeHist.push(pickL); if (G.lifeHist.length > 6) G.lifeHist.shift();
  return pickL;
}
function buildReport(a, b, s, stageUp) {
  var Lines = [], ms = [], hints = [];
  var wa = s.week_ap, parts = [];
  ["project", "event", "interact", "manage", "rest", "treat", "housing"].forEach(function (k) { if (wa[k]) parts.push(T.actName[k] + (wa[k] > 1 ? (T.times[wa[k]] || "") : "")); });
  Lines.push(parts.length ? fmt(T.repActs, { list: parts.join(LANG === "en" ? ", " : "、") }) : T.repNoAct);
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
    else if (n.type === "obs_fail" && s.v18()) txt = T.notes.obs_fail + " " + fmt(T.v18.obsFail, { list: obsFailList(s) });
    else if (n.type === "eval_miss") txt = evalMissText(s, n.to === 2 ? s.P.eval2 : s.P.eval1);
    else if (n.type === "recovered") txt = T.notes.recovered;
    else if (n.type === "encourage") txt = (T.notes.encourage || {})[n.tip];
    else if (n.type === "chat") txt = null;
    else txt = (typeof T.notes[n.type] === "string") ? T.notes[n.type] : noteStoryText(n);
    if (txt && !seen[k]) { seen[k] = 1; Lines.push(txt); }
  });
  var eEnd = tier.E(s.E);
  if (s.w === 1 && s.v16()) Lines.push(T.notes.grace);   // 新手期的一句提示，不写具体数字
  if (a.prog !== b.prog && s.notes.slice(G.startNotesN || 0).every(function (n) { return n.type !== "launch"; })) Lines.push(fmt(T.repProg, { p: b.proj, a: a.prog, b: b.prog }));
  NPCS.forEach(function (n) { if (a.rel[n] !== b.rel[n]) Lines.push(fmt(T.repRel, { n: T.npc[n], a: a.rel[n], b: b.rel[n] })); });
  if (a.E !== b.E) Lines.push(fmt(T.repE, { a: a.E, b: b.E }));
  if (a.S !== b.S) Lines.push(fmt(T.repS, { a: a.S, b: b.S }));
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
      else if (k === "launch_bonus") line = fmt(LAB.launch_bonus, { m: moneyNum(d) });
      else if (k === "fx") line = fmt(d < 0 ? LAB.fxOut : LAB.fxIn, { m: abs });
      else line = fmt(d < 0 ? LAB.fxOut : LAB.fxIn, { m: abs });
      if (line) parts2.push(line);
    });
    Lines.push(fmt(LAB.line, { a: moneyNum(m0), b: moneyNum(m1), list: parts2.join(LANG === "en" ? ", " : "，") }));
  } else if (a.M !== b.M) Lines.push(fmt(T.repM, { a: a.M, b: b.M }));
  if (a.P !== b.P) Lines.push(fmt(T.repSkill, { b: b.P }));
  if (a.C !== b.C) Lines.push(fmt(T.repCollab, { b: b.C }));
  if (stageUp) Lines.push(fmt(T.repStage, { s: T.stages[G.stage.idx], h: T.stageHint[G.stage.idx] }));
  // 里程碑
  function M(key, cond) { if (cond && !G.ms[key]) { G.ms[key] = s.w; ms.push(T.ms[key]); } }
  M("first_launch", s.completed >= 1); M("recog1", s.recog_count() >= 1); M("recog2", s.recog_count() >= 2);
  M("promote1", s.level >= 1); M("promote2", s.level >= 2); M("obs_success", s.obs_result === "success");
  M("chen_fixed", s.chen_fixed); M("housing", s.housing); M("dp", s.dp_week !== null);
  if (G.msNew) { ms.push(T.ms["s_" + G.msNew] || T.v18.ms[G.msNew]); G.msNew = null; }
  if (s.v18() && actsN(s) >= 2) Lines.push(stageCells());   // 零操作周不报阶段（避免「稳定期」对不上）
  // 下周提示
  var b2 = s.blocked_reviewer();
  if (b2) hints.push(fmt(T.hints.block, { n: T.npc[b2] }));
  if (s.sick) hints.push(T.hints.sick);
  if (s.E < 15) hints.push(T.hints.exhausted || T.hints.tired);
  else if (s.E < 30) hints.push(T.hints.tired);
  if (s.S >= 60) hints.push(T.hints.stressed);
  if (s.worsened_count() >= 2) hints.push(T.hints.pile);
  if (s.v18()) { var es = evalSoonText(s); if (es) hints.unshift(es); }   // 0.10.0：评估前一周提前说卡在哪
  if (s.obs_enabled) {
    if (s.w === 3) Lines.push(T.obsFore.w3_end);
    if (s.w === 4) Lines.push(T.obsFore.w4_end);
    if (s.w === 5) { Lines.push(T.obsFore.w5_report); if (s.queue.length >= 2) Lines.push(T.obsFore.w5_pile); }
  }
  if (T.energyLife) {
    var band = eEnd === 0 ? "zero" : eEnd === 1 ? "low" : "ok";
    var pool = T.energyLife[band];
    var li = s.w % pool.length;
    if (G.lastEnergyLine === pool[li] && pool.length > 1) li = (li + 1) % pool.length;
    G.lastEnergyLine = pool[li];
    Lines.push(band === "ok" && s.v18() ? lifeLine(s) : pool[li]);
    if (band !== "ok") {
      G.tiredStreak = (G.tiredStreak || 0) + 1;
      if (G.tiredStreak === 2) Lines.push(pick(T.energyCare, s.w));
    } else G.tiredStreak = 0;
  }
  if (s.M < (s.P.broke_M != null ? s.P.broke_M : s.msc(20))) hints.push(T.hints.broke);
  if (s.level === 2 && s.morale < 60) hints.push(T.hints.morale);
  return { lines: Lines, ms: ms, hints: hints, month: monthReport(s) };
}
function recogMissLine(s) {
  var need = s.P.gate_need, who = NPCS.filter(function (n) { return s.r[n] < need; });
  var lin = who.indexOf("lin") >= 0;
  var others = who.filter(function (n) { return n !== "lin"; });
  var list = others.map(function (n) { return T.npc[n]; }).join(L("、", " and "));
  var M = T.notes.missing;
  if (lin && others.length) return fmt(M.recogLinAndOthers, { list: list });
  if (lin) return M.recogLin;
  if (others.length === 1) return fmt(M.recogWho, { n: list });
  if (others.length > 1) return fmt(M.recogWhos, { list: list });
  return M.recog;
}
// 评估没过差什么：上线、认可给实打实的次数 / 人数；技术、协作、压力只给大致档位（隐藏数值保持隐藏）
function missParts(s, e) {
  var m = [], V = T.v17.miss, need = s.recog_need(e);
  if (s.completed < e.proj) m.push(fmt(V.proj, { a: s.completed, b: e.proj, d: e.proj - s.completed }));
  if (s.recog_count() < need) m.push(fmt(V.recog, { a: s.recog_count(), b: need, who: recogMissLine(s) }));
  if (s.Pr < e.P) m.push(V.P[e.P - s.Pr <= 8 ? 0 : 1]);
  if (s.C < e.C) m.push(V.C[e.C - s.C <= 8 ? 0 : 1]);
  if (s.S >= e.S) m.push(V.S);
  return m;
}
function evalMissText(s, e) {
  return fmt(T.notes.eval_miss, { list: missParts(s, e).join(L("；", "; ")) });
}

// ---------- 渲染 ----------

// ---------- 0.7 场景界面（只改展示，不改规则） ----------
function savePrefs() { var pr = Store.loadPrefs(); pr.font = G.font; Store.savePrefs(pr); }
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
  b.classList.toggle("scene-on", G.phase === "week" || G.phase === "report" || G.phase === "weekend");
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
function plateText(level) { return T.card.plate[Math.min(2, level || 0)]; }
function monthInfo(w) {
  var month = Math.floor((w - 1) / 4) + 1;
  var inMonth = (w - 1) % 4; // torn pages
  return { month: month, torn: inMonth, label: L("第" + month + "月", "Month " + month) };
}
function evalCountdown(s) {
  var cutoff = s.g ? s.g("a3_cutoff", 16) : 16;
  if (s.level >= 2) {
    var end = (s.level_week[2] || s.w) + 4;
    var left = end - s.w;
    if (left <= 0) return L("试岗本周结束", "Trial ends this week");
    return L("试岗还剩 " + left + " 周", left + (left > 1 ? " weeks" : " week") + " left in trial");
  }
  if (s.level === 0) {
    var e = s.P.eval1 || {};
    var start = e.start || 8, every = e.every || 2;
    var cand = start;
    while (cand < s.w) cand += every;
    if (cand > cutoff) return L("评估窗口已过", "Review window has passed");
    var d = cand - s.w;
    return d === 0 ? L("本周有晋升评估", "Promotion review this week") : L("距晋升评估 " + d + " 周", d + (d > 1 ? " weeks" : " week") + " to review");
  }
  var e2 = s.P.eval2 || {};
  var base = (s.level_week[1] || 1) + (e2.min_stage_weeks || 4);
  var every2 = e2.every || 1;
  var c2 = base;
  while (c2 < s.w) c2 += every2;
  var d2 = c2 - s.w;
  return d2 === 0 ? L("本周有晋升评估", "Promotion review this week") : L("距晋升评估 " + d2 + " 周", d2 + (d2 > 1 ? " weeks" : " week") + " to review");
}
// 0.7：关系只通过消息语气体现（每人一套口吻，按关系档位取一句；纯展示）
var TONE_EN = {
  zhou: ["(Read, no reply)", "\"Mm.\"", "\"I'll look at the code later.\"", "\"This part's really clean. Put it straight up for review next time.\"", "\"If you're unsure about anything, just come ask me. Don't sit on it.\""],
  lin: ["\"Noted.\"", "\"Give me a progress update.\"", "\"Don't let this week's work slip. Flag problems early.\"", "\"Nice work last time. Keep it up.\"", "\"You take the lead on next week's plan. I trust you.\""],
  chen: ["(Read, no reply)", "\"Oh, okay.\"", "\"Lunch together?\"", "\"I checked that API for you, looks fine~\"", "\"Call me if you need anything! Bubble tea's on me\""]
};
var TONE = {
  zhou: ["（已读，没回）", "「嗯。」", "「代码我晚点看。」", "「这块你写得挺干净，下次评审直接提。」", "「有啥拿不准的直接来问我，别憋着。」"],
  lin: ["「收到。」", "「进度同步一下。」", "「这周的事别拖，有问题早说。」", "「上次那个做得不错，继续。」", "「下周的方案你来牵头吧，我信你。」"],
  chen: ["（已读，没回）", "「哦，好。」", "「中午一起吃饭吗？」", "「那个接口我帮你看过了，没问题～」", "「有事喊我！奶茶我请」"]
};
function relTone(n, s) {
  var r = Math.max(0, Math.min(4, tier.R(s.r[n])));
  var TT = LANG === "en" ? TONE_EN : TONE;
  return (TT[n] || TT.zhou)[r];
}

function apDots(s) {
  var dots = "";
  for (var i = 0; i < s.ap_this_week; i++) dots += i < s.ap_left ? "●" : "○";
  return dots;
}
var GUIDE = T16.zh.guide;
function maybeStartGuide() {
  GUIDE = T.guide;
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
  return (LANG === "en" ? ["Barely holding on", "A bit tired", "Energy's okay", "Full of energy"] : ["快撑不住了", "有点累", "精力还行", "精力充沛"])[tier.E(s.E)];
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
  if (kind === "weekend") return L("周末：选 " + weekendPickN(s) + " 项", "Weekend: pick " + weekendPickN(s));
  if (s.ap_left > 0) return L("本周还能做 " + s.ap_left + "/" + s.ap_this_week + " 件事", s.ap_left + "/" + s.ap_this_week + " things left this week");
  return L("本周的事做完了 0/" + s.ap_this_week, "Done for the week 0/" + s.ap_this_week);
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
  return '<button type="button" class="energy-lab morale' + (i === 0 ? " zero" : i === 1 ? " low" : "") + '" data-act="focus" data-obj="team" aria-label="' + esc(L("组里士气", "Team morale")) + '">' + esc(T.moraleChip[i]) + "</button>";
}
function trialWeekK(s) { return s.level === 2 ? Math.min(4, s.w - s.level_week[2] + 1) : 0; }
function energyChip(s) {
  var ring = (G.guideOn && GUIDE[G.guideStep] && GUIDE[G.guideStep].obj === "energy") ? " guide-ring" : "";
  return '<button type="button" class="energy-lab' + energyCls(s) + ring + '" data-act="energy_tip" aria-label="' + esc(L("精力", "Energy")) + '">' + esc(energyHudText(s)) + "</button>" + moraleChip(s) +
    (G.energyTip ? '<div class="energytip">' + esc(T.energyTip) + "</div>" : "");
}
function objectBadges(s) {
  var ap = s.ap_left > 0, rest = 0, chats = 0;
  if (ap) {
    rest = 1;
    if (s.M >= s.P.restp_cost && !s.broke) rest++;
    if (s.sick && s.M >= s.P.treat_cost) rest++;
    NPCS.forEach(function (n) { if (s.topics && s.topics[n]) chats++; });   // 咖啡杯：几个人「有由头」
  }
  var chain = s.queue.filter(function (e) { return e.kind === "chain"; }).length;
  return { computer: ap ? 1 : 0, phone: chain, folder: s.queue.length, coffee: chats, rest: rest, whiteboard: (ap && s.level >= 2) ? 1 : 0, calendar: 0 };
}
function hotspot(obj, label, style, n) {
  var ring = (G.guideOn && GUIDE[G.guideStep] && GUIDE[G.guideStep].obj === obj) ? " guide-ring" : "";
  var badge = (n && n > 0) ? '<span class="badge">' + (n > 9 ? "9+" : n) + "</span>" : "";
  return '<button class="hotspot' + ring + '" data-act="focus" data-obj="' + obj + '" style="' + style + '" aria-label="' + esc(label) + (n ? L("，" + n + "件", ", " + n) : "") + '">' +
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
    '<button data-act="project">p</button><button data-act="project" data-mode="safe">ps</button><button data-act="project" data-mode="bold">pb</button><button data-act="project" data-mode="help">ph</button><button data-act="event">e</button><button data-act="interact">i</button>' +
    '<button data-act="personal">pe</button><button data-act="manage">m</button><button data-act="endweek">end</button>' +
    '<button data-act="wk" data-w="rest">r</button><button data-act="wk" data-w="social">s</button>' +
    '<button data-act="wk" data-w="learn">l</button><button data-act="wk" data-w="cook">c</button><button data-act="wk_out">o</button><button data-act="wk" data-w="feast">f</button><button data-act="wk" data-w="trip">t</button>' +
    '<button data-act="wk_next">n</button><button data-act="to_weekend">w</button><button data-act="next">nx</button><button data-act="toend">te</button>' +
    "</div>";
}
function sceneHud(s, kind) {
  var mi = monthInfo(s.w);
  var date = kind === "weekend"
    ? '<div class="datechip"><b>' + esc(L("周末回家", "Weekend at home")) + "</b><span>" + esc(fmt(T.week, { w: s.w })) + "</span></div>"
    : '<div class="datechip"><b>' + esc(fmt(T.week, { w: s.w })) + "</b><span>" + esc(mi.label) + " · " + esc(evalCountdown(s)) + "</span></div>";
  return '<div class="hud"><div class="hud-bar">' + apBanner(s, kind) + "</div>" +
    '<div class="hud-row"><div class="hud-left">' + energyChip(s) + '</div><div class="hud-right">' + date +
    '<button class="menu" data-act="menu">' + esc(T.menu) + "</button></div></div></div>";
}
// 0.7.3：本周重点 + 观察期目标 / 卡点 / 新职位，一眼可见（测试反馈：场景版不清楚这周重点和考核目标）
function goalBar(s) {
  var ring = (G.guideOn && GUIDE[G.guideStep] && GUIDE[G.guideStep].obj === "goalbar") ? " guide-ring" : "";
  var fo = T.focus[s.focus] || [s.focus, ""], l1 = "<b>" + esc(fo[0]) + "</b>" + L("：", ": ") + esc((T.focusShort || {})[s.focus] || ""), l2 = "", cls = "";
  if (s.obs_active) {
    var met = s.obs_met_last || [false, false, false];
    cls = " obs";
    l2 = "<b>" + esc(L("观察期 " + s.obs_start + "–" + (s.obs_start + s.obs_len - 1) + "周", "Watch wk " + s.obs_start + "–" + (s.obs_start + s.obs_len - 1))) + "</b>·" + esc(L("需" + s.obs_goals_needed + "项：", "need " + s.obs_goals_needed + ": ")) +
      T.obsGoalsShort.map(function (g, i) { return '<span class="' + (met[i] ? "ok" : "no") + '">' + esc(g) + (met[i] ? "✓" : "✗") + "</span>"; }).join(" ");
  } else {
    var b = s.blocked_reviewer();
    if (b) { cls = " blk"; l2 = "<b>" + esc(T.blockTitle) + "</b>" + esc(L("：迭代在等" + T.npc[b] + "放行，先去找" + T.npc[b] + "聊聊", ": waiting on " + T.npc[b] + " to unblock the sprint — go talk to " + T.npc[b])); }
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
  var h = '<div class="promo-card"><div class="pc-badge">★</div><div class="pc-body"><b class="pc-title">' + esc(T.promo.title) + L("：", ": ") + esc(T.levels[s.level]) + "</b>";
  h += "<p>" + esc(fmt(T.promo.pay, { a: moneyNum(a0), b: moneyNum(b0), p: pct })) + "</p>";
  if (s.g("promo_pay_now", false)) h += "<p>" + esc(fmt(T.promo.now, { m: moneyNum(b0) })) + "</p>";
  h += '<p class="muted">' + esc(T.office[s.level]) + "</p></div></div>";
  return h;
}
function deskHotspots(s) {
  var b = objectBadges(s), h = "";
  h += hotspot("computer", L("电脑", "Computer"), "left:22%;top:28%;width:46%;height:22%", b.computer);
  h += hotspot("calendar", L("台历", "Calendar"), "left:72%;top:36%;width:24%;height:16%", b.calendar);
  h += hotspot("phone", L("手机", "Phone"), "left:4%;top:56%;width:26%;height:18%", b.phone);
  h += hotspot("rest", T.rest.spotLab, "left:4%;top:78%;width:27%;height:9%", b.rest);
  h += hotspot("folder", L("待办", "To-dos"), "left:32%;top:60%;width:34%;height:20%", b.folder);
  h += hotspot("coffee", L("找人聊", "Chat"), "left:70%;top:60%;width:26%;height:18%", b.coffee);
  h += hotspot("card", T.card.open, "left:33%;top:82%;width:34%;height:5%", 0);
  if (s.level >= 2) h += hotspot("whiteboard", L("白板 · 组员", "Whiteboard · team"), "left:3%;top:10%;width:34%;height:14%", b.whiteboard);
  return h;
}
function sceneDock(s) {
  var ring = (G.guideOn && GUIDE[G.guideStep] && GUIDE[G.guideStep].obj === "offwork") ? " guide-ring" : "";
  var h = '<div class="scene-dock">';
  if (OT && !s.ot_used && s.ap_left === s.ap_this_week && G.phase === "week") {
    h += '<button class="otbtn" data-act="overtime">' + esc(L("加班", "Overtime")) + "</button>";
  } else h += "<span></span>";
  h += '<button class="offwork' + ring + '" data-act="endweek">' + esc(L("下班", "Leave work")) + "</button>";
  h += '<button class="todobtn" data-act="todo" aria-label="' + esc(L("本周清单", "This week's list")) + '">☰ ' + esc(L("清单", "List")) + "</button>";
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
    traceDrink: true, plate: plateText(s.level), promoNew: promoNew(s), lab: svgLabels()
  });
  var h = '<div class="scene-root' + (G.ceremony ? " dim" : "") + (G.focus ? " zoomed" : "") + '">';
  h += '<div class="scene-top">' + sceneHud(s, "week") + goalBar(s);
  if (stressLevel(s) >= 3) h += '<div class="stresscue">' + esc(L("桌上越堆越乱，屏幕边贴满了便利贴。你有点绷不住了。", "Your desk keeps getting messier and the screen is ringed with sticky notes. You're close to cracking.")) + "</div>";
  else if (stressLevel(s) >= 2) h += '<div class="stresscue">' + esc(L("桌上开始乱了，屏幕边上多了几张便利贴。", "Your desk is getting messy, and a few more sticky notes have appeared around the screen.")) + "</div>";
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
  var low = ["phone", "folder", "coffee", "rest", "card"].indexOf(g.obj) >= 0;   // 讲桌面下半部分的物件时，说明条放到上面，不挡住它
  return '<div class="guide' + (low ? " top" : "") + '"><p>' + esc(g.text) + '</p><div class="row">' +
    btn("guide_skip", L("跳过", "Skip")) +
    btn("guide_next", G.guideStep >= GUIDE.length - 1 ? L("知道了", "Got it") : L("下一个", "Next"), "", ' class="btn primary"') +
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
// ---------- 0.9.2：找人聊（咖啡杯）。由头 = 最近和这个人发生过什么（引擎 s.topics） ----------
function topicThing(s, n, x) {
  if (!x) return "";
  if (T.daily[x]) return T.daily[x].t;
  if (T.ev.disturb && T.ev.disturb[x]) return fmt(T.ev.disturb[x], { who: T.npc[n] });
  return "";
}
function topicHint(s, n) {
  var tp = s.topics && s.topics[n];
  if (!tp) return null;
  var o = T.chat.hint[tp.k]; if (!o) return null;
  var thing = (tp.k === "worked" || tp.k === "friction") ? topicThing(s, n, tp.x).replace(/[。.!！?？]+$/, "") : "";
  if (thing && o.x) return fmt(o.x, { x: thing, n: T.npc[n] });
  return fmt(o[n] || o._, { n: T.npc[n] });
}
function chatListHtml(s, withIntro) {
  var colors = { zhou: "#6b8f71", lin: "#4d6d9a", chen: "#a56b62" }, h = withIntro ? p(T.chat.intro, "muted") : "";
  NPCS.forEach(function (n) {
    var hint = topicHint(s, n);
    h += '<div class="chat chatrow' + (hint ? " hot" : "") + '"><div class="av" style="background:' + colors[n] + '">' + esc(T.npc[n].slice(0, 1)) + '</div><div><div class="who">' + esc(T.npc[n]) + " · " + esc(vis(s).rel[n]) +
      (hint ? ' <span class="tag rec">' + esc(T.chat.tag) + "</span>" : "") + '</div><div class="bub">' + esc(hint || T.chat.none) + "</div></div></div>";
    if (s.ap_left > 0) h += btn("do_interact", fmt(T.chat.btn, { n: T.npc[n] }), npcRole(n), ' data-npc="' + n + '"' + (hint ? ' class="btn primary"' : ""));
  });
  return h;
}
// ---------- 0.9.3：推进迭代被卡住（放行门槛 / 本周进度到顶）时按钮灰掉，原因写在按钮上；点了不花行动点 ----------
function projBlock(s) {
  if (!s.v17()) return null;
  var b = s.project_block(); if (!b) return null;
  var V = T.v17.block;
  if (b.k === "gate") return { short: V.gate[b.who], hint: fmt(V.hintGate, { n: T.npc[b.who] }) };
  return { short: V.cap, hint: V.hintCap };
}
// 0.10.0：推进迭代三种做法（稳妥 / 冒进 / 找人帮忙）。被卡住时仍是一个灰按钮写原因。
function projModes(s, primary) {
  var V = T.v18.pm, h = '<div class="pmodes"><div class="pm-head">' + esc(V.head) + "</div>";
  h += btn("project", V.safe[0], V.safe[1], ' data-mode="safe" class="btn' + (primary ? " primary" : "") + '"');
  h += btn("project", V.bold[0], V.bold[1], ' data-mode="bold"');
  var hp = s.helper();
  if (hp) h += btn("project", fmt(V.help[0], { n: T.npc[hp] }), fmt(V.help[1], { n: T.npc[hp] }), ' data-mode="help"');
  else {
    var hu = s.help_wk === s.w, hv = hu ? V.helpUsed : V.helpNone;
    h += btn("project", hv[0], hv[1], ' data-mode="help" class="btn off" aria-disabled="true" data-blocked="1" data-msg="' + esc(hv[1]) + '"');
  }
  return h + "</div>";
}
function projBtn(s, primary) {
  var bl = projBlock(s);
  if (!bl && s.v18()) return projModes(s, primary);
  if (!bl) return btn("project", T.act.project[0], T.act.project[1], primary ? ' class="btn primary"' : "");
  return btn("project", T.act.project[0], bl.short, ' class="btn off" aria-disabled="true" data-blocked="1" data-msg="' + esc(bl.short + L("。", ". ") + bl.hint) + '"');
}
// ---------- 0.9.3：休息选项上直接标出效果（档位 + 箭头，不显示数字；钱是真实数额） ----------
function restEffect(e, st) {
  var V = T.v17, ie = e >= 33 ? 2 : e >= 18 ? 1 : 0, is = st >= 17 ? 2 : st >= 8 ? 1 : 0;
  return V.effE[ie] + " " + V.arrE[ie] + " · " + V.effS[is] + " " + V.arrS[is];
}
function restSub(s, paid) {
  var P = s.P, V = T.v17;
  return paid ? restEffect(P.restp_E, P.restp_S) + " · " + fmt(V.paid, { m: Math.round(P.restp_cost) }) : restEffect(P.rest_E, P.rest_S) + " · " + V.free;
}
function restCalm(s) { return s.v17() && tier.E(s.E) >= 3 && tier.S(s.S) === 0; }   // 精力充沛、压力轻松：花钱放松给一句温和提示（不拦着）
function restOptsHtml(s) {
  var P = s.P, h = "";
  if (s.ap_left > 0) {
    h += btn("do_p", T.personal.rest[0], restSub(s, false), ' data-p="rest"');
    if (restCalm(s)) h += p(T.v17.calm, "muted calmnote");
    h += btn("do_p", T.personal.restp[0], s.M >= P.restp_cost ? restSub(s, true) : T.personal.noMoney, ' data-p="rest+"', s.M < P.restp_cost || s.broke);
    if (s.sick) h += btn("do_p", T.personal.treat[0], s.M >= P.treat_cost ? T.personal.treat[1] : T.personal.noMoney, ' data-p="treat"', s.M < P.treat_cost);
  } else h += p(L("这周的行动已经用完了。", "You've used up this week's actions."), "muted");
  return h;
}
function renderFocusCard() {
  var s = G.sim, f = G.focus, body = "", title = "";
  if (f === "computer") {
    title = L("电脑 · 这周的安排", "Computer · this week's plan");
    var fo = T.focus[s.focus] || ["", ""];
    body += p(fo[0]) + p(fo[1], "muted");
    body += startNotesHtml(s);
    var v = vis(s);
    body += '<div class="kv"><span>' + esc(v.proj) + "</span><b>" + esc(v.prog) + "</b></div>";
    body += p(L("剩余行动 ", "Actions left ") + apDots(s), "muted");
    if (s.level === 2) body += '<div class="kv"><span>' + esc(T.team) + "</span><b>" + esc(T.moraleChip[moraleTier(s)]) + "</b></div>";
    if (s.ap_left > 0) {
      body += projBtn(s, true);
      if (s.level === 2) body += btn("manage", T.act.manage[0], T.act.manage[1]);
    } else body += p(L("这周的行动已经用完了。", "You've used up this week's actions."), "muted");
  } else if (f === "phone") {
    title = L("手机", "Phone");
    body += '<div class="tabs"><button data-act="phone_tab" data-tab="chat" class="' + (G.phoneTab !== "bank" && G.phoneTab !== "shop" ? "on" : "") + '">' + esc(L("消息", "Messages")) + "</button>" +
      '<button data-act="phone_tab" data-tab="bank" class="' + (G.phoneTab === "bank" ? "on" : "") + '">' + esc(L("银行", "Bank")) + "</button>" +
      (s.P.shop_items ? '<button data-act="phone_tab" data-tab="shop" class="' + (G.phoneTab === "shop" ? "on" : "") + '">' + esc(T.shop.tab) + "</button>" : "") + "</div>";
    if (G.phoneTab === "shop") {
      body += '<div class="bankbox"><div class="muted">' + esc(T.moneyNow) + '</div><b>' + moneyNum(s.M) + "</b></div>" + p(T.shop.intro, "muted");
      Object.keys(s.P.shop_items).forEach(function (id) {
        var it = s.P.shop_items[id], nm = T.shop.items[id], own = !!s.owned[id], lock = s.level < (it.min_level || 0), poor = !own && !lock && s.M < it.cost;
        body += '<div class="shopitem' + (own ? " own" : "") + '"><div><b>' + esc(nm[0]) + "</b><small>" + esc(nm[1]) + '</small></div><button class="btn' + (own ? "" : " primary") + '" data-act="buy" data-item="' + id + '"' + (own || lock || poor ? " disabled" : "") + ">" +
          esc(own ? T.shop.owned : lock ? T.shop.locked : poor ? T.shop.noMoney + " " + moneyNum(it.cost) : T.shop.buy + " " + moneyNum(it.cost)) + "</button></div>";
      });
    } else if (G.phoneTab === "bank") {
      body += '<div class="bankbox"><div class="muted">' + esc(T.moneyNow) + '</div><b>' + moneyNum(s.M) + "</b></div>";
      if (s.P.dp_goal) {
        var dpr = dpRatio(s);
        body += '<div class="dpbox"><div class="kv"><span>' + esc(T.dp.title) + "</span><b>" + (s.dp_week !== null ? esc(fmt(T.dp.reached, { w: s.dp_week })) : esc(fmt(T.dp.goalLine, { a: moneyNum(s.M), b: moneyNum(s.P.dp_goal) }))) + '</b></div><div class="dpbar"><i style="width:' + Math.round(dpr * 100) + '%"></i></div><small class="muted">' + esc(T.dp.sub) + "</small></div>";
      }
      if (!s.housing && s.ap_left > 0) {
        body += p(T.housingIntro, "muted");
        body += btn("do_p", T.personal.housing[0], s.M >= s.P.housing_cost ? T.personal.housing[1] : T.personal.noMoney, ' data-p="housing"', s.M < s.P.housing_cost);
      }
      var log = (G.bankHist || []).concat((s.money_log || []).filter(function (it) { return it.d; }).map(function (it) { return { w: s.w, k: it.k, d: it.d }; }));
      body += p(log.length ? L("最近的流水：", "Recent transactions:") : L("还没有流水。工资每 4 周发一次，生活开销每周扣。", "No transactions yet. You're paid every 4 weeks; living costs come out weekly."), "muted");
      log.slice(-8).reverse().forEach(function (it) {
        var sign = it.d < 0 ? "−" : "+";
        body += '<div class="kv"><span>' + esc(fmt(T.week, { w: it.w })) + " · " + esc(moneyKind(it.k)) + '</span><b class="' + (it.d < 0 ? "neg" : "pos") + '">' + sign + moneyNum(Math.abs(it.d)) + "</b></div>";
      });
    } else {
      var colors = { zhou: "#6b8f71", lin: "#4d6d9a", chen: "#a56b62" };
      NPCS.forEach(function (n) {
        var th = topicHint(s, n);
        body += '<div class="chat"><div class="av" style="background:' + colors[n] + '">' + esc(T.npc[n].slice(0, 1)) + '</div><div><div class="who">' + esc(T.npc[n]) + " · " + esc(vis(s).rel[n]) + '</div><div class="bub">' + esc(th || relTone(n, s)) + "</div></div></div>";
      });
      if (NPCS.some(function (n) { return s.topics && s.topics[n]; })) body += p(T.chat.msgHint, "muted");
      var seenP = {};
      (s.team || []).forEach(function (x) {
        var altP = !!seenP[x.pers]; seenP[x.pers] = 1;
        body += '<div class="chat">' + Detail.avatarSvg(x.id, T.people.names[x.id], 34) + '<div><div class="who">' + esc(T.people.names[x.id]) + " · " + esc(T.people.roles[x.role]) + '</div><div class="bub">' + esc(subMood(x, altP)) + "</div></div></div>";
      });
      body += '<div class="chat"><div class="av" style="background:#8a7a62">' + esc(L("家", "♥")) + '</div><div><div class="who">' + esc(L("家人", "Family")) + '</div><div class="bub">' + esc(L("周末记得吃饭，别总点外卖。", "Remember to eat properly this weekend. Not takeout again.")) + "</div></div></div>";
      var chain = s.queue.filter(function (e) { return e.kind === "chain"; })[0];
      if (chain) body += p(L("群里有人在问第三周那件事。可以在文件夹里处理。", "Someone in the group chat is asking about the week-3 thing. You can handle it from your folder."), "muted");
    }
  } else if (f === "team" || f === "whiteboard") {
    title = fmt(T.trialWeek, { k: trialWeekK(s) });
    body += '<div class="kv"><span>' + esc(T.team) + "</span><b>" + esc(T.moraleChip[moraleTier(s)]) + "</b></div>";
    body += teamListHtml(s);
    body += p(T.moraleHelp, "muted");
    if (s.ap_left > 0) body += btn("manage", T.act.manage[0], T.act.manage[1], ' class="btn primary"');
    else body += p(L("这周的行动已经用完了。", "You've used up this week's actions."), "muted");
  } else if (f === "card") {
    title = T.card.title;
    body += cardHtml(s, true);
  } else if (f === "goal") {
    title = L("这周的重点", "This week's focus");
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
    title = L("台历", "Calendar");
    var mi = monthInfo(s.w);
    body += p(L("第 " + s.w + " 周 · " + mi.label + "第 " + (mi.torn + 1) + " 周", "Week " + s.w + " · " + mi.label + ", week " + (mi.torn + 1)));
    body += p(evalCountdown(s));
    body += p(L("每周撕掉一页，一个月四周。", "One page a week, four weeks a month."), "muted");
    body += p(T.levels[s.level], "muted");
  } else if (f === "coffee") {
    title = T.chat.title;
    body += chatListHtml(s, true);
  } else if (f === "rest") {
    title = T.rest.title;
    body += p(fmt(T.rest.intro, { e: energyHudText(s) }), "muted");
    body += restOptsHtml(s);
  } else if (f === "todo") {
    title = L("本周清单", "This week's list");
    var q = s.eventOrder().map(function (e) { return "<li>" + esc(evLabel(e)) + " " + evTags(s, e).join(" ") + "</li>"; }).join("");
    body += q ? "<ul>" + q + "</ul>" : p(T.noEvents, "muted");
    body += p(L("剩余行动 ", "Actions left ") + apDots(s), "muted");
    if (s.ap_left > 0) {
      body += projBtn(s, false);
      body += btn("event", T.act.event[0], s.queue.length ? T.act.event[1] : T.noEvents, "", !s.queue.length);
      body += btn("focus", T.act.interact[0], T.act.interact[1], ' data-obj="coffee"');
      body += btn("focus", T.act.personal[0], T.act.personal[1], ' data-obj="rest"');
      if (s.level === 2) body += btn("manage", T.act.manage[0], T.act.manage[1]);
    }
  }
  return '<div class="focus-layer" data-act="unfocus"><div class="focus-card" data-stop="1"><h3>' + esc(title) + "</h3>" + body + btn("unfocus", T.close) + "</div></div>";
}
function moneyKind(k) {
  return (LANG === "en" ? { pay: "Payday", living: "Living costs", rent: "Rent raise", restp: "Treating yourself", housing: "Moving", shop: "Shopping", treat: "Doctor", expense: "Expenses", weekend: "Weekend", transfer: "Team transfer", shortfall: "Shortfall covered", promo_pay: "New salary", fx: "Other", launch_bonus: "Launch bonus" }
    : { pay: "发工资", living: "生活开销", rent: "房租上涨", restp: "花钱放松", housing: "换租房", shop: "买东西", treat: "看病", expense: "付了开销", weekend: "周末花销", transfer: "调岗开销", shortfall: "缺口先撑过去", promo_pay: "升职新工资", fx: "其他", launch_bonus: "上线奖金" })[k] || k;
}
function renderSceneReport() {
  var s = G.sim, r = G.report;
  var mi = monthInfo(s.w);
  var svg = Scene.deskSvg({ owned: s.owned, dp: dpRatio(s),
    level: s.level, stress: stressLevel(s), light: 1, monitorOff: false,
    week: s.w, monthLabel: mi.label, torn: mi.torn, plate: plateText(s.level), traceDrink: true, promoNew: promoNew(s), lab: svgLabels()
  });
  var h = '<div class="scene-root dim"><div class="scene-top">' + sceneHud(s, "week") + '</div><div class="scene-stage-wrap"><div class="scene-stage">' + svg + "</div></div>";
  var body = promoCard(s) + r.lines.map(function (x) { return p(x); }).join("");
  if (r.ms.length) body += "<h3>" + esc(T.milestone) + "</h3>" + r.ms.map(function (x) { return p("★ " + x); }).join("");
  if (r.hints.length && !G.ended) body += "<h3>" + esc(T.repNext) + "</h3>" + r.hints.map(function (x) { return p("· " + x); }).join("");
  if (r.month) body += '<div class="monthbox"><h3>' + esc(r.month.title) + "</h3>" + r.month.lines.map(function (x) { return p(x); }).join("") + monthRateHtml(s) + "</div>";
  if (s.hired && G.hiredW === s.w) body += "<h3>" + esc(T.people.teamTitle) + "</h3>" + teamListHtml(s);
  var nextBtn = G.ended ? btn("toend", T.toEnding, "", ' class="btn primary"') : (s.weekend_pending ? btn("to_weekend", T.toWeekend, "", ' class="btn primary"') : btn("next", T.nextWeek, "", ' class="btn primary"'));
  h += '<div class="focus-layer"><div class="focus-card has-actions"><div class="card-body"><h3>' + fmt(T.report, { w: s.w }) + "</h3>" + body + '</div><div class="sheet-actions">' + nextBtn + "</div></div></div>";
  h += autoHooks();
  h += "</div>";
  return h;
}
function renderHomeScene() {
  var s = G.sim, W = T.weekend;
  var svg = Scene.homeSvg({ housing: !!s.housing, owned: s.owned, lab: svgLabels() });
  var h = '<div class="scene-root">';
  h += '<div class="scene-top">' + sceneHud(s, "weekend");
  var joy = s.notes.filter(function (n) { return n.type === "joy"; });
  if (joy.length && T.joy[joy[joy.length - 1].id]) {
    h += '<div class="joybar">' + esc(T.joy[joy[joy.length - 1].id]) + "</div>";
  }
  h += "</div>";
  h += '<div class="scene-stage-wrap"><div class="scene-stage">' + svg;
  if (!G.weekendDone) {
    var spots = { rest: [L("休息", "Rest"), "left:3%;top:44%;width:47%;height:22%"], social: [L("见朋友", "Friends"), "left:52%;top:50%;width:46%;height:16%"],
      learn: [L("学习", "Learn"), "left:37%;top:68%;width:26%;height:14%"], cook: [L("做饭", "Cook"), "left:3%;top:72%;width:32%;height:14%"] };
    ["rest", "social", "learn", "cook"].forEach(function (k) {
      var o = s.weekend_opt(k) || {}, lab = spots[k][0];
      if (o.M) lab += " " + (o.M < 0 ? "−" : "+") + moneyNum(Math.abs(o.M));
      var poor = o.M < 0 && s.M < -o.M;
      h += '<button class="hotspot' + (poor ? " poor" : "") + '" data-act="wk" data-w="' + k + '" style="' + spots[k][1] + '" aria-label="' + esc(W.opts[k][0]) + '"' + (poor ? " disabled" : "") + '><span class="lab">' + esc(lab + (poor ? L("（钱不够）", " (can't afford)") : "")) + "</span></button>";
    });
    if (s.P.v14) {
      var outs = ["feast", "trip"].map(function (k) { return s.weekend_opt(k); }).filter(Boolean), cheapest = outs.length ? Math.min.apply(null, outs.map(function (o) { return -o.M; })) : 0;
      h += '<button class="hotspot" data-act="wk_out" style="left:9%;top:11%;width:21%;height:24%" aria-label="' + esc(W.outTitle) + '"><span class="lab">' + esc(W.outTitle + " " + L(moneyNum(cheapest) + "起", "from " + moneyNum(cheapest))) + "</span></button>";
    }
    h += "</div></div>";
    h += '<div class="homehint">' + esc(L("点屋里的东西来选，不用花行动。", "Tap something in the room to choose. No actions needed.")) + "<b>" + esc(T.moneyNow) + " " + moneyNum(s.M) + "</b></div>";
  } else {
    h += "</div></div>";
    var d = G.weekendDone;
    var line = W.resultN && W.resultN[d.choice] ? W.resultN[d.choice][(d.n - 1) % W.resultN[d.choice].length] : (W.result[d.choice] || "");
    if (d.spent > 0) line += fmt(W.spent, { m: moneyNum(d.spent) });
    h += '<div class="focus-layer"><div class="focus-card has-actions"><div class="card-body"><h3>' + esc(L("周末", "Weekend")) + "</h3>" + p(line) +
      '<div class="kv money-line"><span>' + esc(T.moneyNow) + "</span><b>" + moneyNum(s.M) + "</b></div></div>" +
      '<div class="sheet-actions">' + btn("wk_next", T.nextWeek, "", ' class="btn primary"') + "</div></div></div>";
  }
  if (G.outOpen && !G.weekendDone) {
    h += '<div class="focus-layer"><div class="focus-card has-actions"><div class="card-body"><h3>' + esc(W.outTitle) + "</h3>" + p(W.outIntro, "muted");
    ["feast", "trip"].forEach(function (k) {
      var o = s.weekend_opt(k), nm = W.opts[k];
      if (!o) { h += btn("noop", nm[0], W.outLocked, "", true); return; }
      var poor = s.M < -o.M;
      h += btn("wk", nm[0] + "  −" + moneyNum(-o.M), poor ? T.shop.noMoney : nm[1], ' data-w="' + k + '"', poor);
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
  if (G.phase === "title") h = renderTitle();
  else if (G.phase === "create") h = renderCreate();
  else if (G.phase === "week") h = renderDeskScene();
  else if (G.phase === "report") h = renderSceneReport();
  else if (G.phase === "weekend") h = renderHomeScene();
  else if (G.phase === "end") h = renderEnd();
  if (G.modal) h += renderModal();
  else if (G.focus === "card" && G.sim && G.phase !== "week") h += renderFocusCard();   // 名片在周报/周末/结束页也能从菜单打开
  if (G.sim && G.dq && G.dq.length) h += Detail.renderDetail(G.dq[0], whoName, { skip: T.detail.skip, next: T.detail.next, done: T.detail.done });
  else if (needHire()) h += renderHire();
  // 结束页提交后：正中弹层显示谢谢或失败，避免 render 滚到页顶时结果还在下面看不见
  if (G.phase === "end" && !G.endResultDismissed && G.sendState && G.sendState !== "idle") h += renderEndResult(true);
  if (errors.length) h += '<div class="err">' + esc(L("出错了（请把日志导出发回）：", "Something went wrong (please export the log and send it back):")) + "<br>" + esc(errors.join("\n")) + "</div>";
  $("app").innerHTML = h;
  if (Q.focus && G.phase === "week" && !G.focusApplied) {
    G.focusApplied = true;
    if (Q.focus === "folder" || Q.focus === "event") {
      G.modal = { type: "event", sel: {}, pick: G.sim.default_pick().map(function (e) { return e.id; }) };
    } else G.focus = Q.focus;
    render();
    return;
  }
  saveRun();
  if (DEBUG && G.sim) renderDebug();
  if (G.phase === "end" && (G.sendState === "sent" || G.sendState === "failed" || G.sendState === "fallback") && G.endResultDismissed) {
    var er = document.getElementById("end-result"); if (er) er.scrollIntoView({ block: "start" });
  } else if (!(G.phase === "end" && G.sendState && G.sendState !== "idle" && !G.endResultDismissed)) {
    window.scrollTo(0, G.phase === "week" && G.keepScroll ? G.keepScroll : 0);
  }
  if (AUTO) autoStep();
}
function header(extra, noMenu) {
  return '<header><div><div class="t">' + esc(T.title) + "</div>" + (extra || "") + "</div>" + (noMenu ? "" : '<button class="menu" data-act="menu">' + esc(T.menu) + "</button>") + "</header>";
}
// ---------- 开始页 ----------
function renderTitle() {
  var X = T.title2, run = Store.loadRun(), leg = Store.loadLegacy();
  var h = '<div class="title-page"><div class="title-hero"><div class="tt">' + esc(T.title) + '</div><div class="ts">' + esc(T.subtitle) + '</div><p class="tl">' + esc(X.tagline) + "</p></div>";
  if (run && run.G && run.G.phase) {
    var where = X.where[run.G.phase] || "";
    h += btn("continue", X.cont, fmt(X.contSub, { w: run.sim.w || 1, where: where }), ' class="btn primary"');
    h += btn("new_game", X.newGame, X.newSub);
  } else h += btn("new_game", X.newGame, X.newSub, ' class="btn primary"');
  h += '<div class="langrow"><span>' + esc(X.lang) + '</span><button class="pill' + (LANG === "zh" ? " on" : "") + '" data-act="lang" data-l="zh">中文</button><button class="pill' + (LANG === "en" ? " on" : "") + '" data-act="lang" data-l="en">English</button></div>';
  h += btn("settings", X.settings);
  if (leg && leg.lives) h += p(fmt(X.lives, { n: leg.lives }), "muted");
  h += p(T.testNote, "muted");
  h += p(T.v18.privacy, "muted small privacy");
  h += p(L("版本 ", "Version ") + VERSION_SHORT + (TESTER ? L(" · 测试者：", " · Tester: ") + TESTER : ""), "muted ver-line");
  if (G.storeReset) h += p(L("游戏已更新到 " + VERSION_SHORT + "，旧版本留在这台设备上的记录已清空。", "The game was updated to " + VERSION_SHORT + "; records from the old version on this device were cleared."), "muted");
  if (Store.loadPrevLog()) h += btn("export_prev", T.menuExport + L("（上一局）", " (last run)"));
  h += "</div>";
  return h;
}
// ---------- 角色创建：专业 → MBTI（可选）→ 公司类型 → 投简历 → 入职 ----------
function renderCreate() {
  var c = G.cr, C = T.create, h = header('<div class="sub">' + esc(fmt(C.step, { a: Math.min(c.step + 1, 4), b: 4 })) + "</div>", true);
  if (c.step === 0) {
    h += card(C.majorTitle, p(C.majorIntro, "muted") + ["cs", "math", "arts"].map(function (k) { return btn("cr_major", C.majors[k][0], C.majors[k][1], ' data-v="' + k + '"' + (k === "cs" ? ' class="btn primary"' : "")); }).join(""));
    var leg = Store.loadLegacy(), last = leg && leg.history && leg.history[0];
    if (last) h += p(fmt(C.memory, { r: T.levels[last.lv] || "", w: last.w }), "muted memory");
  } else if (c.step === 1) {
    var b = p(C.mbtiIntro, "muted") + '<div class="mbti">';
    MBTI_LETTERS.forEach(function (pair, i) {
      b += '<div class="mbrow">' + pair.map(function (ch) { return '<button class="pill' + (c.mbti[i] === ch ? " on" : "") + '" data-act="cr_mbti" data-i="' + i + '" data-v="' + ch + '">' + ch + "</button>"; }).join("") + "</div>";
    });
    b += "</div>";
    var full = c.mbti.every(Boolean);
    if (full) b += p(fmt(C.mbtiPick, { m: c.mbti.join("") }));
    b += '<div class="row-3">' + btn("cr_mbti_random", C.mbtiRandom) + btn("cr_mbti_skip", C.mbtiSkip) + btn("cr_mbti_ok", C.mbtiOk, "", ' class="btn primary"', !full) + "</div>";
    h += card(C.mbtiTitle, b);
  } else if (c.step === 2) {
    h += card(C.companyTitle, p(C.companyIntro, "muted") + ["big", "startup", "stable"].map(function (k) { return btn("cr_company", C.companies[k][0], C.companies[k][1], ' data-v="' + k + '"' + (k === "big" ? ' class="btn primary"' : "")); }).join(""));
  } else if (c.step === 3) {
    var b3 = p(C.resumeIntro, "muted") + '<div class="resume">';
    c.sent.forEach(function (r) {
      b3 += '<div class="rs ' + (r.ok ? "ok" : "no") + '">' + p(r.ok ? fmt(C.offer, { c: companyName(r.i), m: moneyNum(profileParams(PARAMS[DD], c.major, c.company).pay[0]) }) : fmt(C.reject[r.v], { c: companyName(r.i) })) + (r.ok ? "" : p(C.comfort[r.i % C.comfort.length], "muted small")) + "</div>";
    });
    b3 += "</div>";
    if (c.offer === null) b3 += btn("cr_send", fmt(C.send, { c: companyName(c.sent.length) }), "", ' class="btn primary"');
    else b3 += btn("cr_accept", C.accept, "", ' class="btn primary"');
    h += card(T.create.companies[c.company][0] + " · " + C.resumeTitle, b3);
  } else {
    var s = G.sim, tl = T.talent[s.talent];
    h += card(C.onboardTitle, p(fmt(C.onboard, { c: companyName(c.offer) })) + T.intro.map(function (x) { return p(x); }).join(""));
    h += card(T.talentIntro + tl[0], p(tl[1]) + (G.prof.mbti ? p(T.card.mbtiLab + L("：", ": ") + G.prof.mbti, "muted") : ""));
    h += p(L("点桌上的电脑、手机、文件夹、台历、咖啡杯（找人聊）、抱枕（休息）来做事。字号和语言在「菜单」里调。", "Tap the computer, phone, folder, calendar, coffee cup (talk) and cushion (rest) on your desk to do things. Font size and language are in the Menu."), "muted");
    h += btn("start", C.begin, "", ' class="btn primary"');
  }
  return h;
}
// ---------- 结束页：这一世 + 名片 + 带到下一世 + 转世 ----------
function renderEnd() {
  var s = G.sim, v = vis(s), E2 = T.end2, h = header('<div class="sub">' + esc(T.ending) + "</div>");
  var st0 = G.sendState || "idle";
  if ((st0 === "sent" || st0 === "failed" || st0 === "fallback") && G.endResultDismissed) h += renderEndResult(false);
  var st1 = G.sendState || "idle", after1 = (st1 === "sent" || st1 === "failed" || st1 === "fallback");
  if (!after1) h += renderQuick() + renderSendBox() + '<details class="survey-more"' + (G.moreOpen ? " open" : "") + '><summary data-act="more_toggle">' + esc(T.v18.quick.more) + "<small>" + esc(T.v18.quick.moreSub) + "</small></summary>" + renderSurvey() + "</details>";   // 0.10.0：发送 + 短问卷放最上面，长问卷收起来
  var Ls = [T.endReason[s.ended] || T.endReason.window_end, fmt(T.endWhere, { lv: T.levels[s.level] })];
  Ls.push(T.office[s.level]);
  Ls.push(fmt(T.endLaunch, { l: T.launches[Math.min(3, s.completed)] }));
  Ls.push(fmt(T.endPeople, { z: v.rel.zhou, l: v.rel.lin, c: v.rel.chen }));
  Ls.push(T.endChen[s.chen_tag || "none"] || T.endChen.none);
  if (s.obs_result) Ls.push(T.endObs[s.obs_result]);
  if (s.log.sick_weeks) Ls.push(T.endSick);
  if (s.housing) Ls.push(T.endHousing);
  if (s.dp_week !== null) Ls.push(T.endDp);
  if (s.level === 2) Ls.push(fmt(T.endTeam, { m: v.morale }));
  if (s.team && s.team.length) Ls.push(fmt(T.people.hired, { list: s.team.map(function (x) { return T.people.names[x.id]; }).join(L("、", ", ")) }));
  h += card(E2.lifeTitle, Ls.map(function (x) { return p(x); }).join(""), "report");
  h += cardHtml(s, false);
  var msl = Object.keys(G.ms).map(function (k) { return p("★ " + T.ms[k]); }).join("");
  if (msl) h += card(T.milestone, msl, "ms");
  var leg = Store.loadLegacy() || { lives: 1, unlocked: {} }, carry = "";
  (G.unlockedNow || []).forEach(function (u) { carry += p("✦ " + fmt(E2.newUnlock, { x: E2.unlockNames[u] })); });
  if (!(G.unlockedNow || []).length) carry += p(E2.noNew, "muted");
  var have = Object.keys(leg.unlocked || {}).filter(function (u) { return (G.unlockedNow || []).indexOf(u) < 0; }).map(function (u) { return E2.unlockNames[u]; });
  if (have.length) carry += p(fmt(E2.have, { x: have.join(L("、", ", ")) }), "muted");
  carry += p(fmt(E2.lives, { n: leg.lives || 1 }), "muted") + p(E2.carryNote, "muted small");
  h += card(E2.carryTitle, carry, "carry");
  var st = G.sendState || "idle";
  var after = (st === "sent" || st === "failed" || st === "fallback");
  if (!after) h += p(L("如果最上面的发送不可用，再下载或复制日志。", "If sending at the top doesn't work, download or copy the log instead."), "muted");
  h += btn("download", T.exportDownload, T.exportDownloadSub);
  h += btn("copy", T.exportCopy, T.exportCopySub);
  h += '<textarea id="logbox" readonly>' + esc(exportText()) + "</textarea>";
  if (after && G.endResultDismissed) h += btn("rebirth", E2.rebirth, E2.rebirthSub, ' class="btn primary"');
  else if (!after) h += btn("rebirth", E2.rebirth, E2.rebirthSub, ' class="btn primary"');
  return h;
}
/** 提交反馈后的结果：成功致谢 + 是否再开一局；失败则重试 / 复制日志。overlay=true 时是屏幕正中的弹层（一定在视野里）。 */
function renderEndResult(overlay) {
  var E2 = T.end2, st = G.sendState || "idle";
  var ok = st === "sent", sending = st === "sending", bad = st === "failed" || st === "fallback";
  var inner = "";
  if (sending) {
    inner += "<h2>" + esc(E2.sendingTitle) + "</h2>" + p(E2.sendingBody, "muted");
    inner += '<button class="btn primary" disabled>' + esc(E2.sendingTitle) + "</button>";
  } else if (ok) {
    inner += "<h2>" + esc(E2.thanksTitle) + "</h2>" + p(E2.thanksBody);
    inner += btn("rebirth", E2.rebirth, E2.rebirthSub, ' class="btn primary"');
    if (overlay) inner += btn("end_stay", E2.stay, E2.staySub);
    inner += btn("to_title", E2.toTitle, E2.toTitleSub);
  } else if (bad) {
    inner += "<h2>" + esc(E2.failTitle) + "</h2>";
    inner += p(G.sendNote || E2.failTitle, "badtxt");
    inner += btn("send_feedback", E2.failRetry, E2.failRetrySub, ' class="btn primary"');
    inner += btn("copy", T.exportCopy, T.exportCopySub);
    inner += btn("download", T.exportDownload, T.exportDownloadSub);
    if (overlay) inner += btn("end_stay", E2.stay, E2.staySub);
    inner += btn("to_title", E2.toTitle, E2.toTitleSub);
  }
  if (overlay) return '<div class="end-result-layer"><div class="end-result ' + (ok ? "ok" : sending ? "wait" : "bad") + '" data-stop="1">' + inner + "</div></div>";
  return '<div class="card end-result-card ' + (ok ? "ok" : "bad") + '" id="end-result">' + inner + "</div>";
}
function surveyVal(id) { return (G.log.survey || {})[id] || ""; }
// 0.10.0：结局页最上面的 1–3 题短问卷（存在 survey 里，id 用 quick_*，不占 q1–q22 的编号）
var QUICK = [{ id: "quick_fun", type: "scale", k: "fun" }, { id: "quick_change", type: "text", k: "change" }, { id: "quick_again", type: "scale", k: "again" }];
function quickDone() { return !!(surveyVal("quick_fun") && surveyVal("quick_again")); }
function renderQuick() {
  var V = T.v18.quick, h = '<div class="card survey quick"><h3>' + esc(V.title) + "</h3>";
  QUICK.forEach(function (q, i) {
    h += '<div class="q"><div class="qt">' + (i + 1) + ". " + esc(V[q.k]) + "</div>";
    if (q.type === "scale") {
      h += '<div class="sopts row">';
      V[q.k + "Opts"].forEach(function (lab, j) {
        var v = String(j + 1), on = surveyVal(q.id) === v;
        h += '<label class="sopt' + (on ? " on" : "") + '"><input type="radio" name="sv-' + q.id + '" value="' + v + '"' + (on ? " checked" : "") + "> " + esc(lab) + "</label>";
      });
      h += "</div>";
    } else h += '<textarea class="ans short" maxlength="200" data-qid="' + q.id + '" placeholder="' + esc(V.changeHint) + '">' + esc(surveyVal(q.id)) + "</textarea>";
    h += "</div>";
  });
  return h + p(V.send, "muted small") + "</div>";
}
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
    return [o.id, tx[0] + (tx[1] ? L("（" + tx[1] + "）", " (" + tx[1] + ")") : ""), o.need ? fmt(T.unlockTag, { t: talName(o.need) }) : ""];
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
  if (G.monthStart && (ch === "feast" || ch === "trip")) G.monthStart.outings += 1;
  queueScene(ch === "social" ? "wk_social" : ch === "feast" ? "wk_feast" : ch === "trip" ? "wk_trip" : (ch === "rest" || ch === "cook") ? "wk_family" : null);
  if (m0 !== s.M) { G.bankHist = G.bankHist || []; G.bankHist.push({ w: s.w, k: "weekend", d: s.M - m0 }); }
  G.weekLog.weekend = { choice: ch, money_before: m0, money_after: s.M };
  var jn = s.notes.filter(function (n) { return n.type === "joy"; });
  if (jn.length) G.weekLog.joy = jn[jn.length - 1].id;
  save(); render();
}

function renderModal() {
  var m = G.modal, s = G.sim, h = '<div class="mask"><div class="modal' + (m.type === "event" ? " ev" : "") + '">';
  if (m.type === "interact") {
    h += "<h3>" + T.chat.title + "</h3>" + chatListHtml(s, true);
  } else if (m.type === "personal") {
    var P = s.P;
    h += "<h3>" + T.act.personal[0] + "</h3>";
    h += btn("do_p", T.personal.rest[0], restSub(s, false), ' data-p="rest"');
    if (restCalm(s)) h += p(T.v17.calm, "muted calmnote");
    h += btn("do_p", T.personal.restp[0], s.M >= P.restp_cost ? restSub(s, true) : T.personal.noMoney, ' data-p="rest+"', s.M < P.restp_cost || s.broke);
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
    h += p(L("还有 " + s.ap_left + " 件事没做，确定下班？", "You still have " + s.ap_left + " thing" + (s.ap_left > 1 ? "s" : "") + " you could do. Leave anyway?"));
    h += '<div class="row-2">' + btn("endweek_look", L("去看看", "Take a look")) + btn("endweek_yes", L("下班", "Leave work"), "", ' class="btn primary"') + "</div>";
  } else if (m.type === "menu" || m.type === "settings") {
    h += '<div class="mhead"><h3>' + esc(m.type === "settings" ? T.title2.settings : T.menu) + ' <span class="ver">' + esc(VERSION_SHORT) + '</span></h3><button class="mclose" data-act="close" aria-label="' + esc(T.close) + '">✕</button></div>';
    h += settingsHtml();
    if (m.type === "menu" && G.sim) {
      h += btn("focus", T.card.title, T.card.edit, ' data-obj="card"');
      h += renderSendBox({ note: true });   // 0.9.3：中途发送带留言框（问卷末尾的发送不带）
      h += p(T.exportHint, "muted") + btn("download", T.exportDownload, T.exportDownloadSub) + btn("copy", T.exportCopy, T.exportCopySub) + '<textarea id="logbox" readonly>' + esc(exportText()) + "</textarea>";
      h += btn("to_title", L("回到开始页", "Back to title"), L("进度已自动保存，可以从「继续」回来。", "Progress is saved automatically; come back with \"Continue\"."));
      h += btn("restart", L("放弃这局，重新开始", "Abandon this run and start over"));
    } else if (m.prev) {
      h += p(T.exportHint, "muted") + btn("download", T.exportDownload, T.exportDownloadSub) + btn("copy", T.exportCopy, T.exportCopySub) + '<textarea id="logbox" readonly>' + esc(exportText()) + "</textarea>";
    }
    h += p(L("版本 ", "Version ") + VERSION_SHORT + "（" + VERSION + "）", "muted ver-line");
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


// =====================================================================
// 0.9 新增：设置、存档、细节场景、面试、名片、月报、转世继承
// =====================================================================
function settingsHtml() {
  var h = '<div class="kv"><span>' + esc(L("字号", "Font size")) + "</span><b>" + esc((LANG === "en" ? { s: "Small", m: "Medium", l: "Large" } : { s: "小", m: "中", l: "大" })[G.font] || "") + "</b></div>";
  h += '<div class="tabs"><button data-act="font" data-f="s">' + esc(L("小", "S")) + '</button><button data-act="font" data-f="m">' + esc(L("中", "M")) + '</button><button data-act="font" data-f="l">' + esc(L("大", "L")) + "</button></div>";
  h += '<div class="kv"><span>' + esc(T.title2.lang) + "</span><b>" + (LANG === "en" ? "English" : "中文") + "</b></div>";
  h += '<div class="tabs"><button data-act="lang" data-l="zh" class="' + (LANG === "zh" ? "on" : "") + '">中文</button><button data-act="lang" data-l="en" class="' + (LANG === "en" ? "on" : "") + '">English</button></div>';
  return h;
}
function svgLabels() { return { week: L("周", "WK"), dp: L("首付", "Home"), congrats: L("恭喜升职", "Promoted!"), from: L("— 组里", "— the team") }; }

// ---------- 中途存档：整局（含随机数进度）+ 界面状态；每次渲染后写一次 ----------
var KEEP_G = ["phase", "stage", "ms", "bankHist", "report", "ended", "weekLog", "startNotes", "startNotesN", "lastVis", "weekendDone", "feedback",
  "guideDone", "lastEnergyLine", "tiredStreak", "cr", "prof", "dq", "dc", "dWeek", "dLowW", "dWkW", "monthStart", "legacyDone", "unlockedNow", "hiredW", "sendState", "endResultDismissed", "msWeek", "lifeHist", "monthRate"];
function saveRun() {
  if (!G || !G.sim || Q.nosave) return;
  var g = {}; KEEP_G.forEach(function (k) { if (G[k] !== undefined) g[k] = G[k]; });
  try { Store.saveRun({ v: VERSION_SHORT, dd: DD, sim: G.sim.dump(), G: g, seed: G.log.meta.seed, saved: Date.now() }); } catch (e) { /* 存不下就算了，不影响本局 */ }
}
function restoreRun() {
  var r = Store.loadRun(); if (!r || !r.sim) return false;
  var g = r.G, h = human();
  var P = profileParams(PARAMS[r.dd] || PARAMS[DD], g.prof && g.prof.major, g.prof && g.prof.company);
  var sim = Eng.Sim.restore(P, h, r.sim);
  var log = Store.loadLog();
  if (!log || !log.meta || log.meta.seed !== r.seed) log = { meta: { game: "再上一次班", version: VERSION, rules: RULES, seed: r.seed, dd: r.dd, restored_without_log: true }, weeks: [], end: null };
  G = { sim: sim, human: h, modal: null, log: log };
  KEEP_G.forEach(function (k) { if (g[k] !== undefined) G[k] = g[k]; });
  G.dq = G.dq || []; G.dc = G.dc || {}; G.dWeek = G.dWeek || {};
  var byId = {}; sim.queue.forEach(function (e) { byId[e.id] = e; });
  (G.startNotes || []).forEach(function (n) { if (n.ev && byId[n.ev.id]) n.ev = byId[n.ev.id]; });
  initUi();
  uiLog().resumes = (uiLog().resumes || []).concat([{ t: Date.now(), w: sim.w, phase: G.phase }]);
  if (G.phase === "week") { G.weekStartedAt = Date.now(); G.weekFirstTap = {}; }
  return true;
}

// ---------- 细节场景：节奏控制（每周最多 2 个；次要的隔周、周末的隔 3 周），变体轮换，可跳过 ----------
var SCENE_META = {
  first_day: { place: "office", cast: ["zhou"], hi: 1 }, obs_talk: { place: "meeting", cast: ["lin"], hi: 1 },
  obs_success: { place: "meeting", cast: ["lin"], hi: 1 }, obs_fail: { place: "meeting", cast: ["lin"], hi: 1 },
  promo1: { place: "office", cast: ["lin", "zhou"], hi: 1 }, promo2: { place: "meeting", cast: ["lin"], hi: 1 },
  chen_help: { place: "corridor", cast: ["chen"], hi: 1 }, chen_steal: { place: "corridor", cast: ["chen"], hi: 1 },
  chen_block: { place: "office", cast: ["chen"], hi: 1 }, chen_fixed: { place: "corridor", cast: ["chen"], hi: 1 },
  enc_tired: { place: "office", cast: ["lin"], hi: 1 }, enc_tense: { place: "meeting", cast: ["lin"], hi: 1 }, enc_pile: { place: "office", cast: ["lin"], hi: 1 }, enc_slow: { place: "office", cast: ["lin"], hi: 1 },
  launch: { place: "meeting", cast: ["lin", "zhou"] }, eval_miss: { place: "meeting", cast: ["lin"] }, team: { place: "office", cast: [] },
  wk_social: { place: "cafe", cast: ["friend"], wk: 1 }, wk_feast: { place: "cafe", cast: [], wk: 1 }, wk_trip: { place: "outdoor", cast: [], wk: 1 }, wk_family: { place: "home", cast: ["family"], wk: 1, rare: 1 }
};
function whoName(w) { return T.detail.who[w] || (T.people.names[w]) || w; }
function youColor() { return Detail.STYLE_COLORS[cardPrefs().style] || "#5c9bd6"; }
function queueScene(kind, vars, extra) {
  if (!kind || !G.sim) return false;
  var meta = SCENE_META[kind] || {}, w = G.sim.w, wkN = (G.dWeek[w] || 0);
  if (!meta.hi) {
    if (wkN >= 2) return false;
    if (G.dLowW !== undefined && w - G.dLowW < 2) return false;
    if (meta.wk && G.dWkW !== undefined && w - G.dWkW < (meta.rare ? 4 : 3)) return false;
  }
  var vars0 = T.detail.scenes[kind]; if (!vars0) return false;
  var n = G.dc[kind] || 0, lines = vars0[n % vars0.length];
  G.dc[kind] = n + 1;
  lines = lines.map(function (ln) { var who = ln[0] === "sub" && extra && extra.sub ? extra.sub : ln[0]; return [who, fmt(ln[1], vars || {})]; });
  var cast = (extra && extra.cast) || meta.cast.slice();
  if (extra && extra.sub && cast.indexOf(extra.sub) < 0) cast.push(extra.sub);
  G.dq.push({ kind: kind, place: meta.place || "office", cast: cast, lines: lines, i: 0, after: extra && extra.after, focusCast: extra && extra.focusCast, youColor: youColor() });
  G.dWeek[w] = wkN + 1;
  if (!meta.hi) G.dLowW = w;
  if (meta.wk) G.dWkW = w;
  return true;
}
function sceneTriggersWeekStart(s) {
  if (s.w === 1) queueScene("first_day");
  (G.startNotes || []).forEach(function (n) {
    if (n.type === "obs_start") queueScene("obs_talk");
    else if (n.type === "chen_w6") queueScene(n.tag === "help" ? "chen_help" : n.tag === "steal" ? "chen_steal" : null);
    else if (n.type === "chen_block") queueScene("chen_block");
  });
}
function sceneTriggersWeekEnd(s, nl0) {
  var ns = s.notes.slice(nl0), has = function (t) { return ns.filter(function (n) { return n.type === t; })[0]; };
  var pr = has("promote");
  if (pr && pr.to === 1) queueScene("promo1");
  if (pr && pr.to === 2) { queueScene("promo2"); queueInterview(s); }
  if (has("obs_success")) queueScene("obs_success");
  if (has("obs_fail")) queueScene("obs_fail", { list: s.v18() ? obsFailList(s) : "" });
  var enc = has("encourage");
  if (enc) queueScene("enc_" + enc.tip);
  var all = s.notes.filter(function (n) { return n.type === "launch"; });
  if (all.length) queueScene("launch", { p: projName(s, all[all.length - 1].n - 1) });
  var em = has("eval_miss");
  if (em) queueScene("eval_miss", { list: missList(s, em.to === 2 ? s.P.eval2 : s.P.eval1) });
  var tt = has("team_trouble");
  if (tt && tt.sub) queueScene("team", {}, { sub: tt.sub });
}
function missList(s, e) {
  var t = missParts(s, e).join(L("；", "; "));
  return LANG === "en" ? t.charAt(0).toUpperCase() + t.slice(1) : t;
}
function queueInterview(s) {
  var c = s.candidates(), D = T.detail.scenes, lines = D.interview_open.slice();
  c.forEach(function (x, i) { lines = lines.concat([[x.id, T.people.say[x.pers][i % 2]]]); });
  lines = lines.concat(D.interview_close);
  G.dq.push({ kind: "interview", place: "meeting", cast: ["hr"], lines: lines.map(function (l) { return [l[0], l[1]]; }), i: 0, focusCast: true, youColor: youColor() });
  G.dWeek[s.w] = (G.dWeek[s.w] || 0) + 1;
  G.hirePick = [];
}
function detailDone(skipped) {
  var d = G.dq.shift();
  var u = uiLog(); u.details = u.details || []; u.details.push({ w: G.sim ? G.sim.w : 0, kind: d.kind, skipped: !!skipped, at: d.i, of: d.lines.length });
}
// ---------- 面试挑人（升小主管后；2–3 人） ----------
function needHire() { return G.sim && G.sim.level === 2 && !G.sim.hired && G.phase !== "title"; }
function renderHire() {
  var s = G.sim, P2 = T.people, pick = G.hirePick || (G.hirePick = []);
  var h = '<div class="mask"><div class="modal hire"><h3>' + esc(P2.hireTitle) + "</h3>" + p(P2.hireIntro, "muted");
  s.candidates().forEach(function (x) {
    var on = pick.indexOf(x.id) >= 0;
    h += '<button class="cand' + (on ? " on" : "") + '" data-act="hire_pick" data-id="' + x.id + '">' + Detail.avatarSvg(x.id, P2.names[x.id], 40) +
      '<span class="cb"><b>' + esc(P2.names[x.id]) + "</b> · " + esc(P2.roles[x.role]) + ' <span class="tag">' + esc(P2.pers[x.pers]) + "</span><small>" + esc(P2.persHint[x.pers]) + '</small></span><span class="ck">' + (on ? "☑" : "☐") + "</span></button>";
  });
  h += p(fmt(P2.hireCount, { k: pick.length }), "muted");
  h += '<div class="sheet-actions">' + btn("hire_ok", P2.hireOk, "", ' class="btn primary"', pick.length < 2 || pick.length > 3) + "</div></div></div>";
  return h;
}
function subMood(x, alt) {
  var s = G.sim, t = s.morale === null ? 1 : tier.Mo(s.morale), arr = alt ? T.people.moodAlt : (T.people.mood[x.pers] || T.people.mood.steady);
  return fmt(arr[t], { n: T.people.names[x.id] });
}
function teamListHtml(s) {
  if (!s.team || !s.team.length) return p(T.people.teamEmpty, "muted");
  var seen = {};
  return '<div class="team">' + s.team.map(function (x) {
    var alt = !!seen[x.pers]; seen[x.pers] = 1;   // 同性格的第二个人换一句，避免两行一样
    return '<div class="mate">' + Detail.avatarSvg(x.id, T.people.names[x.id], 38) + '<div><b>' + esc(T.people.names[x.id]) + "</b> · " + esc(T.people.roles[x.role]) + ' <span class="tag">' + esc(T.people.pers[x.pers]) + '</span><p class="muted small">' + esc(subMood(x, alt)) + "</p></div></div>";
  }).join("") + "</div>";
}
// ---------- 名片（弹层；名字、一句话、样式；样式可由前世解锁） ----------
function cardPrefs() { var pr = Store.loadPrefs(); return Object.assign({ name: "", motto: 0, style: "sky" }, pr.card || {}); }
function setCardPrefs(o) { var pr = Store.loadPrefs(); pr.card = Object.assign(cardPrefs(), o); Store.savePrefs(pr); }
function styleUnlocked(st) { if (["paper", "sky", "mint"].indexOf(st) >= 0) return true; var lg = Store.loadLegacy(); return !!(lg && lg.unlocked && lg.unlocked[st]); }
function cardHtml(s, editable) {
  var C = T.card, cp = cardPrefs(), name = cp.name || C.defaultName, st = styleUnlocked(cp.style) ? cp.style : "sky", pf = G.prof || {};
  var hl = [fmt(C.hl.weeks, { w: s.w })];
  if (s.completed) hl.push(fmt(C.hl.launches, { n: s.completed }));
  var rec = NPCS.filter(function (n) { return s.r[n] >= s.P.gate_need; }).map(function (n) { return T.npc[n]; });
  if (rec.length) hl.push(fmt(C.hl.recog, { list: rec.join(L("、", ", ")) }));
  if (s.team && s.team.length) hl.push(fmt(C.hl.team, { n: s.team.length }));
  if (s.dp_week !== null) hl.push(C.hl.dp);
  if (s.housing) hl.push(C.hl.house);
  var h = '<div class="bizcard st-' + st + '"><div class="bc-top"><span class="bc-firm">' + esc(companyName(pf.firm || 0)) + '</span><span class="bc-lv">' + esc(plateText(s.level)) + "</span></div>";
  h += '<div class="bc-name">' + esc(name) + '</div><div class="bc-motto">' + esc(C.mottos[cp.motto % C.mottos.length]) + "</div>";
  h += '<div class="bc-meta">' + esc(C.majorLab + L("：", ": ") + T.create.majors[pf.major || "cs"][0]) + (pf.mbti ? " · " + esc(pf.mbti) : "") + " · " + esc(talName(s.talent)) + "</div>";
  h += '<div class="bc-hl">' + hl.map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") + "</div></div>";
  if (editable) {
    h += '<label class="field">' + esc(C.name) + '<input id="cardname" maxlength="14" value="' + esc(cp.name || "") + '" placeholder="' + esc(C.defaultName) + '"></label>';
    h += '<div class="field">' + esc(C.motto) + '<div class="pills">' + C.mottos.map(function (m, i) { return '<button class="pill' + (cp.motto === i ? " on" : "") + '" data-act="card_motto" data-i="' + i + '">' + esc(m) + "</button>"; }).join("") + "</div></div>";
    h += '<div class="field">' + esc(C.style) + '<div class="pills">' + Object.keys(C.styles).map(function (k) {
      var ok = styleUnlocked(k);
      return '<button class="pill sw st-' + k + (st === k ? " on" : "") + '" data-act="card_style" data-v="' + k + '"' + (ok ? "" : " disabled") + ' title="' + esc(ok ? "" : C.unlockWhy[k]) + '">' + esc(C.styles[k] + (ok ? "" : " 🔒")) + "</button>";
    }).join("") + "</div></div>";
  }
  return h;
}
// ---------- 月报（每 4 周，挂在周报上） ----------
// 0.10.0：月报处的 1 题快评（1–5 分 + 可选一句），不点也能直接往下走；随日志带上（log.month_ratings）
function monthRateHtml(s) {
  if (!s.v18()) return "";
  var V = T.v18.monthRate, m = Math.floor((s.w - 1) / 4) + 1;
  if (!G.monthRate || G.monthRate.m !== m) G.monthRate = { m: m, w: s.w, score: null, note: "" };
  var cur = G.monthRate, h = '<div class="mrate"><div class="mq">' + esc(V.q) + '</div><div class="mrow"><span class="lo">' + esc(V.lo) + "</span>";
  V.opts.forEach(function (lab, i) { h += '<button type="button" class="pill' + (cur.score === i + 1 ? " on" : "") + '" data-act="mrate" data-v="' + (i + 1) + '">' + esc(lab) + "</button>"; });
  h += '<span class="hi">' + esc(V.hi) + "</span></div>";
  h += '<input type="text" id="mrate-note" maxlength="120" placeholder="' + esc(V.note) + '" value="' + esc(cur.note || "") + '">';
  return h + '<div class="muted small" id="mrate-ok">' + (cur.score ? esc(V.saved) : "") + "</div></div>";
}
function saveMonthRate() {
  var cur = G.monthRate; if (!cur) return;
  var arr = G.log.month_ratings = G.log.month_ratings || [], i = arr.findIndex(function (x) { return x.m === cur.m; });
  var rec = { m: cur.m, w: cur.w, score: cur.score, note: String(cur.note || "").trim().slice(0, 120), at: new Date().toString() };
  if (!rec.score && !rec.note) { if (i >= 0) arr.splice(i, 1); } else if (i >= 0) arr[i] = rec; else arr.push(rec);
  save();
}
function monthReport(s) {
  var m = G.monthStart; if (!m || s.w % 4 !== 0) return null;
  var M = T.month, lines = [], d = s.M - m.M;
  lines.push(fmt(M.money, { a: moneyNum(m.M), b: moneyNum(s.M), d: (d >= 0 ? "+" : "−") + moneyNum(Math.abs(d)) }));
  var ln = s.completed - m.completed;
  lines.push(ln > 0 ? fmt(M.launches, { n: ln }) : M.noLaunch);
  var best = null; Object.keys(m.acts).forEach(function (k) { if (!best || m.acts[k] > m.acts[best]) best = k; });
  if (best && T.actName[best]) lines.push(fmt(M.most, { a: T.actName[best] }));
  if (m.outings) lines.push(fmt(M.outings, { n: m.outings }));
  var tired = s.E < 30 || s.S >= 60, pool = tired ? M.close.tired : M.close.good;
  lines.push(pool[Math.floor(s.w / 4) % pool.length]);
  return { title: fmt(M.title, { m: Math.floor((s.w - 1) / 4) + 1 }), lines: lines };
}
// ---------- 转世继承：只有解锁（名片样式 + 前世记录），不带能力和存款 ----------
function recordLegacy() {
  if (G.legacyDone) return;
  var s = G.sim, lg = Store.loadLegacy() || { lives: 0, unlocked: {}, history: [] }, now = [];
  lg.unlocked = lg.unlocked || {}; lg.history = lg.history || [];
  function un(k, ok) { if (ok && !lg.unlocked[k]) { lg.unlocked[k] = { w: s.w, at: Date.now() }; now.push(k); } }
  un("night", s.level >= 1); un("gold", s.level >= 2); un("amber", s.dp_week !== null);
  lg.lives = (lg.lives || 0) + 1;
  lg.history.unshift({ lv: s.level, w: s.w, ended: s.ended, dp: s.dp_week !== null, major: (G.prof || {}).major, company: (G.prof || {}).company });
  lg.history = lg.history.slice(0, 5);
  Store.saveLegacy(lg);
  G.legacyDone = true; G.unlockedNow = now;
  if (G.log.end) G.log.end.legacy = { lives: lg.lives, new_unlocks: now };
}

// ---------- 输入 ----------
// ---------- 0.7.2 发送反馈（Web3Forms；页面里不写收件邮箱） ----------
// 官方免费套餐未公布 JSON 体积上限；付费附件示例按 1MB 校验。邮件网关常见限制更严，这里把整包保守限制在 90KB。超限则先去掉逐次点击时间戳等明细，保留汇总与问卷。
var FB = createFeedback({ get G() { return G; }, get T() { return T; }, lang: function () { return LANG; }, Q: Q, exportText: exportText, uiLog: uiLog, save: save, render: function () { render(); }, flash: function (m) { flash(m); }, onSent: function () { statTrack("send", { w: G.sim ? G.sim.w : 0, ph: G.phase }); } });
var renderSendBox = FB.renderSendBox, postFeedback = FB.postFeedback, shareLog = FB.shareLog;

function surveyWarn() { return G.phase === "end" && T.survey && !quickDone() ? T.survey.incomplete : ""; }
function copyLog() {
  var t = exportText(), done = function (ok) { G.modal = G.modal || (G.phase === "end" ? null : { type: "menu" }); var msg = ok ? (surveyWarn() || T.copied) : T.copyFail; if (G.modal) G.modal.msg = msg; else G.copyMsg = ok; flash(msg); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { done(true); }, function () { fallback(); });
  else fallback();
  function fallback() { var b = $("logbox"); if (b) { b.focus(); b.select(); try { done(document.execCommand("copy")); } catch (e) { done(false); } } else done(false); }
}
function flash(msg) { var f = document.createElement("div"); f.className = "flash"; f.textContent = msg; document.body.appendChild(f); setTimeout(function () { f.remove(); }, 1800); }
function download() {
  var blob = new Blob([exportText()], { type: "application/json" }), a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = L("再上一次班-日志-", "one-more-career-log-") + (G.modal && G.modal.prev ? L("上一局", "last-run") : G.log.meta.seed) + ".json"; document.body.appendChild(a); a.click(); a.remove();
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
  var stopEl = ev.target.closest("[data-stop]"); if (stopEl && stopEl !== el && el.contains(stopEl)) return;   // 点在卡片里（不是按钮）不关闭卡片
  var a = el.getAttribute("data-act"), s = G.sim;
  G.keepScroll = window.scrollY;
  try {
    switch (a) {
      case "start": beginWeek(); render(); break;
      case "continue": if (restoreRun()) render(); else { G.storeReset = false; render(); } break;
      case "new_game": if (AUTO || !Store.loadRun() || window.confirm(T.title2.newConfirm)) { startCreate(); render(); } break;
      case "settings": G.modal = { type: "settings" }; render(); break;
      case "lang": setLang(el.getAttribute("data-l")); render(); break;
      case "to_title": G.modal = null; G.endResultDismissed = true; saveRun(); freshG("title"); render(); break;
      case "end_stay": G.endResultDismissed = true; render(); break;
      case "more_toggle": G.moreOpen = !G.moreOpen; uiLog().survey_more = (uiLog().survey_more || 0) + 1; break;   // 原生 <details> 自己展开，这里只记状态
      case "mrate": { var mr = G.monthRate || (G.monthRate = {}); mr.score = +el.getAttribute("data-v"); saveMonthRate(); var row = el.parentNode; if (row) row.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b === el); }); var ok0 = $("mrate-ok"); if (ok0) ok0.textContent = T.v18.monthRate.saved; break; }
      case "cr_major": G.cr.major = el.getAttribute("data-v"); G.cr.step = 1; render(); break;
      case "cr_mbti": G.cr.mbti[+el.getAttribute("data-i")] = el.getAttribute("data-v"); G.cr.mbtiMode = "pick"; render(); break;
      case "cr_mbti_random": { var rr2 = new Eng.Mulberry((G.cr.seed * 31 + Date.now()) >>> 0); G.cr.mbti = MBTI_LETTERS.map(function (pr) { return pr[Math.floor(rr2.random() * 2)]; }); G.cr.mbtiMode = "random"; render(); break; }
      case "cr_mbti_skip": G.cr.mbti = [null, null, null, null]; G.cr.mbtiMode = "skip"; G.cr.step = 2; render(); break;
      case "cr_mbti_ok": G.cr.step = 2; render(); break;
      case "cr_company": G.cr.company = el.getAttribute("data-v"); G.cr.step = 3; render(); break;
      case "cr_send": { var c3 = G.cr, ok = c3.sent.length >= c3.fails; c3.sent.push({ i: c3.sent.length, ok: ok, v: c3.sent.length % 3 }); if (ok) c3.offer = c3.sent.length - 1; render(); break; }
      case "cr_accept": finishCreate(); render(); break;
      case "detail_next": { var d0 = G.dq[0]; if (!d0) break; d0.i += 1; if (d0.i >= d0.lines.length) detailDone(false); render(); break; }
      case "detail_skip": detailDone(true); render(); break;
      case "hire_pick": { var hid = el.getAttribute("data-id"), hp = G.hirePick || (G.hirePick = []), hx = hp.indexOf(hid); if (hx >= 0) hp.splice(hx, 1); else if (hp.length < 3) hp.push(hid); render(); break; }
      case "hire_ok": { var team = G.sim.hire(G.hirePick || []); G.hiredW = G.sim.w; G.hirePick = []; uiLog().hire = { w: G.sim.w, ids: team.map(function (x) { return x.id; }), offered: G.sim.candidates().map(function (x) { return x.id; }) }; flash(fmt(T.people.hired, { list: team.map(function (x) { return T.people.names[x.id]; }).join(L("、", ", ")) })); save(); render(); break; }
      case "card_motto": setCardPrefs({ motto: +el.getAttribute("data-i") }); render(); break;
      case "card_style": setCardPrefs({ style: el.getAttribute("data-v") }); render(); break;
      case "rebirth": if (AUTO || G.sendState === "sent" || window.confirm(T.end2.rebirthConfirm)) { Store.savePrevLog(G.log); Store.clearRun(); startCreate(); render(); } break;
      case "project":
        if (el.getAttribute("data-blocked") && !AUTO) { flash(el.getAttribute("data-msg") || ""); break; }   // 灰按钮：只提示原因，不花行动点
        doAction("project" + (el.getAttribute("data-mode") ? ":" + el.getAttribute("data-mode") : "")); break;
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
          if (obj === "card") G.modal = null;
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
      case "toend": G.phase = "end"; recordLegacy(); save(); render(); break;
      case "menu": G.modal = { type: "menu" }; render(); break;
      case "close": G.modal = null; render(); break;
      case "copy": copyLog(); break;
      case "download": download(); break;
      case "send_feedback": postFeedback(el.getAttribute("data-note") === "1"); break;
      case "send_again":
        if (window.confirm(L("已经发送过了，确定再发一次吗？", "Already sent. Send again?"))) { G.sendState = "idle"; postFeedback(); }
        break;
      case "share_log": shareLog(); break;
      case "export_prev": G.modal = { type: "menu", prev: true }; render(); break;
      case "restart": if (G.phase === "end" || window.confirm(T.restartConfirm)) { Store.savePrevLog(G.log); Store.clearRun(); startCreate(); render(); } break;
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
  if (el && el.id === "sendnote") G.noteDraft = el.value.slice(0, 300);
  if (el && el.id === "mrate-note" && G.monthRate) { G.monthRate.note = el.value.slice(0, 120); saveMonthRate(); var ok1 = $("mrate-ok"); if (ok1) ok1.textContent = T.v18.monthRate.saved; }   // 0.9.3：中途发送的留言草稿（不重绘，免得输入时丢焦点）
  if (el && el.id === "cardname") { setCardPrefs({ name: el.value.slice(0, 14) }); var nm = document.querySelector(".bizcard .bc-name"); if (nm) nm.textContent = el.value || T.card.defaultName; }
});
function reportErr(e) { errors.push(String(e && e.stack || e)); try { G.log.errors = errors.slice(); save(); } catch (x) {} document.title = "ERROR"; var d = document.createElement("div"); d.className = "err"; d.textContent = String(e && e.stack || e); document.body.appendChild(d); }
window.addEventListener("error", function (e) { reportErr(e.error || e.message); });
// 0.10.0：最后活跃（页面切到后台 / 关掉时发一次；统计没开时什么都不发）
document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden" && G && G.sim && !AUTO) statTrack("active", { w: G.sim.w, ph: G.phase }); });

// ---------- 自动试玩（冒烟测试：按「均衡」策略点真实按钮） ----------
var autoPol = !AUTO ? null : Q.autopol === "random" ? new Po.RandomP() : Q.autopol === "projfirst" ? new Po.ProjectFirst({ ot: OT }) : new Po.Balanced({ ot: OT }), autoTimer = null, autoPlan = null;
function click(sel) { var el = document.querySelector(sel); if (!el) throw new Error("autoplay: 找不到按钮 " + sel); if (el.disabled) throw new Error("autoplay: 按钮不可用 " + sel); el.click(); }
function sig(s) { return [s.talent, s.E.toFixed(2), s.S.toFixed(2), s.Pr.toFixed(2), s.C.toFixed(2), s.M, s.r.zhou, s.r.lin, s.r.chen, s.progress.toFixed(2), s.completed, s.level, s.log.events_handled, Object.keys(s.owned).length, s.dp_week].join(","); }
function autoStop() { document.title = "AUTOPLAY_STOP"; AUTO = false; }   // 停下后交给截图脚本手动点，不再自动走
function autoStep() {
  clearTimeout(autoTimer);
  autoTimer = setTimeout(function () {
    try {
      var s = G.sim;
      if (G.phase === "title") return click('[data-act="new_game"]');
      if (G.phase === "create") {
        var c = G.cr;   // 自动试玩走标准开局：计算机 / 跳过 MBTI / 大厂（= 0.8.1 默认局，和引擎对拍一致）
        if (c.step === 0) return click('[data-act="cr_major"][data-v="' + (Q.major || "cs") + '"]');
        if (c.step === 1) return click('[data-act="cr_mbti_skip"]');
        if (c.step === 2) return click('[data-act="cr_company"][data-v="' + (Q.company || "big") + '"]');
        if (c.step === 3) return click(c.offer === null ? '[data-act="cr_send"]' : '[data-act="cr_accept"]');
        return click('[data-act="start"]');
      }
      if (G.dq && G.dq.length) {
        if (Q.stopdetail && G.dq[0].kind === Q.stopdetail) { autoStop(); return; }
        return click(Q.readdetail ? '.detail-actions [data-act="detail_next"]' : '[data-act="detail_skip"]');
      }
      if (needHire()) {
        if (Q.stophire) { autoStop(); return; }
        var want = autoPol.hire_choice(s, s.candidates()), hp = G.hirePick || [];
        for (var hi = 0; hi < want.length; hi++) if (hp.indexOf(want[hi]) < 0) return click('[data-act="hire_pick"][data-id="' + want[hi] + '"]');
        return click('[data-act="hire_ok"]');
      }
      if (G.phase === "report") {
        if (Q.stopat && s.w >= +Q.stopat) { autoStop(); return; }
        return click(G.ended ? '[data-act="toend"]' : (s.weekend_pending ? '[data-act="to_weekend"]' : '[data-act="next"]'));
      }
      if (Q.stopstory && G.phase === "week" && G.feedback.join("").length && s.notes.some(function (n) { return n.type === "story"; }) && !G.modal) { autoStop(); return; }
      if (G.phase === "weekend") {
        if (Q.stopwk && s.w < +Q.stopwk) { /* 继续 */ }
        else if ((Q.stopweekend || Q.stopwkresult) && (Q.stopwkresult ? G.weekendDone : !G.weekendDone)) { autoStop(); return; }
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
        autoStop(); return;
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
      var a = s.pick_action(autoPol); autoPlan = a;   // v1.7：推进被卡住时不选它（和真人一致）
      if (a === "project" || a === "manage") return click('[data-act="' + a + '"]');
      if (a.indexOf("project:") === 0) return click('[data-act="project"][data-mode="' + a.split(":")[1] + '"]');
      if (a === "event") return click(s.queue.length ? '[data-act="event"]' : '[data-act="project"]');
      if (a.indexOf("interact") === 0) return click('[data-act="interact"]');
      // 个人事务：rest / rest+ / treat / housing
      if ((a === "rest+" && (s.M < s.P.restp_cost || s.broke)) || (a === "treat" && s.M < s.P.treat_cost) || (a === "housing" && (s.housing || s.M < s.P.housing_cost))) autoPlan = "rest";
      return click('[data-act="personal"]');
    } catch (e) { reportErr(e); }
  }, +(Q.speed || 15));
}

Store.rotateLastLog();
(function boot() {
  var pr = Store.loadPrefs();
  var lg = Q.lang === "en" || Q.lang === "zh" ? Q.lang : (pr.lang || "zh");
  LANG = lg; T = TEXTS[lg]; document.documentElement.lang = lg === "en" ? "en" : "zh-CN"; if (lg === "en") document.title = "One More Career · Test build";
  freshG("title");
  G.storeReset = STORE_RESET;
  render();
})();
window.__G = function () { return G; };
window.__fbPayload = function () { return FB.buildMailPayload(); }; // 自测用：查看将要发送的内容（不发送）
