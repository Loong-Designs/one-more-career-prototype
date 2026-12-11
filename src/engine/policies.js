/* 模拟玩家（策略机器人）：只用于自动试玩（?autoplay=1）和批量模拟（tools/sim.mjs）。真人游戏不加载其决策。 */
var NPCS = ["zhou", "lin", "chen"];
function sum(o) { var t = 0; for (var k in o) t += o[k]; return t; }
function msc(s, n) { return n * (s.P.money_scale || 1); }
// 模拟玩家评估一个选项（与 policies.py opt_value 同序同式，保证平手时选择一致）
function optValue(s, o, mode) {
  var fx = s.merged_fx(o), parts = [[1.0, fx]];
  if (o.risk) { var p = s.risk_p(o); parts = [[1.0, fx], [p, o.risk.good], [1 - p, o.risk.bad]]; }
  var wE = s.E < 50 ? 2.0 : 1.0, wS = s.S >= 45 ? 2.2 : 1.2, P = s.P, tot = 0.0;
  parts.forEach(function (pf) {
    var pw = pf[0], f = pf[1];
    var g = 4 * (f.Pr || 0) + 3 * (f.C || 0) + 0.8 * (f.prog || 0) + (s.M < msc(s, 80) ? 1.0 : 0.3) * (f.M || 0) + (s.morale !== null ? 0.6 : 0) * (f.mo || 0);
    NPCS.forEach(function (n) { g += (s.r[n] < P.gate_need ? 4 : 1.5) * (f[n] || 0); });
    var c = wE * (f.E || 0) - wS * (f.S || 0) - 12 * (f.ap || 0);
    tot += pw * (mode === "growth" ? g : mode === "cost" ? c : g + c);
  });
  return tot;
}
function bestOpt(s, ev, mode) {
  var av = s.avail_opts(ev), best = av[0], bv = optValue(s, av[0], mode);
  for (var i = 1; i < av.length; i++) { var v = optValue(s, av[i], mode); if (v > bv) { bv = v; best = av[i]; } }
  return best.id;
}
function Base() {}
Base.prototype.dmode = "state";
Base.prototype.daily_choice = function (s, ev) { return bestOpt(s, ev, this.dmode); };
Base.prototype.chen_choice = function () { return "help"; };
Base.prototype.wants_overtime = function () { return false; };
Base.prototype.expense_choice = function (s, ev) { return s.M >= ev.cost ? "pay" : "skip"; };
Base.prototype.rent_choice = function () { return "accept"; };
// v1.5：面试挑人（自动策略）：按「士气影响 + 3×帮忙推进」挑前两位，同分按候选顺序
Base.prototype.hire_choice = function (s, cands) {
  return cands.map(function (c, i) { return { id: c.id, v: c.mo + 3 * c.out, i: i }; })
    .sort(function (a, b) { return b.v - a.v || a.i - b.i; }).slice(0, 2).map(function (x) { return x.id; });
};
// v1.8：推进迭代的做法。默认稳妥；pm 固定某一种（模拟对照用）
Base.prototype.proj_mode = function () { return "safe"; };
Base.prototype.disturb_choice = function (s) { return (s.E >= 50 && s.S < 50 && s.ap_left >= 1) ? "take" : "pass"; };

