/* 0.10.0 / 规则 v1.8 新增文案（中英）：推进迭代三种做法、评估前一周提醒、观察期没过差在哪、第 4–8 周小里程碑、
 * 周报生活句（按这周做了多少、状态选句子，不再千篇一律）、结局页短问卷、月报快评、匿名统计说明。事件文字在 events_v18.js。 */
const TEXT = {
  zh: {
    pm: {
      head: "推进迭代 · 选一种做法",
      safe: ["稳妥推进", "进度少一点，不容易出错，压力小"],
      bold: ["冒进一把", "进度多、学得多；更累更紧，可能出岔子返工"],
      help: ["找{n}帮忙", "省力稳当，进度不错；欠{n}一个人情"],
      helpNone: ["找人帮忙", "暂时没人方便帮你（和老周或陈然再熟一点）"],
      helpUsed: ["找人帮忙", "这周已经请人帮过一次了"],
      fb: { safe: "你按部就班推进了一点，心里踏实。", bold: "你冲了一把，进度明显往前走了，人也更累了。", boldBad: "冲得太急，出了个岔子：有一块得返工。", help: "{n}搭了把手，省了不少力。欠他一个人情。" },
      used: "这周推进的做法：{list}。", names: { safe: "稳妥", bold: "冒进", help: "找人帮忙" }
    },
    soon: {
      head: "下周是晋升评估。", ok: "照现在看问题不大，保持住。", list: "照现在看，{list}。",
      proj1: "还缺一次拿得出手的上线", projN: "还缺几次拿得出手的上线", recog: "得让{who}更认可你",
      S: "状态绷得有点紧，评估前先歇一歇", P: "技术上还差点火候，多推推迭代", C: "和大家配合得还不够，多帮帮别人、处理处理手上的事",
      obsHead: "观察期下周就结束了。", obsOk: "照现在看，三件事都在线上，稳住就好。",
      obs: { d: "迭代还得再往前推一推", r: "林总那边还得多沟通", s: "状态得稳住（精力别见底、压力别太高）" }
    },
    obsFail: "差在：{list}。",
    obsFailScene: [["lin", "这次没能过。安排是，你调到隔壁组，重新开始。"], ["you", "……差在哪儿？"], ["lin", "{list}。都是能补的。"], ["lin", "调组不是结束。那边的负责人我打过招呼了，新环境，换个节奏。"]],
    ms: {
      own: "第一次独立负责一件事：测试那边以后有这类问题直接找你。",
      review: "第一次过了老周的代码评审，他只留了一句「可以」。",
      praise: "周会上林总点名说你这周推进得扎实。",
      skill: "你发现自己已经能独立做完一个小功能了。",
      settle6: "你已经不用查文档就能把服务跑起来，组里的缩写也都听得懂了。",
      settle8: "入职两个月：你的名字第一次出现在值班表上。"
    },
    stageLab: "小阶段",
    life: {
      calm: ["这周节奏还算稳，下班后还能看会儿剧。", "下班时天还亮着，你在楼下买了个烤红薯。", "这周没什么大起大落，晚上还给家里打了个电话。", "周三难得准点下班，你去超市买了下周的菜。"],
      busy: ["这周事情一件接一件，回过神来已经周五了。", "这周手上一直没停，好在都推着往前走。", "忙是忙，但每天下班都知道自己做了什么。"],
      tense: ["这周心里一直绷着根弦，睡前还在想明天的事。", "事情不算多，就是总觉得有什么没做完。", "这周你叹气的次数有点多。"],
      idle: ["这周没怎么动手，事情都还在原地。", "这周大部分时间在看、在等，手上的活没怎么往前走。", "这周过得很快，回头一看好像什么都没做成。"]
    },
    quick: {
      title: "先说三件事就好",
      fun: "总体来说，好玩吗？", funOpts: ["1 不好玩", "2", "3 一般", "4", "5 很好玩"],
      change: "最想改的一件事（选填，一句话）", changeHint: "比如：哪里卡住了、哪里看不懂、哪里觉得没意思……",
      again: "还想再玩一局吗？", againOpts: ["想", "说不好", "不想了"],
      send: "填完上面三题就可以发送；下面的长问卷可以不答。",
      more: "愿意多答几题？（展开，选填）", moreSub: "展开后答了的题会一起发送。"
    },
    endThanks: "谢谢你玩到这里！点上面的「发送反馈给开发者」，问卷和日志会一起发出去。",
    monthRate: { q: "这个月玩下来感觉怎么样？（可跳过）", opts: ["1", "2", "3", "4", "5"], lo: "没意思", hi: "很好玩", note: "想说一句？（选填）", saved: "记下了，谢谢！" },
    privacy: "匿名统计：为了改进游戏，可能会记录开局、玩到第几周、结局、是否发送反馈这几件事（随机编号 + 版本 + 设备大类），不收集姓名、联系方式等个人信息，不用 cookie。"
  },
  en: {
    pm: {
      head: "Push the sprint · pick an approach",
      safe: ["Play it safe", "A bit less progress; hard to get wrong, low stress"],
      bold: ["Go all in", "More progress, more learning; more tiring and tense, and it may go wrong and need rework"],
      help: ["Ask {n} for help", "Easier and steady, decent progress; you'll owe {n} one"],
      helpNone: ["Ask for help", "Nobody's free to help yet (get to know Zhou or Chen Ran better)"],
      helpUsed: ["Ask for help", "You already asked someone for help this week"],
      fb: { safe: "You moved things forward step by step. Feels solid.", bold: "You went all in. The sprint moved noticeably — and so did your fatigue.", boldBad: "You rushed it and something went wrong: part of it needs redoing.", help: "{n} gave you a hand and saved you a lot of effort. You owe him one." },
      used: "How you pushed the sprint this week: {list}.", names: { safe: "safe", bold: "all in", help: "asked for help" }
    },
    soon: {
      head: "Next week is a promotion review.", ok: "From where things stand, you look fine. Keep it up.", list: "From where things stand: {list}.",
      proj1: "you still need one launch you can point to", projN: "you still need a few launches you can point to", recog: "you need {who} to think more highly of you",
      S: "you're wound a bit tight; get some rest before the review", P: "your skills need a little more seasoning; push the sprint more", C: "your teamwork isn't there yet; help people out and handle what's on your plate",
      obsHead: "The watch period ends next week.", obsOk: "From where things stand, all three are on track. Just hold steady.",
      obs: { d: "the sprint needs to move further", r: "you need to talk with Lin more", s: "you need to stay steady (don't run out of energy, keep stress down)" }
    },
    obsFail: "What fell short: {list}.",
    obsFailScene: [["lin", "It didn't work out this time. The plan is to move you to the team next door and start fresh."], ["you", "...What fell short?"], ["lin", "{list}. All of it can be fixed."], ["lin", "A transfer isn't the end. I've talked to their lead. New place, new rhythm."]],
    ms: {
      own: "Your first thing that's yours: QA now comes straight to you with this kind of issue.",
      review: "You passed Zhou's code review for the first time. His only comment: \"Fine.\"",
      praise: "At the team meeting, Lin called out how solidly you pushed things this week.",
      skill: "You realize you can now build a small feature on your own.",
      settle6: "You can get the service running without checking the docs, and you understand all the team's acronyms now.",
      settle8: "Two months in: your name shows up on the on-call rota for the first time."
    },
    stageLab: "Stage",
    life: {
      calm: ["The pace was steady this week. You even had time for a show after work.", "It was still light when you left work, and you bought a roasted sweet potato downstairs.", "No big ups or downs this week. You even called home one evening.", "You left on time on Wednesday for once and did next week's grocery run."],
      busy: ["One thing after another this week — suddenly it was Friday.", "Your hands never stopped this week, but at least everything moved forward.", "Busy, but every evening you knew what you'd gotten done."],
      tense: ["You were on edge all week, still thinking about tomorrow as you fell asleep.", "Not that much to do, but it always felt like something was left undone.", "You sighed a lot this week."],
      idle: ["You didn't do much this week; everything's where it was.", "You spent most of the week watching and waiting; your work barely moved.", "The week flew by, and looking back, nothing much got done."]
    },
    quick: {
      title: "Just three quick things",
      fun: "Overall, was it fun?", funOpts: ["1 Not fun", "2", "3 OK", "4", "5 Very fun"],
      change: "The one thing you'd most like changed (optional, one line)", changeHint: "E.g. where you got stuck, what was confusing, what felt boring...",
      again: "Would you play another round?", againOpts: ["Yes", "Not sure", "No"],
      send: "Answer these three and you can send; the long survey below is optional.",
      more: "Happy to answer a few more? (expand, optional)", moreSub: "Anything you answer there is sent too."
    },
    endThanks: "Thanks for playing this far! Tap \"Send feedback to the developer\" above — the survey and log go out together.",
    monthRate: { q: "How was this month? (optional)", opts: ["1", "2", "3", "4", "5"], lo: "Dull", hi: "Great fun", note: "Anything to add? (optional)", saved: "Noted, thank you!" },
    privacy: "Anonymous stats: to improve the game, we may record when a run starts, how far it gets, how it ends, and whether feedback was sent (a random ID + version + device type). No names, contact details or other personal info, and no cookies."
  }
};
export default TEXT;
