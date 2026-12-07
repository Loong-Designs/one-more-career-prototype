/* 0.9 新增内容文案（中英）：开局、下属、细节场景、名片、月报、转世继承、开始页。合并进 T（键名不和 text_zh 冲突）。 */
const ZH = {
  title2: { cont: "继续", contSub: "第 {w} 周 · {where}", where: { week: "工位", report: "周报", weekend: "家", end: "结局" }, newGame: "新游戏", newSub: "选专业、投简历，从初级工位开始", newConfirm: "开始新的一局会覆盖当前进度，确定吗？", settings: "设置", lang: "语言 / Language", lives: "你已经上过 {n} 次班。", tagline: "又是周一。电梯门开了。" },
  create: {
    step: "第 {a}/{b} 步",
    majorTitle: "你学的是什么？", majorIntro: "都是开发岗，干的活一样，只是起点有一点不同。",
    majors: { cs: ["计算机", "科班出身，按部就班地成长。（标准开局）"], math: ["数学 / 统计", "技术底子好一点；和人打交道慢热一点。"], arts: ["文科转码", "代码要多补一点；但会说话，和人合作更顺。"] },
    mbtiTitle: "你是什么样的人？（可选）", mbtiIntro: "MBTI 只决定「你这个人」更可能是哪种性格，影响很轻。可以自己选、随机，或者跳过（完全随机）。",
    mbtiRandom: "随机一个", mbtiSkip: "跳过", mbtiOk: "就是这个", mbtiPick: "已选：{m}",
    companyTitle: "投哪类公司？", companyIntro: "差别不大，但能感觉到。",
    companies: { big: ["大厂", "工资最高，流程规矩，机会按部就班。（标准开局）"], startup: ["初创公司", "底薪低一点，每次上线发奖金；机会多，第一次晋升评估早一点。"], stable: ["老牌公司", "工资略低；节奏慢一点，压力小一点，机会也少一点。"] },
    names: { big: ["云图科技", "拾光互联", "北辰网络"], startup: ["青柚智能", "小满科技", "拾一工作室"], stable: ["华信软件", "申城信息", "东湖数科"] },
    resumeTitle: "投简历", resumeIntro: "这几家在招初级开发。一家一家投吧。",
    send: "投「{c}」", sending: "等回音……",
    reject: ["「{c}」：简历石沉大海，一个星期都没有回音。", "「{c}」：一面没过。面试官问了个你没准备的问题——回家的地铁上，你把答案想明白了。", "「{c}」：HR 说这个岗位临时冻结了。不是你的问题。"],
    comfort: ["没关系，下一家。", "找工作就是这样，再投一家。"],
    offer: "「{c}」发来了录用通知：初级开发工程师，月薪 {m}。",
    accept: "接受 offer",
    onboardTitle: "入职", onboard: "下周一，你去「{c}」报到。",
    memory: "隐约记得上一世：{r}，走了 {w} 周。",
    begin: "开始第一周"
  },
  people: {
    names: { xu: "徐子航", tang: "唐悦", he: "何小禾", song: "宋一鸣", luo: "罗晴", fang: "方可乐", gu: "顾言", jiang: "江雨桐", bai: "白屿", ye: "叶知秋" },
    roles: { fe: "前端开发", be: "后端开发", qa: "测试工程师", data: "数据开发", app: "客户端开发" },
    pers: { steady: "稳当", driven: "冲劲足", warm: "热心", quiet: "话少", picky: "较真", cheerful: "乐天" },
    persHint: { steady: "好带，组里气氛会稳一点", driven: "干活猛、帮你推进得多，但需要你多照应", warm: "大家都喜欢他，组里气氛更好", quiet: "话不多，活干得扎实，能帮你推进一点", picky: "眼里揉不得沙子，活细、能帮你推进，偶尔和人顶", cheerful: "爱笑，压力大时能缓一缓，组里气氛更好" },
    say: {
      steady: ["「我之前在一个老项目里待了三年，什么脏活都干过。交给我的事，我会做完。」", "「我不太会说漂亮话。但上线前那一晚，我一般是最后一个走的。」"],
      driven: ["「我想快点成长。活越难越好，加班我不怕。」", "「上家公司节奏太慢了。我想做点能上线、能看到数据的东西。」"],
      warm: ["「我上一个组，新人环境都是我帮着配的。哈哈，算不算特长？」", "「我比较喜欢和人一起干活。有什么需要搭把手的，喊我就行。」"],
      quiet: ["「……我写了个小工具，把我们之前的报表从两小时缩到五分钟。」", "「嗯。我话比较少。代码可以看一下。」"],
      picky: ["「我会把边界条件都测一遍。有时候会和开发吵起来，但都是对事不对人。」", "「我看了你们的接口文档，有三处和实际返回不一致。我列出来了。」"],
      cheerful: ["「我上份工作最大的收获？学会了上线失败的时候先去买奶茶。」", "「压力大的时候我会讲冷笑话。你要不要先听一个？」"]
    },
    moodAlt: ["{n}这几天话少了，消息回得也慢。", "{n}按部就班地干着，偶尔抬头跟你对一下进度。", "{n}主动把下周的活也排好了，看起来干得挺起劲。"],
    mood: {
      steady: ["{n}这两天话更少了，提交记录也稀了。", "{n}按部就班，活一件没落下。", "{n}主动把下周的排期也理好了。"],
      driven: ["{n}憋着一股气，像是觉得自己被埋没了。", "{n}催你要更难的活。", "{n}这周又提前提测了，眼睛发亮。"],
      warm: ["{n}最近笑得少了，午饭也一个人吃。", "{n}还在帮新人配环境。", "{n}订了全组的奶茶，说是庆祝上线。"],
      quiet: ["{n}整天戴着耳机，不怎么回消息。", "{n}默默把活干完了。", "{n}在群里难得发了个表情包。"],
      picky: ["{n}和隔壁组又在评审里顶起来了。", "{n}把测试用例补得很全。", "{n}说：「这版是我见过最干净的一版。」"],
      cheerful: ["{n}的冷笑话停了好几天了。", "{n}在工位哼着歌。", "{n}给组里白板画了个加油的小人。"]
    },
    teamEv: "{n}（{r}）觉得分工不公，情绪在发酵",
    hireTitle: "挑你的组员", hireIntro: "选 2–3 个人。三个人帮你推进得多，但更难带齐，士气起点低一点。没有分配、培养这些事——他们就是你的同事。",
    hireCount: "已选 {k} 人（2–3 人）", hireOk: "就他们了", hired: "{list}加入了你的小组。",
    teamTitle: "你的小组", teamEmpty: "试岗刚开始，人还在路上。"
  },
  detail: {
    skip: "跳过", next: "继续", done: "好", you: "你",
    who: { zhou: "老周", lin: "林总", chen: "陈然", hr: "HR", friend: "朋友", family: "家里", you: "你" },
    scenes: {
      first_day: [
        [["zhou", "你就是新来的？工位在这儿，靠门，冬天有点漏风，习惯就好。"], ["zhou", "我是老周，你的代码我来评审。有拿不准的直接问，别憋着。"], ["you", "好，谢谢周哥。"], ["zhou", "林总是技术负责人，上线他说了算。陈然在隔壁组，人挺好。去吧，先把环境跑起来。"]],
        [["zhou", "电脑装好了，账号找行政开。窗台那盆绿萝是上一个人留下的，别养死了。"], ["zhou", "我叫老周，评审你的代码。周会周一上午，别迟到——林总会看。"], ["you", "收到。"], ["zhou", "第一周别急。慢一点没关系，别一个人扛。"]]
      ],
      obs_talk: [
        [["lin", "坐。别紧张，就是例行复盘。"], ["lin", "部门这次拉了一个观察名单，你在上面。不是要把你怎么样——接下来四周，我们一起看看你的交付、认可和状态。"], ["you", "……明白。我需要做到什么？"], ["lin", "交付有进展，我这边认可，状态别崩。实在吃力，来找我谈，要求可以调。"]],
        [["lin", "复盘结果出来了。我直说：你进了观察名单。"], ["you", "是我哪里做得不好吗？"], ["lin", "名单是按组统一拉的，不全是你的问题。四周，看三件事：交付、我的认可、你自己的状态。"], ["lin", "觉得难，就来找我。老周那边也可以请他带一带。"]]
      ],
      obs_success: [
        [["lin", "这一个月，你的状态我看到了。"], ["lin", "观察名单上，你的名字划掉了。"], ["you", "谢谢林总。"], ["lin", "别谢我，是你自己扛过来的。周末去吃顿好的。"]]
      ],
      obs_fail: [
        [["lin", "这次没能过。安排是，你调到隔壁组，重新开始。"], ["you", "……好。"], ["lin", "调组不是结束。那边的负责人我打过招呼了，新环境，换个节奏。"], ["lin", "有事，还是可以来找我。"]]
      ],
      promo1: [
        [["lin", "评估结果出来了，通过。下个月起，你独立负责功能。"], ["zhou", "我就说吧。工位换到窗边了，东西我帮你搬了一半。"], ["you", "……谢谢。"], ["lin", "名片让行政重印了，多了两个字。别飘。"]],
        [["zhou", "恭喜！晚上组里给你订了个小蛋糕，别跑。"], ["lin", "评估过了。往后的功能你自己拿主意，拿不准再来问。"], ["you", "我会好好干的。"]]
      ],
      promo2: [
        [["lin", "下个月开始，你带两三个人试试。四周试岗。"], ["lin", "不是让你当官，是让你把事和人都顾上。人，你自己面试、自己挑。"], ["you", "我自己挑？"], ["lin", "对。HR 已经约好了几个候选人。"]],
        [["lin", "你最近的表现，大家都看在眼里。小组长试岗，四周，敢不敢？"], ["you", "敢。"], ["lin", "好。先去把人招齐——候选人 HR 已经约好了。"]]
      ],
      interview_open: [["hr", "候选人一共五位，每人聊十分钟。最后选两到三个。"]],
      interview_close: [["hr", "都聊完了。想要谁？"]],
      launch: [
        [["you", "「{p}」昨天全量上线，核心指标都正常，回滚预案没用上。"], ["lin", "嗯，稳。下个迭代的排期，会后发我。"], ["zhou", "（小声）讲得不错。"]],
        [["lin", "上线复盘，你先说。"], ["you", "「{p}」上线后报了两个小问题，当晚都修了。"], ["lin", "能当晚修掉就行。下次提测前多跑一轮回归。"]],
        [["zhou", "「{p}」的代码我看了，挺干净。"], ["lin", "数据也起来了一点。这周早点下班吧。"], ["you", "（真的可以早点走吗……）"]]
      ],
      eval_miss: [
        [["lin", "这次评估，没过。"], ["lin", "原因我直说：{list}。"], ["you", "……我知道了。"], ["lin", "下一次评估不远。照这个方向补，问题不大。"]],
        [["lin", "坐。结果你应该猜到了。"], ["lin", "{list}。这些都是能补的。"], ["you", "那我先从哪儿开始？"], ["lin", "先挑最好补的那一项。过两周再看。"]]
      ],
      chen_help: [[["chen", "那次接口优化，谢了。我都听说了。"], ["you", "本来就是你做的。"], ["chen", "群里那么多人，肯开口的不多。改天请你喝奶茶。"]]],
      chen_steal: [[["chen", "……回来了。"], ["you", "陈然，那个接口优化——"], ["chen", "我知道。没事。"], ["you", "（他显然已经听说了。）"]]],
      chen_block: [[["chen", "你的资源申请，我这边还要再看看。"], ["you", "是因为第三周那件事吗？"], ["chen", "……你自己心里清楚。"], ["you", "（也许该找他好好谈一次。）"]]],
      chen_fixed: [[["you", "第三周那件事，是我不对。那功劳本来就是你的。"], ["chen", "……"], ["chen", "行吧。说开了就好。资源我给你批。"]]],
      wk_social: [[["friend", "最近怎么样？还是天天加班？"], ["you", "还行。慢慢上手了。"], ["friend", "那就好。别光顾着上班，多出来走走。"]], [["friend", "你看起来比上次有精神。"], ["you", "可能是这周没被需求追着跑。"], ["friend", "来，干杯。敬不加班的周末。"]]],
      wk_feast: [[["you", "（菜一道道上来，热气腾腾的。）"], ["you", "（这周的事，好像都没那么大了。）"]]],
      wk_trip: [[["you", "（手机信号只剩一格。）"], ["you", "（工作群在响吗？不管了。）"]], [["you", "（山不高，风很大。）"], ["you", "（你突然想起来，上次看日落是什么时候。）"]]],
      wk_family: [[["family", "吃饭了没？别总点外卖。"], ["you", "吃了吃了，自己做的。"], ["family", "真的？拍张照片我看看。"]], [["family", "工作累不累？累了就回家住两天。"], ["you", "不累。挺好的。"], ["family", "嗯。冰箱里给你寄了点腊肉，记得收。"]]],
      team: [[["sub", "组长，有件事我憋了好几天了……"], ["sub", "这周的活，好像都压在我这儿了。"], ["you", "我知道了。下午我们一对一，把分工理一理。"]], [["sub", "我是不是哪里做得不好？最近的需求都不让我碰核心模块。"], ["you", "不是你的问题，是我没排好。下周的分工我重新看。"]]]
    }
  },
  card: {
    title: "名片", open: "名片", edit: "改一改", name: "名字", motto: "名片上的一句话", style: "样式", locked: "（未解锁）",
    defaultName: "许一凡",
    mottos: ["认真写好每一行代码", "慢一点，但别停", "今天也准时下班", "先把事做成"],
    styles: { paper: "白纸", sky: "晴空", mint: "薄荷", night: "夜航", gold: "金边", amber: "暖橙" },
    unlockWhy: { night: "升到独立负责后解锁", gold: "当上小组长后解锁", amber: "攒够首付后解锁" },
    plate: ["开发工程师", "高级开发工程师", "小组长（试岗）"],
    hl: { weeks: "第 {w} 周", launches: "上线 {n} 次", recog: "{list}认可你", team: "带着 {n} 个人", dp: "首付攒够了", house: "换了像样的住处" },
    majorLab: "专业", companyLab: "公司", mbtiLab: "性格"
  },
  month: {
    title: "第 {m} 月 · 月报",
    money: "这个月存款：{a} → {b}（{d}）。",
    launches: "这个月上线了 {n} 次。", noLaunch: "这个月还没有上线。",
    most: "这个月花时间最多的是：{a}。",
    outings: "周末出门花钱 {n} 次。",
    close: { good: ["这个月过得还算踏实。", "回头看，这个月比想象中顺。"], tired: ["这个月有点透支。下个月，给自己留点余地。", "这个月一直绷着。记得把休息也排进日程。"] }
  },
  end2: {
    lifeTitle: "这一世", carryTitle: "带到下一世", carryNote: "继承的只有解锁：名片样式和前世的记忆。不带能力，也不带存款——每一世都从初级工位重新开始。",
    newUnlock: "新解锁：{x}", noNew: "这一世没有新的解锁。", have: "已有：{x}", lives: "这是你第 {n} 次上班。",
    rebirth: "转世 · 再上一次班", rebirthSub: "回到开始，换个专业、换家公司，再来一次。",
    rebirthConfirm: "问卷和反馈发了吗？转世后会开始新的一局。",
    thanksTitle: "谢谢，已经收到。",
    thanksBody: "反馈已经发出。要不要再开一局？上一世解锁的名片样式还在。",
    failTitle: "发送没成功",
    failRetry: "再试一次",
    failRetrySub: "用刚才填的问卷再发一次。",
    stay: "先留在这页",
    staySub: "还可以再看看这一世的总结，或把日志另存一份。",
    toTitle: "回到开始页",
    toTitleSub: "之后可以从「继续」回到这一页。",
    sendingTitle: "正在发送…",
    sendingBody: "请稍等，不要关掉页面。",
    unlockNames: { night: "名片样式「夜航」", gold: "名片样式「金边」", amber: "名片样式「暖橙」" }
  },
  survey2: [
    { id: "q21", type: "scale", text: "开局选专业、性格、公司、投简历，这一段感觉怎样？", opts: ["很烦，想跳过", "有点长", "还行", "挺有意思", "很有代入感"] },
    { id: "q22", type: "text", text: "下属面试、小场景（立绘对话）、中途「继续」，哪样有用、哪样多余？有没有哪个小场景让你印象深？" }
  ]
};