function Balanced(o) { o = o || {}; this.pm = o.pm || null; this.rest_pay = o.rest_pay; this.ot = !!o.ot; this.keep = o.keep === undefined ? 1500 : o.keep; this.shop_keep = o.shop_keep === undefined ? 2000 : o.shop_keep; this.rest_E = 40; this.rest_S = 62; this.housing_reserve = o.housing_reserve === undefined ? 80 : o.housing_reserve; }
Balanced.prototype = Object.create(Base.prototype);
Balanced.prototype.rent_choice = function (s) { return (s.E >= 45 && s.S < 50) ? "haggle" : "accept"; };
Balanced.prototype.wants_overtime = function (s) { return this.ot && s.E >= 55 && s.S < 50 && (s.focus === "冲刺周" || s.focus === "评审周"); };
Balanced.prototype.choose = function (s) {
  var P = s.P;
  if (s.sick) return s.M >= P.treat_cost ? "treat" : "rest";
  if (s.E < this.rest_E || s.S >= this.rest_S) return s.M >= (this.rest_pay !== undefined ? this.rest_pay : msc(s, 50)) ? "rest+" : "rest";   // rest_pay：只在存款够多时才花钱放松（模拟「爱用免费休息」的人）
  if (s.obs_active && s.r.lin < P.gate_need && s.cnt("interact") < 2) return "interact:lin";
  var rv = s.blocked_reviewer();
  if (rv && s.cnt("interact") < 2 && s.r[rv] < P.gate_need) return "interact:" + rv;
  if (rv === "chen" && s.cnt("interact") < 2) return "interact:chen";
  if (s.level === 2 && s.morale < 60 && s.cnt("manage") < 1) return "manage";
  if ((s.worsened_count() >= 1 || s.queue.length >= 3) && s.cnt("event") < 1) return "event";
  if (s.queue.some(function (e) { return ["chain", "review", "disturb", "expense"].indexOf(e.kind) >= 0; }) && s.cnt("event") < 1) return "event";
  if (P.housing_cost && !s.housing && s.M >= P.housing_cost + msc(s, this.housing_reserve) && sum(s.week_ap) >= 1) return "housing";
  if (s.recog_count() < 2 && s.cnt("interact") < 1) {
    var c = NPCS.filter(function (n) { return s.r[n] < P.gate_need; });
    if (s.v16()) c = c.filter(function (n) { return !!s.topics[n]; });   // v1.6：只在有由头的时候聊（刚一起做过事 / 有误会 / 刚上线……）
    if (c.length) { var b = c[0]; c.forEach(function (n) { if (s.r[n] > s.r[b]) b = n; }); return "interact:" + b; }
  }
  if (s.cnt("project") >= 2) return (s.queue.length && s.cnt("event") < 2) ? "event" : "rest";
  return "project";
};

// v1.8：均衡策略看状态挑做法：累了 / 紧了就稳妥或找人帮；状态好就冒进；有人关系足够（帮了以后还够放行）就找人帮
Balanced.prototype.proj_mode = function (s) {
  if (this.pm) return this.pm;
  var h = s.helper(), P = s.P, okH = h && s.r[h] - P.pm.help.rel >= P.gate_need;   // 帮完以后关系还够放行 / 认可，才去欠这个人情
  if (s.S >= 45 || s.E < 45) return okH ? "help" : "safe";
  if (s.E >= 55 && s.S < 40) return "bold";
  return okH ? "help" : "safe";
};
// v1.4：花钱选项。keep = 花完后至少还留多少钱（留着攒首付）；shop_keep 同理，用于买持久物品。
Balanced.prototype.can_spend = function (s, k, keep) { var o = s.weekend_opt(k); return !!o && s.M >= -(o.M || 0) + keep; };
Balanced.prototype.weekend_choice = function (s) {
  if (s.g("v14", false)) {
    var tired = s.E < 55 || s.S >= 45;
    if (tired && this.can_spend(s, "trip", this.keep)) return "trip";
    if ((tired || s.S >= s.g("wk_social_S", 50)) && this.can_spend(s, "feast", this.keep)) return "feast";
  }
  return Base.prototype.weekend_choice.call(this, s);
};
Balanced.prototype.shop_choice = function (s) {
  if (s.w < 3) return null;
  var it = s.P.shop_items || {}, order = ["kbd", "lamp", "phones", "bed"], self = this;
  for (var i = 0; i < order.length; i++) { var id = order[i]; if (it[id] && !s.owned[id] && s.level >= (it[id].min_level || 0) && s.M >= it[id].cost + self.shop_keep) return id; }
  return null;
};

// 老手（强）：和「均衡」同样看话题聊天，但更早休息、冲刺周加班，几乎不犯错。用来看后期是不是还能轻松滑过去。
function Veteran(o) { Balanced.call(this, Object.assign({ ot: true, keep: 1500 }, o || {})); this.rest_E = 45; this.rest_S = 58; }
Veteran.prototype = Object.create(Balanced.prototype);

// 新手（弱）：不懂话题，每周轮流找一个人聊；有事就堆着，累到见底才休息；从不加班、不攒钱。
function Rookie() { this.rest_E = 28; this.rest_S = 64; }
Rookie.prototype = Object.create(Base.prototype);
Rookie.prototype.dmode = "cost";
Rookie.prototype.proj_mode = function (s) { return s.E >= 60 ? "bold" : "safe"; };   // 新手：精力足就冲，不看压力
Rookie.prototype.choose = function (s) {
  var P = s.P;
  if (s.sick) return s.M >= P.treat_cost ? "treat" : "rest";
  if (s.E < this.rest_E || s.S >= this.rest_S) return "rest";
  if (s.cnt("interact") < 1) return "interact:" + NPCS[(s.w + s.cnt("project")) % 3];   // 每周轮流找一个人，不看话题
  if (s.worsened_count() >= 2 && s.cnt("event") < 1) return "event";
  if (s.cnt("project") >= 1 && s.queue.length && s.cnt("event") < 1) return "event";
  return "project";
};

