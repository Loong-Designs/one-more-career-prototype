/* 《再上一次班》规则引擎（唯一规则来源）。纯逻辑：不碰 DOM，随机数全部来自 Mulberry（同种子同结果）。
 * 规则版本见 src/version.js（RULES）。参数在 src/content/params.js。
 * 改规则后跑 tests/run_all.sh；有意改动数值时用 node tests/golden.test.mjs --write 更新对照表并在 README 记一笔。
 * 带「[展示]」注释的代码只记录叙事提示（notes），不影响数值、不消耗随机数。 */
var NPCS = ["zhou", "lin", "chen"];
var FOCUS = ["冲刺周", "评审周", "救火周", "平静周"];
var TALENTS = ["结果导向", "玻璃心", "运气不错"];

function Mulberry(seed) { this.a = seed >>> 0; }
Mulberry.prototype.random = function () {
  this.a = (this.a + 0x6D2B79F5) >>> 0;
  var a = this.a;
  var t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = ((t + Math.imul(t ^ (t >>> 7), 61 | t)) >>> 0) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
Mulberry.prototype.randint = function (a, b) { return a + Math.floor(this.random() * (b - a + 1)); };
Mulberry.prototype.choice = function (seq) { return seq[Math.floor(this.random() * seq.length)]; };
Mulberry.prototype.choices = function (pop, weights) {
  var cum = [], t = 0.0, i;
  for (i = 0; i < weights.length; i++) { t += weights[i]; cum.push(t); }
  var x = this.random() * t;
  for (i = 0; i < cum.length; i++) if (x < cum[i]) return [pop[i]];
  return [pop[pop.length - 1]];
};

function pyRound(x) { // Python round()：四舍六入五成双
  var f = Math.floor(x), d = x - f;
  if (d > 0.5) return f + 1;
  if (d < 0.5) return f;
  return (f % 2 === 0) ? f : f + 1;
}
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

function Sim(P, policy, opts) {
  opts = opts || {};
  this.seed = opts.seed;
  this.rng = opts.rng || new Mulberry(opts.seed);
  this.P = P; this.policy = policy;
  this.overtime_on = !!opts.overtime;
  this.obs_enabled = opts.obs !== false;
  this.weeks = opts.weeks || P.weeks || 20;
  this.talent = opts.talent || this.rng.choice(opts.talentPool || P.talents || TALENTS);   // 0.9：MBTI 只缩小抽签范围，仍只用一次随机数
  this.daily_on = true;   // 日常事件选项（v0.9 起常开；字段保留给 UI 用）
  this.tf = (P.tal_fx || {})[this.talent] || {};
  this.dmap = {}; this.bag = { routine: [], opp: [] };
  var self0 = this; ["routine", "opp"].forEach(function (k) { P.ev_pool[k].forEach(function (e) { self0.dmap[e.id] = e; }); });
  (P.ev_tier || []).forEach(function (e) { self0.dmap[e.id] = e; });   // v1.8：按职级分开的事件（不消耗随机数）
  this.obs_start = P.obs_start; this.obs_len = P.obs_len;
  this.E = P.e_start; this.S = P.s_start; this.Pr = P.p_start; this.C = P.c_start; this.M = P.m_start;
  this.r = { zhou: 0, lin: 0, chen: 0 };
  this.last_inter = { zhou: 0, lin: 0, chen: 0 };
  this.level = 0; this.level_week = { 0: 1 };
  this.progress = 0.0; this.g1 = false; this.g2 = false; this.completed = 0;
  this.sick = false; this.sick_rest = 0;
  this.queue = []; this.crisis_forced = 0; this.overtime_pending = false;
  this.chen_tag = null; this.chen_block = false; this.chen_attempts = 0; this.chen_fixed = false;
  this.morale = null;
  this.topics = {}; this.enc_n = 0; this.enc_last = -9; this.transferred = false;   // v1.6：聊天话题（最近发生的事）、林总鼓励次数、是否调过组
  this.team = []; this.team_out = 0; this.hired = false; this._team_n = 0;   // v1.5：具名下属（面试挑选；无分配/培养/资源）
  this.owned = {}; this.dp_week = null;        // v1.4：买到的持久物品 {id: 买入周}；首付达成周
  this.rent_up = 0; this.rent_hiked = false;   // v1.3：房租上涨后每周多付（并入生活开销）
  this.obs_active = false; this.obs_result = null; this.obs_goals_needed = 3; this.obs_prog_gain = 0.0;
  this.obs_completed = false; this.obs_state_streak = 0; this.obs_lowered = false; this.obs_mentor_used = false;
  this.obs_end = null; this._obs_prog_last = 0; this.obs_met_last = null;
  this.eval_block_until = 0; this.dd_streak = 0; this.housing = false; this.ended = null;
  this.dd_cap_mult = 1.0; this.ap_left = 0; this.ap_this_week = 0; this.w = 0;
  this.week_ap = {}; this.gain_this_week = 0.0; this.focus = null; this._comp_start = 0; this.ot_used = false;
  this.log = { dd_events: 0, dd_take: 0, dd_pass: 0, dd_ignored: 0, sick_weeks: 0, crisis: 0, ot_weeks: 0,
    treats: 0, broke_weeks: 0, tight_weeks: 0, zero_weeks: 0, exp_events: 0, exp_paid: 0, exp_skipped: 0,
    housing_week: null, events_handled: 0, events_worsened: 0, weekly_actions: [] };
  this.notes = [];          // [展示] 本周发生的叙事节点
  // v1.1：冷却、自选事件、小确幸、同事小故事、周末
  this.v11 = true;          // 旧字段名，UI 与日志里仍在用
  this.v13 = true;
  this.cd = {};
  this.joy_used = []; this.joy_last = -9;
  this.story_used = [];
  this.handled_dids = [];
  this.weekend = null;
  this.weekend_pending = false;
  Object.assign(this.log, { joy: 0, story: 0, left_dl: 0, left_soft: 0, weekend: {}, dedup: 0 });
  this._eid = 0;            // [展示] 事件编号（不消耗随机数）
  // v1.8：推进迭代三种做法的次数；按职级分开的事件袋子
  this.pm_n = { safe: 0, bold: 0, help: 0 }; this.pm_bad = 0; this.help_wk = -1; this.bag18 = null;
}
var S_ = Sim.prototype;
S_.g = function (k, d) { return this.P[k] === undefined ? d : this.P[k]; };
S_.note = function (type, data) { var n = data || {}; n.type = type; n.w = this.w; this.notes.push(n); };
S_.newEv = function (o) { o.id = ++this._eid; this.queue.push(o); return o; };

// ---------- 状态读取 ----------
S_.eff = function () {
  var P = this.P, self = this, fe, fs, i;
  for (i = 0; i < P.eff_E.length; i++) if (self.E >= P.eff_E[i][0]) { fe = P.eff_E[i][1]; break; }
  for (i = 0; i < P.eff_S.length; i++) if (self.S >= P.eff_S[i][0]) { fs = P.eff_S[i][1]; break; }
  var e = fe * fs;
  if (this.sick) e *= P.sick_eff;
  if (this.talent === "玻璃心" && this.S >= 50) e *= 0.9;
  return e;
};
S_.recog_count = function () { var c = 0; for (var i = 0; i < 3; i++) if (this.r[NPCS[i]] >= this.P.gate_need) c++; return c; };
S_.recog_need = function (e) { return (this.v16() && this.transferred && this.level === 0) ? Math.min(e.recog, this.P.transfer_recog) : e.recog; };   // v1.6：调组后新同事还不熟，认可要求降一档
S_.blocked_reviewer = function () {
  if (this.progress >= 49 && !this.g1 && this.progress < 50) return "zhou";
  if (this.progress >= 99 && this.progress < 100) {
    if (!this.g2 && this.r.lin < this.P.gate_need) return "lin";
    if (this.chen_block) return "chen";
  }
  return null;
};
S_.ap_total = function () { return this.P.ap[this.level]; };
S_.worsened_count = function () { return this.queue.filter(function (e) { return e.worsened; }).length; };
S_.cnt = function (a) { return this.week_ap[a] || 0; };
S_._dim = function (a) {
  if (this.cnt(a) >= this.P.dim_after) return [this.P.dim_mult, this.P.dim_extra_S];
  return [1.0, 0];
};

// ---------- 动作 ----------
S_.act = function (a) {
  var P = this.P, kind = a.split(":")[0];
  var d = this._dim(kind !== "rest+" ? kind : "rest"), m = d[0], xs = d[1];
  if (kind === "project") this.do_project(m, xs, a.split(":")[1]);
  else if (kind === "event") this.do_event(m, xs);
  else if (kind === "interact") this.do_interact(a.split(":")[1], m, xs);
  else if (kind === "manage") {
    if (this.level < 2) return this.act("project");
    this.morale = Math.min(100, this.morale + P.morale_gain * m);
    this.E -= P.manage_E; this.S += P.manage_S + xs;
  } else if (kind === "rest" || kind === "rest+") {
    var cal = this.focus === "平静周" ? P.calm_mult : 1.0;
    if (kind === "rest+" && this.M >= P.restp_cost) {
      this.M -= P.restp_cost; this.money_d("restp", -P.restp_cost);
      this.E += P.restp_E * cal * m; this.S -= P.restp_S * cal * m;
    } else {
      this.E += P.rest_E * cal * m; this.S -= P.rest_S * cal * m;
    }
    if (this.sick) {
      this.sick_rest += 1;
      if (this.sick_rest >= 2) { this.sick = false; this.sick_rest = 0; this.note("recovered", { how: "rest" }); }
    }
    kind = "rest";
  } else if (kind === "housing") {
    if (this.housing || this.M < P.housing_cost) return this.act("rest");
    this.M -= P.housing_cost; this.money_d("housing", -P.housing_cost); this.housing = true; this.log.housing_week = this.w; this.note("housing");
    if (this.g("v14", false)) this.leave_old_landlord();
  } else if (kind === "treat") {
    if (this.sick && this.M >= P.treat_cost) {
      this.M -= P.treat_cost; this.money_d("treat", -P.treat_cost); this.sick = false; this.sick_rest = 0; this.log.treats += 1; this.note("recovered", { how: "treat" });
    } else return this.act("rest");
  } else throw new Error("unknown action " + a);
  this.week_ap[kind] = (this.week_ap[kind] || 0) + 1;
  this.E = clamp(this.E, 0, 100); this.S = clamp(this.S, 0, 100);
};

// ---------- v1.6：聊天话题。找人聊不再看次数，而看「最近和这个人发生过什么」 ----------
var TOPIC_PRI = { chain: 5, review: 5, obs: 5, friction: 4, transfer: 4, launch: 3, promo: 3, newbie: 3, encourage: 3, worked: 2 };
S_.v16 = function () { return this.P.v16 === true; };
S_.topic = function (n, k, x) {
  if (!this.v16() || !n) return;
  var cur = this.topics[n];
  if (cur && (TOPIC_PRI[cur.k] || 0) > (TOPIC_PRI[k] || 0) && this.w - cur.w < this.P.topic_weeks) return;
  this.topics[n] = { k: k, w: this.w, x: x === undefined ? null : x };
};
S_.requester_of = function (ev) { return ev.kind === "disturb" ? ev.who : ((this.P.requester || {})[ev.did] || null); };
S_.in_grace = function () { return this.v16() && this.w <= this.P.grace_w; };
S_.no_rel_loss = function () { return this.v18() && this.w <= this.P.grace_norel_w; };   // v1.8：第 1–2 周没处理的事不掉关系（同页还写着适应期）
// 林总的鼓励：前期（初级、第 2–10 周）状态或进度出了问题时，给一句具体的建议，并带一点实际的帮助。最多两次，不用随机数。
S_.check_encourage = function () {
  var P = this.P, w = this.w;
  if (!this.v16() || this.level > 0 || w < 2 || w > P.enc_to || this.enc_n >= P.enc_max || w - this.enc_last < P.enc_gap) return;
  var tip = null;
  if (this.E < P.enc_E) tip = "tired";
  else if (this.S >= P.enc_S) tip = "tense";
  else if (this.worsened_count() >= P.enc_pile) tip = "pile";
  else if (w >= 3 && (this.completed * 100 + this.progress) < P.enc_pace * (w - 1)) tip = "slow";
  if (!tip) return;
  if (tip === "tired") { this.E += P.enc_tired_E; this.S -= P.enc_tired_S; }
  else if (tip === "tense") { this.S -= P.enc_tense_S; }
  else if (tip === "pile") {
    var q = this.queue, i;
    for (i = 0; i < q.length; i++) if (q[i].worsened && q[i].kind === "generic") { q.splice(i, 1); break; }
    this.S -= 3;
  } else if (tip === "slow") { this.add_progress(P.enc_slow_prog); }
  this.E = clamp(this.E, 0, 100); this.S = clamp(this.S, 0, 100);
  this.enc_n += 1; this.enc_last = w;
  this.topic("lin", "encourage", tip);
  this.note("encourage", { tip: tip });
};

// ---------- v1.8：推进迭代三种做法 ----------
// 稳妥：进度少一点、压力小、没风险；冒进：进度多、更累更紧，有一定概率出岔子（返工）；找人帮忙：要有人愿意帮（关系够），进度稳、更省力，但欠个人情（关系 −1），每周最多一次。
S_.v18 = function () { return this.P.v18 === true; };
S_.helper = function () {
  if (!this.v18() || this.help_wk === this.w) return null;
  var need = this.P.pm.help_need, best = null, self = this;
  ["zhou", "chen"].forEach(function (n) { if (self.r[n] >= need && (!best || self.r[n] > self.r[best])) best = n; });
  return best;
};
S_.do_project = function (m, xs, mode) {
  if (this.v18()) return this.do_project18(m, xs, mode);
  return this.do_project17(m, xs);
};
S_.do_project18 = function (m, xs, mode) {
  var P = this.P, PM = P.pm, e = this.eff();
  if (mode !== "bold" && mode !== "help") mode = "safe";
  var helper = mode === "help" ? this.helper() : null;
  if (mode === "help" && !helper) mode = "safe";
  var o = PM[mode];
  var mult = this.proj_mult();
  var tf = this.tf, tm = tf.pm === undefined ? 1.0 : tf.pm;
  if (this.focus !== "冲刺周" && tf.pm_nonsprint !== undefined) tm *= tf.pm_nonsprint;
  var lvm = P.proj_lv ? P.proj_lv[this.level] : 1;
  var gain = P.proj_gain * lvm * e * mult * m * tm * o.g;
  var cap = (P.cap_base + P.cap_c * this.C) * mult * this.dd_cap_mult * (o.cap || 1);
  gain = Math.max(0.0, Math.min(gain, cap - this.gain_this_week));
  this.gain_this_week += gain;
  this.pm_n[mode] += 1;
  var bad = false;
  if (mode === "bold") bad = this.rng.random() < Math.max(0.05, o.risk - (tf.risk || 0));
  var c0 = this.completed;
  this.add_progress(gain);
  if (bad && this.completed > c0) bad = false;   // 这一下正好上线了，就不算出岔子
  this.Pr = Math.min(100, this.Pr + P.proj_P + (o.Pr || 0));
  this.E -= P.proj_E - (this.talent === "结果导向" ? 2 : 0) + this.sfx("proj_E") + (o.E || 0);
  this.S += P.proj_S + xs + (this.tf.pS || 0) + (o.S || 0);
  if (helper) {
    this.help_wk = this.w;
    this.r[helper] = Math.max(-10, this.r[helper] - o.rel);
    this.note("pm_help", { who: helper });
  }
  if (bad) {   // 冒进出岔子：返工一截，心里更紧
    this.pm_bad += 1;
    this.progress = Math.max(0.0, this.progress - o.bad_prog);
    if (this.progress < 49) this.g1 = false;
    if (this.progress < 99) this.g2 = false;
    this.S += o.bad_S;
    this.note("pm_bad");
  }
  this.last_pm = { mode: mode, bad: bad, who: helper };
};
S_.do_project17 = function (m, xs) {
  var P = this.P, e = this.eff();
  var mult = this.focus === "冲刺周" ? P.sprint_mult : 1.0;
  var tf = this.tf, tm = tf.pm === undefined ? 1.0 : tf.pm;
  if (this.focus === "冲刺周" && tf.sprint !== undefined) mult = tf.sprint;
  else if (this.focus !== "冲刺周" && tf.pm_nonsprint !== undefined) tm *= tf.pm_nonsprint;
  var lvm = (this.v16() && P.proj_lv) ? P.proj_lv[this.level] : 1;
  var gain = P.proj_gain * lvm * e * mult * m * tm;
  var cap = (P.cap_base + P.cap_c * this.C) * mult * this.dd_cap_mult;
  gain = Math.max(0.0, Math.min(gain, cap - this.gain_this_week));
  this.gain_this_week += gain;
  this.add_progress(gain);
  this.Pr = Math.min(100, this.Pr + P.proj_P);
  this.E -= P.proj_E - (this.talent === "结果导向" ? 2 : 0) + this.sfx("proj_E");
  this.S += P.proj_S + xs + (this.tf.pS || 0);
};

S_.add_progress = function (gain) {
  var need = this.P.gate_need, p = this.progress + gain;
  if (!this.g1 && p >= 49) { if (this.r.zhou >= need) this.g1 = true; else p = 49.0; }
  if (this.g1 && !this.g2 && p >= 99) { if (this.r.lin >= need && !this.chen_block) this.g2 = true; else p = 99.0; }
  if (this.g1 && this.g2 && this.chen_block && p >= 99) p = 99.0;
  this.progress = p;
  if (p >= 100) this.complete_project();
  else { var b = this.blocked_reviewer(); if (b === "zhou" || b === "lin") this.ensure_review_event(); }
};
S_.ensure_review_event = function () {
  var rv = this.blocked_reviewer();
  if ((rv === "zhou" || rv === "lin") && !this.queue.some(function (e) { return e.kind === "review"; }))
    this.newEv({ kind: "review", worsened: false, opp: false, born: this.w, who: rv });
  if (rv) this.topic(rv, "review");
};
S_.complete_project = function () {
  this.completed += 1;
  this.Pr = Math.min(100, this.Pr + 6);
  this.progress = 0.0; this.g1 = false; this.g2 = false;
  if (this.obs_active) this.obs_completed = true;
  var lb = this.g("launch_bonus", 0);   // v1.5：初创公司的上线奖金
  if (lb) { this.M += lb; this.money_d("launch_bonus", lb); }
  this.note("launch", { n: this.completed });
  this.topic("zhou", "launch", this.completed); this.topic("lin", "launch", this.completed);
};
S_.regate = function () { if (this.progress >= 49) this.add_progress(this.progress >= 99 ? 1.0 : 0.0); };

S_.is_deadline = function (e) {
  return e.kind === "disturb" || (e.kind === "generic" && (this.P.deadline_ids || []).indexOf(e.did) >= 0);
};
S_.pick_key = function (e) { // v1.1 默认预选：陈然 > 本周的机会 > 新的截止类 > 新的日常 > 评审 > 新的打扰 > 开销 > 拖到下周的
  if (e.kind === "chain") return -9;
  if (e.worsened) return -1;
  if (this.P.default_opp_first && e.kind === "generic" && e.opp && !this.is_deadline(e)) return -8;
  if (e.kind === "generic" && this.is_deadline(e)) return -7;
  if (e.kind === "generic") return -6;
  if (e.kind === "review") return -5;
  if (e.kind === "disturb") return -4;
  return -2;
};
S_.eventOrder = function () { // 默认预选顺序（稳定排序；界面显示顺序 = 处理顺序）
  var self = this;
  return this.queue.slice().sort(function (a, b) { return self.pick_key(a) - self.pick_key(b); });
};
S_.default_pick = function () { return this.eventOrder().slice(0, this.P.event_slots); };
S_.peekEvents = function () {
  if (this.policy && this.policy.pick_events) return this.policy.pick_events(this).slice(0, this.P.event_slots);
  return this.default_pick();
};

S_.do_event = function (m, xs) {
  var P = this.P, self = this;
  var take = null;
  if (this.policy && this.policy.pick_events) take = this.policy.pick_events(this);
  if (take === null || take === undefined) take = this.default_pick();
  take = take.slice(0, P.event_slots);
  take.forEach(function (ev) {
    for (var i_ = 0; i_ < self.queue.length; i_++) if (self.queue[i_] === ev) { self.queue.splice(i_, 1); break; }
    self.log.events_handled += 1;
    var res = { ev: ev };
    if (ev.kind === "chain") {
      var ch = self.policy.chen_choice(self);
      res.choice = ch;
      if (ch === "help") { self.chen_tag = "help"; self.r.chen += 3; self.Pr = Math.min(100, self.Pr + 0); self.topic("chen", "chain", "help"); }
      else if (ch === "steal") {
        self.chen_tag = "steal"; self.r.chen -= 3; self.C -= 2; self.Pr = Math.min(100, self.Pr + 1);
        self.r.lin += self.g("steal_lin", 0);
        if (self.g("steal_prog", 0)) self.add_progress(P.steal_prog);
        self.topic("chen", "friction", "steal");
      } else self.chen_tag = null;
    } else if (ev.kind === "disturb") {
      if (!ev.worsened) res.choice = self.resolve_disturb(ev); else res.choice = "late";
    } else if (ev.kind === "expense" && ev.sub === "rent") {
      var rc = self.policy.rent_choice ? self.policy.rent_choice(self, ev) : "accept";
      self.apply_rent(rc); res.choice = rc;
    } else if (ev.kind === "expense") {
      if (!ev.worsened) {
        var c2 = self.policy.expense_choice ? self.policy.expense_choice(self, ev) : "pay";
        if (c2 === "pay" && self.M >= ev.cost) { self.M -= ev.cost; self.money_d("expense", -ev.cost); self.log.exp_paid += 1; res.choice = "pay"; }
        else { self.S += P.exp_skip_S; self.E -= P.exp_skip_E; self.log.exp_skipped += 1; res.choice = "skip"; }
      } else res.choice = "late";
    } else if (ev.kind === "review") {
      self.r[ev.who] += P.review_event_gain + (self.tf.review || 0);
      self.last_inter[ev.who] = self.w;
    } else if (ev.did && !ev.worsened) {
      var d = self.do_daily(ev); self.handled_dids.push(ev.did); res.opt = d.opt; res.tal = d.tal; res.risk = d.risk; res.choice = d.opt;
    } else {
      self.C += 1;
      if (ev.team && self.morale !== null) { self.morale = Math.min(100, self.morale + self.g("team_fix_morale", 0)); res.team = true; }
    }
    if (ev.kind === "generic" || ev.kind === "disturb") { var rq = self.requester_of(ev); if (rq && (ev.kind !== "disturb" || res.choice === "take")) self.topic(rq, "worked", ev.did || ev.dtype); }
    self.note("handled", res);
  });
  this.E -= P.event_E; this.S += P.event_S + xs;
  this.regate();
};

// ---------- 日常事件选项（v0.9） ----------
// v1.8：事件按职级分开。tier：0 初级 / 1 刚独立 / 2 高级（独立满 sr_after 周）/ 3 小组长。
// 基础事件按 ev_retire 逐步退出（职级高了就不再抽到），每档有自己的专属事件。档位变了，袋子按新档重装（不消耗随机数）。
S_.tier = function () {
  if (this.level >= 2) return 3;
  if (this.level === 1) return (this.w - this.level_week[1] >= this.P.sr_after) ? 2 : 1;
  return 0;
};
S_.pool18 = function (k, t) {
  var P = this.P, ret = P.ev_retire || {}, out = [];
  P.ev_pool[k].forEach(function (e) { if ((ret[e.id] === undefined ? 3 : ret[e.id]) >= t) out.push(e.id); });
  (P.ev_tier || []).forEach(function (e) { if (e.kind === k && e.tier[0] <= t && t <= e.tier[1]) out.push(e.id); });
  return out;
};
S_.mk_generic18 = function (opp) {
  var ev = { kind: "generic", worsened: false, opp: opp, born: this.w };
  var k = opp ? "opp" : "routine", t = this.tier(), self = this;
  if (!this.bag18 || this.bag18.t !== t) {
    var keep = this.bag18 ? this.bag18 : { routine: [], opp: [] }, nb = { t: t };
    var t0 = this.bag18 ? this.bag18.t : -1;
    // 换档：旧袋里仍可用的留下，同时立刻放进新解锁的这一档专属事件（升职后马上能遇到新的一批）
    ["routine", "opp"].forEach(function (kk) {
      var pool = self.pool18(kk, t), fresh = (self.P.ev_tier || []).filter(function (e) { return e.kind === kk && e.tier[0] > t0 && e.tier[0] <= t && t <= e.tier[1]; }).map(function (e) { return e.id; });
      nb[kk] = keep[kk].filter(function (id) { return pool.indexOf(id) >= 0 && fresh.indexOf(id) < 0; }).concat(t0 < 0 ? [] : fresh);
    });
    this.bag18 = nb;
  }
  if (!this.bag18[k].length) this.bag18[k] = this.pool18(k, t);
  var did = this.rng.choice(this.bag18[k]); this.bag18[k].splice(this.bag18[k].indexOf(did), 1); ev.did = did;
  ev.id = ++this._eid;
  this.queue.push(ev); return ev;
};
S_.mk_generic = function (opp) {
  if (this.v18()) return this.mk_generic18(opp);
  var ev = { kind: "generic", worsened: false, opp: opp, born: this.w };
  var k = opp ? "opp" : "routine";
  if (!this.bag[k].length) this.bag[k] = this.P.ev_pool[k].map(function (e) { return e.id; });
  var did = this.rng.choice(this.bag[k]); this.bag[k].splice(this.bag[k].indexOf(did), 1); ev.did = did;
  ev.id = ++this._eid;
  this.queue.push(ev); return ev;
};
S_.avail_opts = function (ev) { var t = this.talent; return this.dmap[ev.did].opts.filter(function (o) { return !o.need || o.need === t; }); };
S_.merged_fx = function (o) {
  var fx = Object.assign({}, o.fx), tf = this.tf, k;
  var td = o.tal && o.tal[this.talent];
  if (td) for (k in td) fx[k] = (fx[k] || 0) + td[k];
  if (o.no && tf.no) { fx.S = (fx.S || 0) + tf.no[0]; fx.E = (fx.E || 0) - tf.no[1]; }
  if (o.help && tf.help) fx.C = (fx.C || 0) + tf.help;
  return fx;
};
S_.risk_p = function (o) { return Math.min(0.95, Math.max(0.05, o.risk.p + (this.tf.risk || 0))); };
S_.apply_fx = function (fx) {
  this.E += fx.E || 0; this.S += fx.S || 0;
  this.Pr = Math.max(0, Math.min(100, this.Pr + (fx.Pr || 0))); this.C = Math.max(0, Math.min(100, this.C + (fx.C || 0)));
  if (fx.M) {
    var m0 = this.M;
    this.money_d("fx", fx.M);
    if (m0 + fx.M < 0) { this.money_d("shortfall", -(m0 + fx.M)); this.M = 0; }
    else this.M = m0 + fx.M;
  }
  var d = fx.prog || 0;
  if (d > 0) this.add_progress(d);
  else if (d < 0) {
    this.progress = Math.max(0.0, this.progress + d);
    if (this.progress < 49) this.g1 = false;
    if (this.progress < 99) this.g2 = false;
  }
  for (var i = 0; i < 3; i++) { var n = NPCS[i]; if (fx[n]) this.r[n] = Math.max(-10, Math.min(10, this.r[n] + fx[n])); }
  if (fx.ap) this.ap_left = Math.max(0, this.ap_left - fx.ap);
  if (fx.mo && this.morale !== null) this.morale = clamp(this.morale + fx.mo, 0, 100);   // v1.8：小组长事件影响组里士气
};
S_.do_daily = function (ev) {
  var ch = this.policy.daily_choice(this, ev), av = this.avail_opts(ev);
  var o = av.filter(function (x) { return x.id === ch; })[0] || av[0];
  ev.picked = o.id;
  var tal = [], tf = this.tf;
  if (o.need) tal.push("unlock");
  if (o.tal && o.tal[this.talent] && Object.keys(o.tal[this.talent]).length) tal.push("fx");
  if (o.no && tf.no) tal.push("no");
  if (o.help && tf.help) tal.push("help");
  this.apply_fx(this.merged_fx(o));
  var risk = null;
  if (o.risk) {
    var good = this.rng.random() < this.risk_p(o);
    this.apply_fx(good ? o.risk.good : o.risk.bad); risk = good;
  }
  ev.tal_hit = tal.length > 0;
  return { opt: o.id, tal: tal, risk: risk };
};

S_.resolve_disturb = function (ev) {
  var P = this.P;
  var ch = this.policy.disturb_choice ? this.policy.disturb_choice(this, ev) : "pass";
  var t = ev.dtype, who = ev.who;
  if (ch === "take") {
    this.log.dd_take += 1;
    if (t === "需求突变") {
      this.progress = Math.max(0.0, this.progress - P.dd_rework);
      if (this.progress < 49) this.g1 = false;
      if (this.progress < 99) this.g2 = false;
      this.Pr = Math.min(100, this.Pr + 3); this.C = Math.min(100, this.C + 2);
    } else {
      this.r[who] = Math.min(10, this.r[who] + P.dd_take_r);
      this.Pr = Math.min(100, this.Pr + 2); this.C = Math.min(100, this.C + 1);
      this.ap_left = Math.max(0, this.ap_left - 1);
      this.E -= P.dd_take_E;
    }
  } else {
    this.log.dd_pass += 1;
    this.topic(who, "friction", t);
    if (this.g("dd_pass_rel", 0)) this.r[who] -= P.dd_pass_rel;
    if (t === "跨组救火") this.r[who] -= 1;
    else if (t === "需求突变") { this.S += P.dd_pass_S; this.r.lin -= 1; }
    else if (t === "关键同事请假") { this.S += P.dd_pass_S; this.dd_cap_mult = 0.7; }
    else { this.S += P.dd_pass_S + 1; this.progress = Math.max(0.0, this.progress - 5); }
  }
  return ch;
};

S_.do_interact = function (n, m, xs) {
  var P = this.P, tp = this.v16() ? (this.topics[n] || null) : null;
  var g = (this.v16() && !tp ? P.inter_gain_nt : P.inter_gain) * m;   // v1.6：没有由头的闲聊，关系涨得慢
  if (this.focus === "评审周") g *= P.review_mult;
  g = g >= 1 ? pyRound(g) : 1;
  if (this.talent === "玻璃心" && this.r[n] >= P.gate_need) g += 1;
  if (this.tf.inter) g = Math.max(1, g + (this.tf.inter[n] || 0));
  this.r[n] = Math.min(10, this.r[n] + g);
  this.last_inter[n] = this.w;
  this.C = Math.min(100, this.C + (this.v16() && !tp ? P.inter_C_nt : P.inter_C) * m);
  this.E -= P.inter_E; this.S += P.inter_S + xs;
  if (this.v16()) {
    if (tp && tp.k === "friction") this.r[n] = Math.min(10, this.r[n] + P.friction_bonus);   // 把误会说开
    if (tp && tp.k === "encourage" && this.S > 0) this.S = Math.max(0, this.S - 2);
    this.note("chat", { who: n, k: tp ? tp.k : null, x: tp ? tp.x : null });
    delete this.topics[n];
  }
  this.colleague_story(n);
  if (n === "chen" && this.chen_block) {
    this.chen_attempts += 1;
    var p = 0.5 + 0.1 * (this.chen_attempts - 1) + 0.004 * (this.C - 20);
    if (this.rng.random() < Math.min(0.95, p)) {
      this.chen_block = false; this.chen_fixed = true; this.chen_tag = "fixed"; this.note("chen_fixed");
    } else this.note("chen_try");
  }
  if (this.obs_active) {
    if (n === "lin" && !this.obs_lowered) { this.obs_lowered = true; this.obs_goals_needed = 2; this.note("obs_lowered"); }
    if (n === "zhou" && this.r.zhou >= P.gate_need && !this.obs_mentor_used) { this.obs_mentor_used = true; this.S -= 5; this.note("obs_mentor"); }
  }
  this.regate();
};

// ---------- 周循环 ----------
// 自动跑（对拍、自动测试用）：与 sim.py run() 相同
S_.run = function () {
  for (var w = 1; w <= this.weeks; w++) {
    this.w = w;
    this.start_week();
    this.play_week();
    this.end_week();
    if (this.check_end()) break;
    this.joy_week(); this.weekend_scene();
  }
  if (this.ended === null) this.ended = "window_end";
  return this;
};
// v1.8：下周是不是评估周（给界面提前一周提醒用；不消耗随机数）。返回 { e, to } 或 null；观察期返回 { obs: true }
S_.eval_next = function () {
  var w = this.w + 1, P = this.P;
  if (this.ended || (this.level < 2 && w > this.g("a3_cutoff", 16))) return null;   // 已经结束 / 下周已过截止，不再提醒
  if (this.obs_active) return this.obs_end === w ? { obs: true } : null;
  if (w < this.eval_block_until) return null;
  if (this.level === 0) { var e = P.eval1; return (w >= e.start && (w - e.start) % e.every === 0) ? { e: e, to: 1 } : null; }
  if (this.level === 1) { var e2 = P.eval2; return (w >= this.level_week[1] + e2.min_stage_weeks && (w - this.level_week[1]) % e2.every === 0) ? { e: e2, to: 2 } : null; }
  return null;
};
S_.check_end = function () {
  var w = this.w;
  if (this.level === 2 && w >= this.level_week[2] + 4) { this.ended = "trial_done"; return true; }
  if (w >= this.g("a3_cutoff", 16) && this.level < 2) { this.ended = "not_promoted_16"; return true; }
  if (w >= this.weeks) { this.ended = "window_end"; return true; }
  return false;
};
// 交互用：next_week() = 设置 w 并 start_week；随后玩家逐点 spend()；最后 finish_week()
S_.next_week = function () { this.w += 1; this.notes = []; this.start_week(); this.begin_play(); };
S_.begin_play = function () { this._prog0 = this.progress; this._comp0 = this.completed; this.ap_left = this.ap_this_week; };
S_.spend = function (a) { this.ap_left -= 1; this.act(a); };
S_.finish_play = function () { this.log.weekly_actions.push(Object.assign({}, this.week_ap)); };
S_.play_week = function () {
  this.begin_play();
  while (this.ap_left > 0) { this.ap_left -= 1; this.act(this.pick_action(this.policy)); }
  this.finish_play();
};
// ---------- v1.7：推进迭代被卡住（卡在放行门槛，或本周进度已到顶）时，界面上按钮灰掉、点了不花行动点。
// 自动策略同样不再选它（和真人一致），改去找放行人聊 / 处理事件 / 休息。
S_.v17 = function () { return this.P.v17 === true; };
S_.proj_mult = function () {
  var P = this.P, tf = this.tf, mult = this.focus === "冲刺周" ? P.sprint_mult : 1.0;
  if (this.focus === "冲刺周" && tf.sprint !== undefined) mult = tf.sprint;
  return mult;
};
S_.project_block = function () {
  var rv = this.blocked_reviewer();
  if (rv) return { k: "gate", who: rv };
  var P = this.P, cap = (P.cap_base + P.cap_c * this.C) * this.proj_mult() * this.dd_cap_mult;
  if (cap - this.gain_this_week <= 1e-9) return { k: "cap" };
  return null;
};
S_.pick_action = function (policy) {
  var a = policy.choose(this);
  if (a === "project" && this.v17()) {
    var b = this.project_block();
    if (b) {
      if (b.k === "gate" && this.cnt("interact") < 2) return "interact:" + b.who;
      if (this.queue.length && this.cnt("event") < 2) return "event";
      return "rest";
    }
  }
  if (a === "project" && this.v18()) {   // v1.8：策略再挑做法（稳妥 / 冒进 / 找人帮忙）
    var md = policy.proj_mode ? policy.proj_mode(this) : "safe";
    if (md === "help" && !this.helper()) md = "safe";
    return "project:" + md;
  }
  return a;
};
S_.finish_week = function () {
  this.finish_play(); this.end_week();
  var ended = this.check_end();
  if (!ended) { this.joy_week(); this.weekend_pending = Object.keys(this.P.weekend_opts || {}).length > 0; }
  return ended;
};

S_.start_week = function () {
  var P = this.P, w = this.w, self = this;
  this.week_ap = {}; this.gain_this_week = 0.0; this._comp_start = this.completed; this.dd_cap_mult = 1.0;
  this.money_log = [];
  var pre = this.queue.slice();
  if (w > 1) {
    this.E = Math.min(100, this.E + P.e_regen + (this.housing ? this.g("housing_regen", 0) : 0) + this.sfx("e_regen") + (this.in_grace() ? P.grace_e : 0));
    this.S = Math.max(0, this.S - P.s_regen - (this.housing ? this.g("housing_S", 0) : 0) - this.sfx("s_regen"));
  }
  if (this.overtime_pending) { this.E -= P.overtime_E; this.S += P.overtime_S; this.overtime_pending = false; this.note("ot_after"); }
  if (this.sick) this.S += P.sick_S_up;
  this.broke = false;
  if (this.g("broke_M", null) !== null && this.M < P.broke_M) { this.S += P.broke_S; this.log.broke_weeks += 1; this.broke = true; }
  if (this.obs_active) this.S += P.obs_S;
  this.E = clamp(this.E, 0, 100); this.S = clamp(this.S, 0, 100);
  this.focus = this.rng.choices(FOCUS, P.focus_w)[0];
  if (this.focus === "冲刺周") this.S += P.sprint_S;
  var nev = (this.v16() && P.new_events_lv) ? P.new_events_lv[this.level] : P.new_events;
  var n = this.rng.randint(nev[0], nev[1]) + (this.focus === "救火周" ? P.firefight_extra : 0);
  for (var i = 0; i < n; i++) { var opp = this.rng.random() < P.opp_prob; this.mk_generic(opp); }
  if (this.g("dd_on", false) && w >= this.g("dd_from", 4) && this.dd_streak >= P.dd_streak && !this.obs_active &&
      !(this.obs_enabled && this.obs_start <= w && w <= this.obs_start + this.obs_len - 1) &&
      (this.completed * 100 + this.progress) >= this.g("dd_pace", 0) * (w - 1)) {
    var p = Math.min(P.dd_cap, P.dd_p0 + P.dd_step * (this.dd_streak - P.dd_streak)), k = 0;
    while (k < this.g("dd_max_per_week", 2) && this.rng.random() < p) {
      k += 1; p *= 0.5;
      var t = this.rng.choice(["跨组救火", "需求突变", "关键同事请假", "线上故障"]);
      // sim.py 用字典字面量取 who：两个 rng.choice 都会被求值，顺序固定
      var leave = this.rng.choice(["zhou", "chen"]), outage = this.rng.choice(["zhou", "lin"]);
      var who = { "跨组救火": "lin", "关键同事请假": leave, "需求突变": "lin", "线上故障": outage }[t];
      this.newEv({ kind: "disturb", worsened: false, opp: false, born: w, dtype: t, who: who });
      this.log.dd_events += 1;
    }
  }
  if (this.g("exp_p", 0) && w >= 2 && this.rng.random() < P.exp_p) {
    var it = this.rng.choice(P.exp_pool);
    if (it[0] === P.rent_name) {
      if (this.rent_hiked || (this.g("v14", false) && this.housing)) this.log.dedup += 1;      // v1.3：一局只涨一次房租；v1.4：搬了家就是新房东，不再涨旧房东的
      else { this.rent_hiked = true; this.newEv({ kind: "expense", sub: "rent", worsened: false, opp: false, born: w, name: it[0], cost: 0 }); this.log.exp_events += 1; }
    } else {
      this.newEv({ kind: "expense", worsened: false, opp: false, born: w, name: it[0], cost: it[1] });
      this.log.exp_events += 1;
    }
  }
  if (w === 3) this.newEv({ kind: "chain", worsened: false, opp: false, born: w });
  this.dedupe_week(pre); this.ev_floor(pre);
  if (w === 1) this.topic("zhou", "newbie");
  if (w === 2) this.topic("lin", "newbie");
  if (w === 6 && this.chen_tag) this.note("chen_w6", { tag: this.chen_tag });
  if (w === 9) this.note("chen_promoted");
  if (w === 11) {
    if (this.chen_tag === "help") { this.add_progress(15.0); this.regate(); this.note("chen_bonus"); }
    else if (this.chen_tag === "steal") { this.chen_block = true; this.note("chen_block"); }
  }
  if (!this.sick && this.S >= P.sick_S) {
    var pr = this.E < 30 ? P.sick_hi : P.sick_lo;
    if (this.rng.random() < pr) { this.sick = true; this.sick_rest = 0; this.note("sick"); }
  }
  if (this.sick) this.log.sick_weeks += 1;
  if (this.obs_enabled && w === this.obs_start && this.obs_result === null) {
    this.obs_active = true; this.obs_goals_needed = 3; this.obs_prog_gain = 0.0; this.obs_completed = false;
    this.obs_state_streak = 0; this.obs_end = w + this.obs_len - 1; this._obs_prog_last = this.progress;
    this.note("obs_start");
  }
  if (this.v16()) {
    var rv0 = this.blocked_reviewer(); if (rv0) this.topic(rv0, "review");
    if (this.chen_block) this.topic("chen", "review");
    if (this.obs_active) this.topic("lin", "obs");
  }
  this.ap_this_week = this.ap_total() - this.crisis_forced;
  this.crisis_last = this.crisis_forced; this.crisis_forced = 0;
  this.ap_this_week = Math.max(1, this.ap_this_week);
  this.ot_used = false;
  if (this.overtime_on && this.policy.wants_overtime && this.policy.wants_overtime(this)) this.take_overtime();
};
S_.take_overtime = function () { // 与 sim.py start_week 末尾的加班分支相同
  this.ap_this_week += 1; this.ot_used = true; this.overtime_pending = true; this.log.ot_weeks += 1;
  this.ap_left += 1; // 交互模式下已 begin_play；自动模式下 begin_play 会重设 ap_left
};

S_.msc = function (n) { return n * (this.P.money_scale || 1); };
S_.money_d = function (k, d) {
  if (!d) return;
  this.money_log = this.money_log || [];
  this.money_log.push({ k: k, d: d });
};
S_._linger_weeks = function (ev) {
  var P = this.P, linger = this.g("linger_weeks", 1);
  if (ev.kind === "generic" && ev.opp && P.opp_linger !== undefined && P.opp_linger !== null) linger = P.opp_linger;
  return linger;
};
S_._apply_leave = function (ev, penalty) {
  var P = this.P, self = this;
  if (ev.kind === "chain" || ev.kind === "review") return;
  if (this.is_deadline(ev)) {
    var who = ev.who || "lin";
    if (penalty) {
      this.log.left_dl += 1;
      var pen = this.g("dl_leave_rel", 2);
      if (this.in_grace()) pen = Math.min(pen, P.grace_leave_rel);
      if (this.no_rel_loss()) pen = 0;
      if (pen) this.r[who] = Math.max(-10, this.r[who] - pen);
      this.topic(who, "friction", ev.did);
    }
    this.note("left_dl", { ev: ev, who: who, crisis: !penalty });
  } else {
    var n2 = null;
    if (ev.kind === "generic" && ev.did && P.soft_leave_rel && (ev.opp || !P.soft_leave_opp_only)) {
      n2 = (P.requester || {})[ev.did] || "lin";
      if (penalty) { this.r[n2] = Math.max(-10, this.r[n2] - (this.no_rel_loss() ? 0 : this.in_grace() ? Math.min(P.soft_leave_rel, P.grace_leave_rel) : P.soft_leave_rel)); this.topic(n2, "friction", ev.did); }
    }
    if (penalty) this.log.left_soft += 1;
    if (penalty && ev.team) this.S += this.g("team_leave_S", 0);   // v1.3：组里的状况没人管，最后落到你头上
    this.note("left_soft", { ev: ev, who: n2, crisis: !penalty, team: !!ev.team });
  }
};

S_.end_week = function () {
  var P = this.P, w = this.w, self = this;
  this.queue.slice().forEach(function (ev) {
    if (ev.kind === "chain" && w >= ev.born + 2) { self.queue.splice(self.queue.indexOf(ev), 1); self.note("chain_expired"); return; }
    if (ev.kind === "chain" || ev.kind === "review") return;
    if (ev.kind === "disturb") {
      if (!ev.worsened) { ev.worsened = true; self.log.dd_ignored += 1; self.S += P.dd_ignore_S; self.r[ev.who] -= 1; self.note("worsen", { ev: ev, t: "dd" }); }
      return;
    }
    if (ev.kind === "expense" && !ev.worsened) {   // v1.3：开销拖不掉，当周没处理就按默认结算
      self.queue.splice(self.queue.indexOf(ev), 1);
      self.log.exp_defaulted = (self.log.exp_defaulted || 0) + 1;
      if (ev.sub === "rent") { self.apply_rent("accept"); self.note("rent_default", { ev: ev, amount: self.rent_up }); }
      else { self.S += P.exp_skip_S; self.E -= P.exp_skip_E; self.log.exp_skipped += 1; self.note("exp_default", { ev: ev }); }
      return;
    }
    if (!ev.worsened) {
      if (self.tf.lucky_save && self.rng.random() < self.tf.lucky_save) { self.note("luck_save", { ev: ev }); return; }
      ev.worsened = true; self.S += (self.tf.worsenS || 0); self.log.events_worsened += 1;
      var t = self.rng.choice(["S", "rel", "prog"]), who = null, gm = self.in_grace() ? P.grace_mult : 1;
      if (t === "S") self.S += P.worsen_S * gm;
      else if (t === "rel") { who = self.rng.choice(NPCS); if (!self.in_grace()) self.r[who] -= P.worsen_rel; self.topic(who, "friction", ev.did); }
      else {
        self.progress = Math.max(0.0, self.progress - P.worsen_prog * gm);
        if (self.progress < 49) self.g1 = false;
        if (self.progress < 99) self.g2 = false;
      }
      self.note("worsen", { ev: ev, t: t, who: who });
    }
  });
  if (this.worsened_count() >= P.crisis_threshold) {
    var cleared = this.queue.filter(function (e) { return e.worsened; });
    this.queue = this.queue.filter(function (e) { return !e.worsened; });
    cleared.forEach(function (ev) {
      if (ev.kind === "chain" || ev.kind === "review") return;
      var due = w >= ev.born + self._linger_weeks(ev);
      self._apply_leave(ev, due);
    });
    this.crisis_forced = 1; this.S += P.crisis_S; this.log.crisis += 1; this.note("crisis");
  }
  // v1.1：拖到下周还没处理的事，在下一个周末离开待办（机会只在出现当周有效）；不再无限堆积
  this.queue.slice().forEach(function (ev) {
    if (ev.kind === "chain" || ev.kind === "review") return;
    if (w >= ev.born + self._linger_weeks(ev)) {
      self.queue.splice(self.queue.indexOf(ev), 1);
      self._apply_leave(ev, true);
    }
  });
  NPCS.forEach(function (n) {
    var dw = P.decay_weeks + (self.tf.decay || 0);
    // v1.6：不再因为「几周没聊」而掉关系；聊不聊看有没有事，话题过了几周就自然翻篇
    if (!self.v16() && w - self.last_inter[n] >= dw && w >= dw) { self.r[n] -= 1; self.last_inter[n] = w; self.note("decay", { who: n }); }
    self.r[n] = clamp(self.r[n], -10, 10);
    var tpc = self.topics[n]; if (tpc && w - tpc.w >= P.topic_weeks) delete self.topics[n];
  });
  if (this.level === 2) {
    var fac = this.morale >= 60 ? 1.0 : (this.morale >= 30 ? 0.5 : 0.0);
    this.add_progress((P.sub_out + (this.team_out || 0)) * fac);
    this.morale = Math.max(0, this.morale - (this.v16() ? this.g("morale_decay_v16", P.morale_decay) : P.morale_decay));
    if (this.morale < 30) {
      var sub = this.team.length ? this.team[this._team_n++ % this.team.length].id : null;   // 轮流落到某个具名下属身上（不用随机数）
      this.newEv({ kind: "generic", worsened: true, opp: false, born: w, team: true, sub: sub }); this.note("team_trouble", { sub: sub });
    }
  }
  var ex = (this.v16() && P.expense_lv) ? P.expense_lv[this.level] : P.expense;
  this.M -= ex; this.money_d("living", -ex);
  if (this.rent_up) { this.M -= this.rent_up; this.money_d("rent", -this.rent_up); }
  if (w % P.pay_every === 0) {
    var payAmt = P.pay[this.level];
    this.M += payAmt; this.money_d("pay", payAmt); this.note("payday", { amount: payAmt });
  }
  if (this.M < 0) { this.money_d("shortfall", -this.M); this.M = 0; }
  if (this.M < (P.tight_M != null ? P.tight_M : this.msc(30))) this.log.tight_weeks += 1;
  if (this.M <= 0) this.log.zero_weeks += 1;
  this.E = clamp(this.E, 0, 100); this.S = clamp(this.S, 0, 100);
  var good = (this.E >= this.g("dd_E", 50) && this.S < this.g("dd_S", 45) && !this.sick &&
    (this.gain_this_week >= this.g("dd_gain", 0.01) || this.completed > this._comp_start) &&
    (!this.g("dd_clean", false) || this.worsened_count() === 0));
  this.dd_streak = good ? this.dd_streak + 1 : 0;
  this.regate();
  this.check_encourage();
  if (this.obs_active) {
    var gained = this.progress - this._obs_prog_last;
    this._obs_prog_last = this.progress;
    if (gained > 0) this.obs_prog_gain += gained;
    if (this.S < P.obs_state_S && this.E >= P.obs_state_E) this.obs_state_streak += 1; else this.obs_state_streak = 0;
    var gd = this.obs_completed || this.obs_prog_gain >= P.obs_prog;
    var gr = this.r.lin >= P.gate_need, gs = this.obs_state_streak >= 2;
    var met = (gd ? 1 : 0) + (gr ? 1 : 0) + (gs ? 1 : 0);
    this.obs_met_last = [gd, gr, gs];
    if (met >= this.obs_goals_needed) { this.obs_active = false; this.obs_result = "success"; this.note("obs_success"); }
    else if (w >= this.obs_end) {
      this.obs_active = false; this.obs_result = "fail";
      var t0 = this.M, tCost = P.transfer_cost;
      this.money_d("transfer", -tCost);
      if (t0 < tCost) { this.money_d("shortfall", tCost - t0); this.M = 0; }
      else this.M = t0 - tCost;
      this.progress = 0.0; this.g1 = false; this.g2 = false;
      var keep = this.v16() ? P.transfer_keep : 0.5;   // v1.6：调组后关系不再砍半，保留四分之三
      NPCS.forEach(function (n) { self.r[n] = Math.trunc(self.r[n] * keep); });
      this.eval_block_until = w + (this.v16() ? P.transfer_block : 2); this.note("obs_fail");
      if (this.v16()) { this.transferred = true; this.topics = {}; this.topic("lin", "transfer"); this.topic("zhou", "transfer"); }
    }
  }
  if (!this.obs_active && w >= this.eval_block_until) {
    var e;
    if (this.level === 0) {
      e = P.eval1;
      if (w >= e.start && (w - e.start) % e.every === 0) {
        if (this.completed >= e.proj && this.recog_count() >= this.recog_need(e) && this.Pr >= e.P && this.C >= e.C && this.S < e.S) {
          this.level = 1; this.level_week[1] = w; this.promote_reward(1); this.note("promote", { to: 1 }); this.topic("lin", "promo"); this.topic("zhou", "promo");
        } else this.note("eval_miss", { to: 1 });
      }
    } else if (this.level === 1) {
      e = P.eval2;
      if (w >= this.level_week[1] + e.min_stage_weeks && (w - this.level_week[1]) % e.every === 0) {
        if (this.completed >= e.proj && this.recog_count() >= e.recog && this.Pr >= e.P && this.C >= e.C && this.S < e.S) {
          this.level = 2; this.level_week[2] = w; this.morale = P.morale_start; this.promote_reward(2); this.note("promote", { to: 2 }); this.topic("lin", "promo");
        } else this.note("eval_miss", { to: 2 });
      }
    }
  }
  this.check_dp();   // v1.4：升职加薪也算进去，所以放在周结算最后
  // v1.5：刚升小主管、还没挑人时，自动策略在这里面试挑人；真人在界面的面试场景里挑（human 策略没有 hire_choice）
  if (this.level === 2 && !this.hired && this.policy && this.policy.hire_choice) this.hire(this.policy.hire_choice(this, this.candidates()));
};
// ---------- v1.5：下属面试 ----------
// 候选人只由种子决定（独立的随机数流，不动主随机数），所以读档、对拍都一样。
S_.candidates = function () {
  var pool = (this.P.cand_pool || []).slice(), r = new Mulberry(((this.seed || 1) * 2654435761 + 97) >>> 0), out = [];
  var n = Math.min(this.g("cand_n", 5), pool.length);
  for (var i = 0; i < n; i++) out.push(pool.splice(Math.floor(r.random() * pool.length), 1)[0]);
  return out;
};
S_.hire = function (ids) {
  var c = this.candidates(), self = this, P = this.P;
  ids = (ids || []).slice(0, this.g("hire_max", 3));
  this.team = c.filter(function (x) { return ids.indexOf(x.id) >= 0; }).map(function (x) { return { id: x.id, role: x.role, pers: x.pers, mo: x.mo, out: x.out }; });
  if (this.team.length < this.g("hire_min", 2)) this.team = c.slice(0, this.g("hire_min", 2)).map(function (x) { return { id: x.id, role: x.role, pers: x.pers, mo: x.mo, out: x.out }; });
  var mo = 0, out = 0; this.team.forEach(function (x) { mo += x.mo; out += x.out; });
  if (this.team.length > 2) mo -= this.g("hire3_mo", 4);   // 三个人更难带齐：士气起点低一点，但帮你推进得多
  this.team_out = out * this.g("team_out_k", 1);
  if (this.morale !== null) this.morale = clamp(this.morale + mo, 0, 100);
  this.hired = true;
  this.note("hired", { ids: this.team.map(function (x) { return x.id; }) });
  return this.team;
};

// 与 Python 对拍用的快照
// ================= v1.1：冷却去重、小确幸、同事小故事、周末 =================
S_.ekey = function (e) {
  if (e.kind === "generic" && e.did) return "g:" + e.did;
  if (e.kind === "expense") return "x:" + e.name;
  if (e.kind === "disturb") return "d:" + e.dtype;
  return null;
};
S_.dedupe_week = function (pre) {
  var P = this.P, self = this, carried = {};
  this.queue.forEach(function (e) { if (pre.indexOf(e) >= 0 && self.ekey(e)) carried[self.ekey(e)] = true; });
  var seen = {};
  this.queue.filter(function (e) { return pre.indexOf(e) < 0; }).forEach(function (e) {
    var k = self.ekey(e);
    if (k === null) return;
    var drop = false;
    if (seen[k]) drop = true;
    if (e.kind === "generic" && carried[k]) drop = true;
    if (e.kind === "expense") {
      var last = self.cd[k];
      if (last !== undefined && self.w - last < self.g("exp_cd", 5)) drop = true;
    }
    if (drop) { self.queue.splice(self.queue.indexOf(e), 1); self.log.dedup += 1; return; }
    seen[k] = true;
    if (e.kind === "expense") self.cd[k] = self.w;
  });
};
// v1.2：第 ev_floor_from 周起，本周新来的日常/机会事件不足 ev_floor_n 件时补足（与 sim.py ev_floor 相同）
S_.ev_floor = function (pre) {
  var P = this.P, self = this;
  if (!this.g("ev_floor_from", 0) || this.w < P.ev_floor_from) return;
  var newG = this.queue.filter(function (e) { return pre.indexOf(e) < 0 && e.kind === "generic"; }).length;
  var tries = 0, need = this.g("ev_floor_n", 2);
  while (newG < need && tries < 4) {
    tries += 1;
    var ev = this.mk_generic(this.rng.random() < P.opp_prob);   // mk_generic 已放进待办
    var k = this.ekey(ev);
    var dup = this.queue.some(function (x) { return x !== ev && self.ekey(x) === k; });
    if (dup) { this.queue.splice(this.queue.indexOf(ev), 1); this.log.dedup += 1; continue; }
    newG += 1; this.log.floor_added = (this.log.floor_added || 0) + 1;
  }
};
// v1.2（0.6.2 升职奖励）：升职当周就按新工资发一次；隐藏的「松口气」
// v1.3：房东涨租。accept = 按原价涨；haggle = 磨一磨，涨得少，但费精力、心里烦。之后每周并入生活开销
S_.apply_rent = function (ch) {
  var P = this.P;
  if (ch === "haggle") { this.rent_up = P.rent_up_haggle; this.E -= this.g("rent_haggle_E", 0); this.S += this.g("rent_haggle_S", 0); }
  else this.rent_up = P.rent_up_accept;
  this.log.rent_up = this.rent_up; this.log.rent_week = this.w;
  this.note("rent_set", { amount: this.rent_up, ch: ch });
};
S_.promote_reward = function (lvl) {
  var P = this.P;
  if (this.g("promo_pay_now", false)) {
    var amt = P.pay[lvl];
    this.M += amt; this.money_d("promo_pay", amt); this.note("promo_pay", { amount: amt, to: lvl });
  }
  this.E = clamp(this.E + this.g("promo_E", 0), 0, 100);
  this.S = clamp(this.S - this.g("promo_S", 0), 0, 100);
};
S_.joy_week = function () {
  var P = this.P, self = this, pool = P.joy_pool || [];
  if (!pool.length || this.w - this.joy_last < this.g("joy_gap", 1)) return null;
  if (this.rng.random() >= this.g("joy_p", 0.7)) return null;
  var last_cat = null;
  if (this.joy_used.length) {
    var lid = this.joy_used[this.joy_used.length - 1];
    for (var i = 0; i < pool.length; i++) if (pool[i].id === lid) { last_cat = pool[i].cat; break; }
  }
  var cands = pool.filter(function (j) {
    if (self.joy_used.indexOf(j.id) >= 0) return false;
    if (j.cat === last_cat) return false;
    var c = j.cond;
    if (c === "newbie" && self.handled_dids.indexOf("newbie") < 0) return false;
    if (c === "launch" && !(self.completed > self._comp_start || self.gain_this_week >= 15)) return false;
    if (c === "chen_ok" && self.r.chen < 0) return false;
    if (c === "w6" && self.w < 6) return false;
    if (c === "w4" && self.w < 4) return false;
    return true;
  });
  if (!cands.length) return null;
  var j = this.rng.choice(cands);
  this.joy_used.push(j.id); this.joy_last = this.w;
  this.log.joy += 1;
  this.apply_fx(Object.assign({}, j.fx || {}));
  this.E = clamp(this.E, 0, 100); this.S = clamp(this.S, 0, 100);
  this.joy_last_id = j.id;
  this.note("joy", { id: j.id });
  return j.id;
};
S_.colleague_story = function (n) {
  var P = this.P, self = this, pool = P.story_pool || [];
  var cands = pool.filter(function (st) {
    if (self.story_used.indexOf(st.id) >= 0 || st.who !== n) return false;
    if (st.chen && (self.chen_tag || "none") !== st.chen) return false;
    if (st.chen_any && self.chen_tag) return false;
    return true;
  });
  if (!cands.length || this.rng.random() >= this.g("story_p", 0.5)) return null;
  var st = cands[0];
  this.story_used.push(st.id); this.log.story += 1;
  this.apply_fx(Object.assign({}, st.fx || {}));
  this.E = clamp(this.E, 0, 100); this.S = clamp(this.S, 0, 100);
  this.note("story", { id: st.id, who: n });
  return st.id;
};
// ---------- v1.4：周末花钱档位、持久物品、首付 ----------
// 周末选项可带 Ml（按职级的花费数组）和 min_level；返回当前职级下的真实选项（M 为负=花钱）。
S_.weekend_opt = function (k) {
  var o = (this.P.weekend_opts || {})[k];
  if (!o) return null;
  if (o.min_level && this.level < o.min_level) return null;
  if (!o.Ml) return o;
  var c = Object.assign({}, o); c.M = -o.Ml[Math.min(this.level, o.Ml.length - 1)]; delete c.Ml; delete c.min_level; return c;
};
S_.weekend_keys = function () { var self = this; return Object.keys(this.P.weekend_opts || {}).filter(function (k) { return !!self.weekend_opt(k); }); };
S_.sfx = function (k) {   // 已买物品对某项数值的累计影响（没买 = 0）
  var t = 0, it = this.P.shop_items || {};
  for (var id in this.owned) t += ((it[id] || {}).fx || {})[k] || 0;
  return t;
};
S_.shop_avail = function () {
  var self = this, it = this.P.shop_items || {};
  return Object.keys(it).filter(function (id) { return !self.owned[id] && (self.level >= (it[id].min_level || 0)); });
};
S_.buy = function (id) {
  var it = (this.P.shop_items || {})[id];
  if (!it || this.owned[id] || this.level < (it.min_level || 0) || this.M < it.cost) return false;
  this.M -= it.cost; this.money_d("shop", -it.cost);
  this.owned[id] = this.w; this.log.bought = (this.log.bought || 0) + 1; this.log.shop_spent = (this.log.shop_spent || 0) + it.cost;
  this.note("bought", { id: id, cost: it.cost });
  return true;
};
S_.leave_old_landlord = function () {   // 搬家：旧房东的涨幅不再扣，没处理的涨租事件也作废；新房子的房租已含在生活开销里
  var had = this.rent_up > 0;
  this.queue = this.queue.filter(function (e) { return !(e.kind === "expense" && e.sub === "rent"); });
  this.rent_up = 0;
  if (had) { this.log.rent_reset = this.w; this.note("rent_reset"); }
};
S_.check_dp = function () {
  var g = this.g("dp_goal", 0);
  if (g && this.dp_week === null && this.M >= g) { this.dp_week = this.w; this.log.dp_week = this.w; this.note("dp_reached", { goal: g }); }
};
S_.weekend_scene = function (choice) {
  // choice：界面玩家的选择；不传则由策略决定。机器人在选周末活动前先决定要不要买东西（真人在手机商城里买，不占行动点）。
  var P = this.P, opts = P.weekend_opts || {};
  if (!Object.keys(opts).length) return null;
  if (!choice && this.policy && this.policy.shop_choice && this.g("v14", false)) {
    for (var guard = 0; guard < 8; guard++) { var sid = this.policy.shop_choice(this); if (!sid || !this.buy(sid)) break; }
  }
  var ch = choice || (this.policy && this.policy.weekend_choice ? this.policy.weekend_choice(this) : "rest");
  var o = this.weekend_opt(ch);
  if (!o) { ch = "rest"; o = this.weekend_opt(ch); }
  if ((o.M || 0) < 0 && this.M < -o.M) { ch = "rest"; o = this.weekend_opt(ch); }
  this.apply_fx(Object.assign({}, o));
  this.E = clamp(this.E, 0, 100); this.S = clamp(this.S, 0, 100);
  this.weekend = ch;
  this.log.weekend[ch] = (this.log.weekend[ch] || 0) + 1;
  if ((o.M || 0) < 0) this.log.wk_spend = (this.log.wk_spend || 0) + 1;
  this.weekend_pending = false;
  this.note("weekend", { choice: ch });
  return ch;
};

// ---------- 0.9：中途存档（整局状态含随机数进度，读档不会重抽事件） ----------
var NO_DUMP = { P: 1, policy: 1, rng: 1, dmap: 1 };
S_.dump = function () {
  var o = {};
  for (var k in this) if (Object.prototype.hasOwnProperty.call(this, k) && !NO_DUMP[k]) o[k] = this[k];
  o._rngA = this.rng.a;
  return JSON.parse(JSON.stringify(o));
};
Sim.restore = function (P, policy, d) {
  var s = Object.create(Sim.prototype);
  Object.assign(s, JSON.parse(JSON.stringify(d)));
  s.P = P; s.policy = policy; s.rng = new Mulberry(0); s.rng.a = d._rngA; delete s._rngA;
  s.dmap = {}; ["routine", "opp"].forEach(function (k) { P.ev_pool[k].forEach(function (e) { s.dmap[e.id] = e; }); });
  (P.ev_tier || []).forEach(function (e) { s.dmap[e.id] = e; });
  var byId = {}; s.queue.forEach(function (e) { byId[e.id] = e; });
  s.notes.forEach(function (n) { if (n.ev && byId[n.ev.id]) n.ev = byId[n.ev.id]; });   // 叙事节点里引用的事件 → 指回同一个对象
  return s;
};

S_.snap = function () {
  return { w: this.w, E: this.E, S: this.S, Pr: this.Pr, C: this.C, M: this.M, r: Object.assign({}, this.r),
    progress: this.progress, level: this.level, completed: this.completed, q: this.queue.length, focus: this.focus,
    sick: this.sick, obs: this.obs_result, obs_active: this.obs_active, dd_streak: this.dd_streak, housing: this.housing,
    morale: this.morale, chen_tag: this.chen_tag, chen_block: this.chen_block, talent: this.talent };
};

export { Sim, Mulberry, NPCS, FOCUS, TALENTS, pyRound };