const EN = {
  title2: { cont: "Continue", contSub: "Week {w} · {where}", where: { week: "at your desk", report: "weekly report", weekend: "at home", end: "ending" }, newGame: "New game", newSub: "Pick a major, send résumés, start at a junior desk", newConfirm: "Starting a new game will overwrite your current progress. Are you sure?", settings: "Settings", lang: "Language / 语言", lives: "Careers lived on this device: {n}", tagline: "Monday again. The elevator doors open." },
  create: {
    step: "Step {a} of {b}",
    majorTitle: "What did you study?", majorIntro: "It's the same developer job either way — you just start from a slightly different place.",
    majors: { cs: ["Computer science", "The textbook route. Steady growth. (Standard start)"], math: ["Math / statistics", "Stronger technical footing; slower to warm up to people."], arts: ["Humanities, self-taught coder", "More code to catch up on — but you're good with people, and teamwork comes easier."] },
    mbtiTitle: "What kind of person are you? (optional)", mbtiIntro: "MBTI only nudges which personality you're likely to get, and only lightly. Pick one, roll a random one, or skip (fully random).",
    mbtiRandom: "Random", mbtiSkip: "Skip", mbtiOk: "That's me", mbtiPick: "Picked: {m}",
    companyTitle: "Where will you apply?", companyIntro: "The differences are small, but you'll feel them.",
    companies: { big: ["Big tech", "The best pay, by-the-book processes, steady opportunities. (Standard start)"], startup: ["Startup", "Lower base pay, but a bonus every launch; more opportunities, and your first promotion review comes sooner."], stable: ["Established company", "Slightly lower pay; a slower pace, less stress, and fewer opportunities."] },
    names: { big: ["Cloudmap Tech", "Glimmer Interactive", "Polaris Networks"], startup: ["Pomelo AI", "Xiaoman Tech", "Studio Eleven"], stable: ["Huaxin Software", "Shencheng Information", "Donghu Digital"] },
    resumeTitle: "Send your résumé", resumeIntro: "These places are hiring junior developers. One at a time.",
    send: "Apply to {c}", sending: "Waiting to hear back...",
    reject: ["{c}: Your résumé vanished into the void. A week, not a word.", "{c}: You didn't get past the first interview. They asked something you hadn't prepared — and on the subway home, you figured out the answer.", "{c}: HR says the position's been frozen. It's not you."],
    comfort: ["That's okay. Next one.", "That's job hunting. On to the next."],
    offer: "{c} sent you an offer: Junior Software Engineer, {m} a month.",
    accept: "Accept the offer",
    onboardTitle: "Day one", onboard: "Next Monday, you start at {c}.",
    memory: "You vaguely remember a past life: {r}, {w} weeks in.",
    begin: "Start week 1"
  },
  people: {
    names: { xu: "Xu Zihang", tang: "Tang Yue", he: "He Xiaohe", song: "Song Yiming", luo: "Luo Qing", fang: "Fang Kele", gu: "Gu Yan", jiang: "Jiang Yutong", bai: "Bai Yu", ye: "Ye Zhiqiu" },
    roles: { fe: "Frontend dev", be: "Backend dev", qa: "QA engineer", data: "Data engineer", app: "Mobile dev" },
    pers: { steady: "Steady", driven: "Driven", warm: "Warm", quiet: "Quiet", picky: "Meticulous", cheerful: "Cheerful" },
    persHint: { steady: "Easy to work with; keeps the team steady", driven: "Gets a lot done and pushes your sprint, but needs more of your attention", warm: "Everyone likes them; lifts the team's mood", quiet: "Doesn't say much, does solid work, helps push a little", picky: "Won't let anything slide; careful work that helps, but sometimes clashes", cheerful: "Always smiling; takes the edge off when it's tense" },
    say: {
      steady: ["\"I spent three years on a legacy project and did every dirty job there was. If you give me something, it gets finished.\"", "\"I'm not great at selling myself. But the night before a launch, I'm usually the last one out.\""],
      driven: ["\"I want to grow fast. The harder the work, the better. Overtime doesn't scare me.\"", "\"My last company moved too slowly. I want to build things that ship and actually move the numbers.\""],
      warm: ["\"On my last team I set up every new hire's environment. Ha — does that count as a skill?\"", "\"I like working with people. If anyone needs a hand, just call me.\""],
      quiet: ["\"...I wrote a little tool that cut our reports from two hours to five minutes.\"", "\"Mm. I don't talk much. You can look at my code.\""],
      picky: ["\"I test every edge case. Sometimes I end up arguing with the devs, but it's about the work, never the person.\"", "\"I read your API docs. Three places don't match what the API actually returns. I listed them.\""],
      cheerful: ["\"Biggest thing I learned at my last job? When a launch fails, go get bubble tea first.\"", "\"When things get stressful, I tell terrible jokes. Want to hear one now?\""]
    },
    moodAlt: ["{n} has gone quiet lately and is slow to answer messages.", "{n} is plugging away, looking up now and then to sync with you.", "{n} already lined up next week's work — clearly in the zone."],
    mood: {
      steady: ["{n} has gone quieter lately, and the commits have thinned out.", "{n} is plugging along; nothing's slipped.", "{n} went ahead and sorted out next week's schedule too."],
      driven: ["{n} seems to be stewing, like they feel overlooked.", "{n} keeps asking you for harder work.", "{n} handed off to QA early again this week, eyes shining."],
      warm: ["{n} hasn't been smiling much, and eats lunch alone.", "{n} is still helping the new hires set up.", "{n} ordered bubble tea for the whole team to celebrate the launch."],
      quiet: ["{n} has headphones on all day and barely answers messages.", "{n} quietly got everything done.", "{n} actually posted a sticker in the group chat."],
      picky: ["{n} is butting heads with the team next door in a code review again.", "{n} filled out the test cases thoroughly.", "{n} said: \"This is the cleanest build I've ever seen.\""],
      cheerful: ["{n}'s terrible jokes have stopped for a few days.", "{n} is humming at their desk.", "{n} drew a little cheering stick figure on the team whiteboard."]
    },
    teamEv: "{n} ({r}) feels the work isn't split fairly, and it's festering",
    hireTitle: "Pick your team", hireIntro: "Choose 2–3 people. Three will push more work forward but are harder to keep together, so morale starts a little lower. There's no assigning or training — they're simply your colleagues.",
    hireCount: "{k} picked (2–3)", hireOk: "These are the ones", hired: "{list} joined your team.",
    teamTitle: "Your team", teamEmpty: "The trial has just started; your people are on their way."
  },
  detail: {
    skip: "Skip", next: "Next", done: "OK", you: "You",
    who: { zhou: "Zhou", lin: "Lin", chen: "Chen Ran", hr: "HR", friend: "Friend", family: "Mom", you: "You" },
    scenes: {
      first_day: [
        [["zhou", "You're the new one? This is your desk. By the door — a bit drafty in winter, you'll get used to it."], ["zhou", "I'm Zhou. I review your code. If you're not sure about something, just ask. Don't sit on it."], ["you", "Got it. Thanks, Zhou."], ["zhou", "Lin's the tech lead; releases are his call. Chen Ran's on the next team over — good guy. Go on, get your environment running first."]],
        [["zhou", "Your laptop's set up. Admin handles accounts. That pothos on the windowsill was left by the last person — don't kill it."], ["zhou", "I'm Zhou, I'll be reviewing your code. Weekly meeting is Monday morning. Don't be late — Lin notices."], ["you", "Understood."], ["zhou", "Don't rush your first week. Slow is fine. Just don't carry it all on your own."]]
      ],
      obs_talk: [
        [["lin", "Have a seat. Relax, it's just the routine review."], ["lin", "The department put together a watch list this time, and you're on it. Nobody's out to get you — for the next four weeks, we'll look at your delivery, approval and how you're holding up. Together."], ["you", "...Okay. What do I need to do?"], ["lin", "Make progress on delivery, earn my sign-off, and don't burn out. If it gets too hard, come talk to me. We can adjust the bar."]],
        [["lin", "The review results are in. I'll be direct: you're on the watch list."], ["you", "Did I do something wrong?"], ["lin", "The list was drawn up team by team. It's not all on you. Four weeks, three things: delivery, my approval, and how you're holding up."], ["lin", "If it's tough, come find me. You can ask Zhou to coach you, too."]]
      ],
      obs_success: [
        [["lin", "I've seen how you handled this past month."], ["lin", "Your name's off the watch list."], ["you", "Thank you."], ["lin", "Don't thank me. You pulled through on your own. Go treat yourself this weekend."]]
      ],
      obs_fail: [
        [["lin", "It didn't work out this time. The plan is to move you to the team next door and start fresh."], ["you", "...Okay."], ["lin", "A transfer isn't the end. I've talked to their lead. New place, new rhythm."], ["lin", "If you need anything, you can still come to me."]]
      ],
      promo1: [
        [["lin", "Your review results are in. You passed. From next month, you own features yourself."], ["zhou", "Told you so. You're moving to a window desk — I already carried half your stuff over."], ["you", "...Thanks."], ["lin", "I had admin reprint your business cards. One extra word on them. Don't let it go to your head."]],
        [["zhou", "Congrats! The team got you a little cake tonight, so don't run off."], ["lin", "You passed the review. From now on, make your own calls on features — ask if you're not sure."], ["you", "I won't let you down."]]
      ],
      promo2: [
        [["lin", "Starting next month, try leading two or three people. A four-week trial."], ["lin", "It's not about being the boss. It's about looking after both the work and the people. And you'll interview and pick them yourself."], ["you", "I get to pick?"], ["lin", "Yes. HR's already lined up some candidates."]],
        [["lin", "Everyone's noticed how you've been doing. Team lead trial, four weeks. Up for it?"], ["you", "I'm up for it."], ["lin", "Good. Go build your team first — HR has the candidates scheduled."]]
      ],
      interview_open: [["hr", "Five candidates, ten minutes each. At the end, pick two or three."]],
      interview_close: [["hr", "That's everyone. Who do you want?"]],
      launch: [
        [["you", "\"{p}\" went to 100% yesterday. Core metrics are all normal; we didn't need the rollback plan."], ["lin", "Mm. Solid. Send me the next sprint's plan after the meeting."], ["zhou", "(quietly) Nicely presented."]],
        [["lin", "Launch retro. You go first."], ["you", "After \"{p}\" went out, two small bugs came in. Both fixed that same night."], ["lin", "Fixing them the same night is what counts. Run one more regression pass before handing off next time."]],
        [["zhou", "I read the code for \"{p}\". Pretty clean."], ["lin", "The numbers are up a bit, too. Leave early this week."], ["you", "(Can I really leave early...?)"]]
      ],
      eval_miss: [
        [["lin", "You didn't pass this review."], ["lin", "I'll be straight about why: {list}."], ["you", "...I understand."], ["lin", "The next review isn't far off. Work on that and you'll be fine."]],
        [["lin", "Have a seat. You've probably guessed the result."], ["lin", "{list}. All of that can be fixed."], ["you", "Where should I start?"], ["lin", "With the easiest one. We'll look again in two weeks."]]
      ],
      chen_help: [[["chen", "Thanks for the API thing. I heard about it."], ["you", "It was your work."], ["chen", "Lots of people in that chat. Not many would have said anything. Bubble tea's on me sometime."]]],
      chen_steal: [[["chen", "...I'm back."], ["you", "Chen Ran, about that API optimization —"], ["chen", "I know. It's fine."], ["you", "(He's clearly heard.)"]]],
      chen_block: [[["chen", "Your resource request — I need to look at it some more."], ["you", "Is this about week 3?"], ["chen", "...You know what it's about."], ["you", "(Maybe it's time to really talk to him.)"]]],
      chen_fixed: [[["you", "About week 3 — I was wrong. The credit was always yours."], ["chen", "..."], ["chen", "Fine. Glad we cleared that up. I'll approve your resources."]]],
      wk_social: [[["friend", "How've you been? Still working late every day?"], ["you", "Not bad. Getting the hang of it."], ["friend", "Good. Don't just work, though. Get out more."]], [["friend", "You look livelier than last time."], ["you", "Maybe because no one chased me with requirements this week."], ["friend", "Cheers, then. To weekends without overtime."]]],
      wk_feast: [[["you", "(The dishes keep coming, steaming hot.)"], ["you", "(Somehow, this week doesn't seem so big anymore.)"]]],
      wk_trip: [[["you", "(One bar of signal left.)"], ["you", "(Is the work chat buzzing? Who cares.)"]], [["you", "(The hill isn't high, but the wind is strong.)"], ["you", "(You suddenly wonder when you last watched a sunset.)"]]],
      wk_family: [[["family", "Have you eaten? Stop ordering takeout all the time."], ["you", "I did, I did. Cooked it myself."], ["family", "Really? Send me a photo."]], [["family", "Is work tiring? If it is, come home for a couple of days."], ["you", "It's fine. It's good."], ["family", "Okay. I mailed you some cured pork — keep an eye out for it."]]],
      team: [[["sub", "Hey, there's something I've been sitting on for days..."], ["sub", "It feels like all of this week's work landed on me."], ["you", "I hear you. Let's do a one-on-one this afternoon and sort out the split."]], [["sub", "Am I doing something wrong? You haven't let me near the core modules lately."], ["you", "It's not you — I planned it badly. I'll rework next week's split."]]]
    }
  },
  card: {
    title: "Business card", open: "Card", edit: "Edit", name: "Name", motto: "Line on your card", style: "Style", locked: "(locked)",
    defaultName: "Alex Xu",
    mottos: ["Every line, done right", "Slow is fine — just don't stop", "Leaving on time today, too", "Get it done first"],
    styles: { paper: "Paper", sky: "Clear sky", mint: "Mint", night: "Night flight", gold: "Gold trim", amber: "Amber" },
    unlockWhy: { night: "Unlocks when you start owning features", gold: "Unlocks when you become a team lead", amber: "Unlocks when you save a down payment" },
    plate: ["Software Engineer", "Senior Software Engineer", "Team Lead (trial)"],
    hl: { weeks: "Week {w}", launches: "Shipped: {n}", recog: "Backed by {list}", team: "Leading {n}", dp: "Down payment saved", house: "Found a decent place" },
    majorLab: "Major", companyLab: "Company", mbtiLab: "Type"
  },
  month: {
    title: "Month {m} · Monthly report",
    money: "Savings this month: {a} → {b} ({d}).",
    launches: "Features shipped this month: {n}.", noLaunch: "Nothing shipped this month yet.",
    most: "Where most of your time went: {a}.",
    outings: "Weekends you spent money going out: {n}.",
    close: { good: ["All in all, a steady month.", "Looking back, this month went better than you expected."], tired: ["This month ran you down. Leave yourself some slack next month.", "You were wound tight all month. Remember to schedule some rest, too."] }
  },
  end2: {
    lifeTitle: "This life", carryTitle: "Carried into the next life", carryNote: "Only unlocks carry over: card styles and memories of past lives. No skills, no savings — every life starts again at a junior desk.",
    newUnlock: "New unlock: {x}", noNew: "No new unlocks this life.", have: "You have: {x}", lives: "That was career number {n} on this device.",
    rebirth: "Be reborn · One more career", rebirthSub: "Back to the start: a different major, a different company, one more try.",
    rebirthConfirm: "Did you send the survey and feedback? Rebirth starts a new run.",
    thanksTitle: "Thank you — we got it.",
    thanksBody: "Your feedback was sent. Start another run? Card styles you unlocked still carry over.",
    failTitle: "Sending didn't work",
    failRetry: "Try again",
    failRetrySub: "We'll resend the answers you already filled in.",
    stay: "Stay on this page",
    staySub: "You can still look over this life's summary, or save a copy of the log.",
    toTitle: "Back to the start page",
    toTitleSub: "You can come back to this page with \"Continue\".",
    sendingTitle: "Sending…",
    sendingBody: "Please wait — don't close the page.",
    unlockNames: { night: "Card style \"Night flight\"", gold: "Card style \"Gold trim\"", amber: "Card style \"Amber\"" }
  },
  survey2: [
    { id: "q21", type: "scale", text: "How did the opening feel — picking a major, a personality and a company, and sending résumés?", opts: ["Annoying, wanted to skip", "A bit long", "Fine", "Pretty fun", "Really drew me in"] },
    { id: "q22", type: "text", text: "Interviewing your team, the little scenes (character dialogues), \"Continue\" mid-run — which were useful, which were unnecessary? Did any little scene stick with you?" }
  ]
};
export default { zh: ZH, en: EN };