function RandomP() {}
RandomP.prototype = Object.create(Base.prototype);
RandomP.prototype.chen_choice = function (s) { return s.rng.choice(["help", "steal", null]); };
RandomP.prototype.disturb_choice = function (s) { return s.rng.choice(["take", "pass"]); };
RandomP.prototype.daily_choice = function (s, ev) { return s.rng.choice(s.avail_opts(ev)).id; };
RandomP.prototype.shop_choice = function (s) { if (s.rng.random() > 0.15) return null; var a = s.shop_avail().filter(function (id) { return s.M >= s.P.shop_items[id].cost; }); return a.length ? a[0] : null; };
RandomP.prototype.weekend_choice = function (s) { if (!s.g("v14", false)) return Base.prototype.weekend_choice.call(this, s); var k = s.weekend_keys().filter(function (x) { var o = s.weekend_opt(x); return !(o.M < 0 && s.M < -o.M); }); return s.rng.choice(k); };
RandomP.prototype.rent_choice = function (s) { return s.rng.choice(["accept", "haggle"]); };
RandomP.prototype.expense_choice = function (s) { return s.rng.choice(["pay", "skip"]); };
RandomP.prototype.proj_mode = function (s) { return s.rng.choice(["safe", "bold", "help"]); };
RandomP.prototype.choose = function (s) {
  var opts = ["project", "event", "interact:" + s.rng.choice(NPCS), "rest"];
  if (s.level === 2) opts.push("manage");
  return s.rng.choice(opts);
};

function ProjectFirst(o) { o = o || {}; this.ot = !!o.ot; this.rest_E = 20; this.rest_S = 75; }
ProjectFirst.prototype = Object.create(Base.prototype);
ProjectFirst.prototype.dmode = "cost";
ProjectFirst.prototype.proj_mode = function (s) { return s.S >= 60 ? "safe" : "bold"; };
ProjectFirst.prototype.wants_overtime = function (s) { return this.ot && s.E >= 45; };
ProjectFirst.prototype.choose = function (s) {
  var P = s.P;
  if (s.sick) return s.M >= P.treat_cost ? "treat" : "rest";
  if (s.E < this.rest_E || s.S >= this.rest_S) return s.M >= msc(s, 40) ? "rest+" : "rest";
  var rv = s.blocked_reviewer();
  if (rv && s.cnt("interact") < 2) return "interact:" + rv;
  if (s.level === 2 && s.morale < 30 && s.cnt("manage") < 1) return "manage";
  if (s.worsened_count() >= 3 && s.cnt("event") < 1) return "event";
  return "project";
};

function Noisy(eps, ot) { this.inner = new Balanced({ ot: ot }); this.eps = eps; }
Noisy.prototype = Object.create(Base.prototype);
Noisy.prototype.proj_mode = function (s) { return this.inner.proj_mode(s); };
Noisy.prototype.wants_overtime = function (s) { return this.inner.wants_overtime(s); };
Noisy.prototype.rent_choice = function (s, ev) { return this.inner.rent_choice(s, ev); };
Noisy.prototype.shop_choice = function (s) { return this.inner.shop_choice(s); };
Noisy.prototype.weekend_choice = function (s) { return this.inner.weekend_choice(s); };
Noisy.prototype.daily_choice = function (s, ev) {
  if (s.rng.random() < this.eps) return s.rng.choice(s.avail_opts(ev)).id;
  return this.inner.daily_choice(s, ev);
};
Noisy.prototype.disturb_choice = function (s, ev) {
  var c = this.inner.disturb_choice(s, ev);
  if (s.rng.random() < this.eps) c = c === "pass" ? "take" : "pass";
  return c;
};
Noisy.prototype.choose = function (s) {
  if (s.rng.random() < this.eps) {
    var opts = ["project", "event", "interact:" + s.rng.choice(NPCS), "rest"];
    if (s.level === 2) opts.push("manage");
    return s.rng.choice(opts);
  }
  return this.inner.choose(s);
};

// v1.1：模拟玩家的周末选择（与 policies.py SelectMixin.weekend_choice 相同）。事件选择用引擎默认预选顺序。
Base.prototype.weekend_choice = function (s) {
  if (s.S >= s.g("wk_social_S", 50) && s.M >= msc(s, 40) && s.E >= 30) return "social";
  if (s.E < 45) return "rest";
  if (s.level < 2 && s.Pr < 45) return "learn";
  return s.M >= msc(s, 40) ? "cook" : "rest";
};

export { Base, Balanced, RandomP, ProjectFirst, Noisy, Veteran, Rookie };
