/* 数值参数（规则 v1.4）。原由 Python 模拟器导出，0.8 起这里就是唯一来源，直接改这里。
 * 金额已是真实金额（×10 后）。D1 = 默认（轻度动态难度）；D2 = 动态难度更强；off = 关闭动态难度（对照用）。
 * 改完跑 tests/run_all.sh；数值有意改变时更新 tests/golden_v15.json（见 README）。 */
import { EV_POOL, JOY_POOL, STORY_POOL } from "./events.js?v=0.9.1";
import { CANDIDATES } from "./profile.js?v=0.9.1";

const BASE = {
  name: "v1.4-D1",
  ap: [3,3,4],
  e_start: 80,
  s_start: 20,
  p_start: 20,
  c_start: 20,
  m_start: 1000,
  e_regen: 16,
  s_regen: 2,
  proj_gain: 19.5,
  proj_E: 12,
  proj_S: 8,
  proj_P: 2,
  cap_base: 18,
  cap_c: 0.25,
  dim_after: 2,
  dim_mult: 0.5,
  dim_extra_S: 2,
  event_E: 7,
  event_S: 2,
  event_slots: 2,
  new_events: [1,2],
  firefight_extra: 2,
  opp_prob: 0.35,
  worsen_S: 4,
  worsen_rel: 1,
  worsen_prog: 5,
  crisis_threshold: 4,
  crisis_S: 5,
  inter_gain: 3,
  inter_E: 8,
  inter_S: 0,
  inter_C: 3,
  review_event_gain: 1,
  gate_need: 4,
  decay_weeks: 3,
  rest_E: 25,
  rest_S: 12,
  restp_E: 35,
  restp_S: 18,
  restp_cost: 200,
  calm_mult: 1.3,
  sprint_mult: 1.3,
  review_mult: 1.5,
  sprint_S: 3,
  focus_w: [0.2,0.25,0.25,0.3],
  manage_E: 8,
  manage_S: 2,
  morale_gain: 15,
  morale_decay: 8,
  sub_out: 4,
  morale_start: 60,
  expense: 150,
  pay: [1100,1500,2000],
  pay_every: 4,
  treat_cost: 400,
  sick_hi: 0.5,
  sick_lo: 0.25,
  sick_S: 75,
  sick_eff: 0.7,
  sick_S_up: 5,
  eff_E: [[60,1],[30,0.85],[0,0.6]],
  eff_S: [[75,0.7],[50,0.9],[0,1]],
  eval1: {"start":8,"every":2,"proj":1,"recog":2,"P":35,"C":30,"S":75},
  eval2: {"min_stage_weeks":4,"every":1,"proj":2,"recog":2,"P":45,"C":40,"S":75},
  obs_start: 5,
  obs_len: 4,
  obs_S: 4,
  obs_prog: 40,
  obs_state_S: 40,
  obs_state_E: 60,
  transfer_cost: 300,
  overtime_E: 40,
  overtime_S: 15,
  steal_lin: 2,
  steal_prog: 8,
  dd_on: true,
  dd_E: 30,
  dd_S: 55,
  dd_streak: 2,
  dd_from: 4,
  dd_p0: 0.95,
  dd_step: 0.1,
  dd_cap: 0.98,
  dd_max_per_week: 2,
  dd_take_r: 2,
  dd_take_E: 14,
  dd_rework: 22,
  dd_pass_S: 8,
  dd_ignore_S: 10,
  dd_pace: 12,
  dd_pass_rel: 1,
  a3: true,
  exp_p: 0.15,
  exp_pool: [["电脑坏了",400],["看病/牙科",300],["房租上涨补差",350],["手机屏幕碎了",250],["朋友婚礼随礼",200]],
  exp_skip_S: 5,
  exp_skip_E: 6,
  housing_cost: 800,
  housing_regen: 6,
  housing_S: 2,
  broke_M: 200,
  broke_S: 2,
  daily_on: true,
  talents: ["结果导向","细节控","老好人","急性子","玻璃心","拖延体质","直来直去","运气不错"],
  tal_fx: {
    "结果导向": {
      "pE": 2
    },
    "细节控": {
      "pm": 0.97,
      "review": 1
    },
    "老好人": {
      "no": [
        3,
        1
      ],
      "help": 1,
      "decay": 1
    },
    "急性子": {
      "sprint": 1.4,
      "pS": 2,
      "risk": -0.1
    },
    "玻璃心": {
      "glass": true
    },
    "拖延体质": {
      "pm_nonsprint": 0.92,
      "sprint": 1.45,
      "worsenS": 1
    },
    "直来直去": {
      "inter": {
        "zhou": 1,
        "chen": 1,
        "lin": -1
      }
    },
    "运气不错": {
      "luck": true,
      "risk": 0.15,
      "lucky_save": 0.25
    }
  },
  v11: true,
  requester: {
    "ui_bug": "zhou",
    "tracking": "lin",
    "api_q": "chen",
    "slow": "zhou",
    "doc": "zhou",
    "newbie": "lin",
    "ops_data": "lin",
    "pipeline": "chen",
    "meeting": "lin",
    "big_cr": "chen",
    "estimate": "lin",
    "fair": "chen",
    "talk": "lin",
    "arch": "lin",
    "cross": "chen",
    "norms": "lin",
    "mentor": "zhou",
    "hack": "chen"
  },
  soft_leave_rel: 3,
  deadline_ids: ["ui_bug","ops_data","pipeline","slow"],
  exp_cd: 5,
  linger_weeks: 1,
  opp_linger: 0,
  dl_leave_rel: 2,
  default_opp_first: true,
  wk_social_S: 30,
  joy_p: 0.7,
  joy_gap: 1,
  story_p: 0.5,
  weekend_opts: {
    "rest": {
      "E": 5,
      "S": -3
    },
    "social": {
      "S": -14,
      "E": 6,
      "M": -80
    },
    "learn": {
      "prog": 3,
      "E": -4,
      "Pr": 1
    },
    "cook": {
      "E": 3,
      "S": -7,
      "M": -50
    },
    // v1.4 花钱换小确幸：Ml = 按职级（0 初级 / 1 独立 / 2 小组长）的花费；min_level = 最低职级
    "feast": {
      "E": 8,
      "S": -14,
      "Ml": [150, 200, 300]
    },
    "trip": {
      "E": 16,
      "S": -26,
      "Ml": [0, 650, 900],
      "min_level": 1
    }
  },
  ev_floor_from: 6,
  ev_floor_n: 2,
  promo_pay_now: true,
  promo_E: 10,
  promo_S: 10,
  v13: true,
  v14: true,
  // v1.4 持久物品（手机商城，一次性，不占行动点）：fx 里 e_regen/s_regen 是每周额外恢复，proj_E 是推进迭代少累多少（负数 = 少耗）
  shop_items: {
    kbd: { cost: 300, min_level: 0, fx: { proj_E: -1 } },
    lamp: { cost: 400, min_level: 0, fx: { e_regen: 1 } },
    phones: { cost: 600, min_level: 1, fx: { s_regen: 2 } },
    bed: { cost: 1200, min_level: 1, fx: { e_regen: 1, s_regen: 1 } }
  },
  dp_goal: 3500,      // 首付目标（手机银行里的进度条；存款第一次达到就算攒够，不扣钱，测试版不做贷款）
  rent_name: "房租上涨补差",
  rent_up_accept: 40,
  rent_up_haggle: 20,
  rent_haggle_E: 4,
  rent_haggle_S: 3,
  team_leave_S: 3,
  team_fix_morale: 5,
  money_scale: 10,
  tight_M: 300,
  a3_cutoff: 16,
  weeks: 20,
  // v1.5 下属面试：候选 5 人，挑 2–3 人
  cand_pool: CANDIDATES,
  cand_n: 5,
  hire_min: 2,
  hire_max: 3,
  hire3_mo: 4,
  team_out_k: 1,
  ev_pool: EV_POOL,
  joy_pool: JOY_POOL,
  story_pool: STORY_POOL,
};

export const PARAMS = {
  D1: BASE,
  D2: Object.assign({}, BASE, {"name":"v1.4-D2","dd_p0":0.7,"dd_cap":0.95,"dd_take_E":10,"dd_rework":14,"dd_pass_S":5,"dd_ignore_S":7}),
  off: Object.assign({}, BASE, {"name":"v1.4-off","dd_on":false,"dd_E":50,"dd_S":45,"dd_p0":0.5,"dd_step":0.15,"dd_cap":0.95,"dd_take_E":6,"dd_rework":8,"dd_pass_S":3,"dd_ignore_S":5}),
};
export default PARAMS;
