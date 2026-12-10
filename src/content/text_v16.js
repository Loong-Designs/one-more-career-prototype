/* 0.9.2 / 规则 v1.6 新增文案（中英）：桌上物件（咖啡杯 = 找人聊、抱枕 = 休息）、话题聊天、林总的鼓励、新手期提示。
   在 app.js 里并进 T：chat / rest / guide 是新键；notes 并进 T.notes；scenes 并进 T.detail.scenes。 */
const ZH = {
  chat: {
    title: "找人聊聊",
    intro: "咖啡杯边上，想找谁聊聊？看看最近发生了什么。",
    tag: "有由头",
    none: "最近没有特别的事。随便聊聊也行，只是关系涨得慢一点。",
    btn: "和{n}聊聊",
    // 卡片上显示的「由头」；{x} 是那件事的名字，没有就用后面的 _
    hint: {
      worked: { _: "刚一起处理过一件事，可以聊聊后续。", x: "刚一起处理过「{x}」，可以聊聊后续。" },
      friction: { _: "之前有件事没顾上，说开比憋着好。", x: "「{x}」那件事没顾上，对方可能有点想法。" },
      chain: { _: "第三周那件接口优化的事，你替他说过话，他还记着。" },
      review: { _: "你的迭代在等他放行，当面聊最直接。", chen: "他压着你的资源申请。当面谈谈，比干等强。" },
      obs: { _: "观察期里。他说过：有事可以来找他谈。" },
      transfer: { _: "刚调组。他说过，新环境有事还可以来找他。", zhou: "听说你调组了。老同事想问问你习惯不习惯。" },
      launch: { _: "刚上线了一版，大家都在看。" },
      promo: { _: "刚升职，他有话想跟你说。" },
      newbie: { _: "刚入职，有不懂的就问。", zhou: "第一周，有不懂的就问老周。", lin: "新人入职，林总愿意听你说说。" },
      encourage: { _: "他刚鼓励过你，可以说说你的难处。" }
    },
    // 聊完之后的一句反馈
    fb: {
      none: "和{n}随便聊了几句。",
      worked: "和{n}聊起刚一起做的那件事，彼此更有默契了。",
      friction: "和{n}把没顾上的事说开了。他说：「没事，下次提前说一声就行。」",
      chain: "和陈然聊起第三周那件事，他笑了笑：「那次多谢你。」",
      review: "和{n}当面聊了卡住的事，心里有数多了。",
      obs: "和林总聊了聊观察期的事。他听得很认真。",
      transfer: "和{n}聊了聊调组的事。他说：「新环境，慢慢来。」",
      launch: "和{n}聊了聊刚上线的版本。「这一版，大家都看到了。」",
      promo: "和{n}聊了聊升职以后的打算，他给了你几句建议。",
      newbie: "和{n}聊了几句，刚入职的紧张感少了一些。",
      encourage: "你跟{n}说了说自己的难处，他点点头：「慢慢来，这很正常。」"
    },
    // 手机里的消息（只读）：有由头的人，消息就是由头
    msgHint: "想当面聊，去桌上的咖啡杯那儿。"
  },
  rest: {
    title: "休息一下",
    intro: "{e}。累了就在抱枕上靠一会儿，盖上小毯子。",
    spot: "休息",
    spotLab: "抱枕 · 休息"
  },
  housingIntro: "手机里的租房 App 在推荐房源。",
  notes16: {
    grace: "老周说：头几周算适应期，有顾不上的事别慌，大家都是这么过来的。",
    encourage: {
      tired: "林总路过你的工位：「看你精力不太够，今晚早点走。」他让你先缓一缓，帮你顶了点杂事。",
      tense: "林总把你叫到茶水间：「压力大是正常的，先把最急的做完，其余的我来协调。」你心里松了一些。",
      pile: "林总看了你的待办：「别一个人扛。」他把其中一件挪给了别人。",
      slow: "林总看了看你的迭代：「慢一点没关系，先把最核心的一块做通。」他让老周帮你推了一把。"
    },
    obs_fail: "观察期没能过关。你被调去另一个组，迭代从头开始。之前攒下的口碑，大部分带得过去，不过新同事还要重新熟悉你。"
  },
  scenes: {
    enc_tired: [[["lin", "路过看了你一眼。你最近是不是睡得不太好？"], ["you", "……有点。"], ["lin", "刚入职都这样。一个小建议：下班前十分钟，把明天要做的第一件事写在便利贴上，早上一进门就能开工，不用硬想。"], ["lin", "今晚早点走。杂事我先帮你顶一顶。"]]],
    enc_tense: [[["lin", "来，茶水间坐会儿。"], ["lin", "压力大不丢人，我刚入行的时候，也被评审意见说得想辞职。"], ["lin", "有个办法：一次只盯一件事。把今天最急的圈出来，其他的先放放，我去跟别人打声招呼。"], ["you", "谢谢林总。"]]],
    enc_pile: [[["lin", "我看了你的待办，堆了几件。"], ["lin", "不是每件事都非你不可。先排个先后：最急的先做，能拜托别人的就拜托。这件我帮你挪给别人了。"], ["you", "好，我以后先排优先级。"]]],
    enc_slow: [[["lin", "迭代的进度我看了，比我预想的慢一点。"], ["lin", "没关系，新人头几周都这样。一个办法：先把最核心的那一块做通，别一上来就追求完整。"], ["lin", "我让老周这周多给你留点评审时间，帮你推一把。"], ["you", "好，我先做核心的。"]]]
  },
  // ---------- 0.9.3 / 规则 v1.7 ----------
  v17: {
    // 休息选项上直接标出效果（只给档位和箭头，不显示数字；只有钱是真实数额）
    effE: ["精力回复一点", "精力回复较多", "精力回复很多"], arrE: ["↑", "↑↑", "↑↑↑"],
    effS: ["压力略降", "压力降不少", "压力明显下降"], arrS: ["↓", "↓↓", "↓↓↓"],
    free: "免费", paid: "¥{m}",
    calm: "你现在状态挺好（精力足、压力也低）。花钱放松可以先省着，不过想放松一下也完全可以。",
    block: {
      gate: { zhou: "卡在代码评审，放行人是老周", lin: "卡在上线评审，放行人是林总", chen: "卡在资源申请，放行人是陈然" },
      cap: "本周进度已经到头了",
      hintGate: "去咖啡杯那儿找{n}聊聊，或者先处理{n}的意见。",
      hintCap: "下周再继续，这周可以做点别的。"
    },
    // 评估没过时写清差什么（上线、认可是实打实的次数 / 人数；技术、协作、压力只给大致档位）
    miss: {
      proj: "上线 {a}/{b} 次，还差 {d} 次", recog: "认可你的人 {a}/{b}：{who}",
      P: ["技术只差一点点", "技术还得再扎实些"], C: ["协作只差一点点", "和大家的协作还不够"], S: "状态绷得太紧，压力得降下来"
    },
    note: {
      label: "给开发者留句话（选填，最多 300 字）", ph: "比如：哪里卡住了、哪里没看懂、哪里觉得怪……可以不写。",
      sub: "留言会跟日志一起发送；不写也能发。"
    }
  },
  energyTip: "这是大概的精力状态，不显示数字。想休息的话，点桌上的抱枕。",
  guide: [
    { obj: "apbanner", text: "先看屏幕最上面的横幅：本周还能做几件事。不同的事要点桌上不同的物件，物件上的数字表示那边有几件可做的。" },
    { obj: "energy", text: "横幅下面、左边的小标签，是你现在的精力状态，只有大概，不显示数字。精力低了，就该休息了。" },
    { obj: "goalbar", text: "再往下这一行是本周重点；观察期时还会列出要做到的目标和进度。点它看详细说明。" },
    { obj: "computer", text: "电脑：看这周的安排，推进迭代。下班后的周报也会出现在这块屏幕上。" },
    { obj: "phone", text: "手机：同事发来的消息，银行里的存款，还有手机商城。" },
    { obj: "folder", text: "文件夹和便利贴：处理待办的事，一次最多两件。" },
    { obj: "calendar", text: "台历：现在第几周，离晋升评估还有多久。每周撕掉一页，一个月四周。" },
    { obj: "coffee", text: "咖啡杯：想找人聊聊，点它。最近和谁一起做过事、谁有话想说，会在这里写出来。" },
    { obj: "rest", text: "左下角的抱枕：累了、压力大了，点这里休息。也可以花钱好好放松一下，或者去看病。" },
    { obj: "card", text: "桌沿的名牌：点开是你的名片，可以改名字、换样式。" },
    { obj: "offwork", text: "下班：结束这一周。长按「下班」，或点旁边的「清单」，可以看本周待办。" }
  ]
};
const EN = {
  chat: {
    title: "Talk to someone",
    intro: "By the coffee cup — who do you want to talk to? See what's happened lately.",
    tag: "Good reason",
    none: "Nothing in particular lately. A casual chat is fine, it just builds the relationship more slowly.",
    btn: "Talk to {n}",
    hint: {
      worked: { _: "You just worked on something together; worth following up.", x: "You just worked on \"{x}\" together; worth following up." },
      friction: { _: "Something slipped through earlier. Clearing the air beats stewing.", x: "\"{x}\" got dropped. They may have feelings about it." },
      chain: { _: "You spoke up for him back in week 3, and he remembers." },
      review: { _: "Your sprint is waiting on his sign-off. Talking in person is the most direct way.", chen: "He's sitting on your resource request. Talking beats waiting." },
      obs: { _: "You're on the watch list. He said to come to him if you need to talk." },
      transfer: { _: "Newly transferred. He said you can still come to him.", zhou: "He heard you changed teams, and wants to know how you're settling in." },
      launch: { _: "A release just went out, and everyone's looking at it." },
      promo: { _: "You just got promoted; he has something to say." },
      newbie: { _: "New here? Ask away.", zhou: "First week. Ask Zhou anything you're unsure about.", lin: "You're new, and Lin is happy to hear how it's going." },
      encourage: { _: "He just encouraged you. Tell him what's been hard." }
    },
    fb: {
      none: "You chatted with {n} about this and that.",
      worked: "You talked with {n} about what you just did together. You work better as a pair now.",
      friction: "You cleared the air with {n} about what got dropped. \"No worries. Just give me a heads-up next time.\"",
      chain: "You talked with Chen Ran about week 3. He smiled: \"Thanks for that, by the way.\"",
      review: "You talked it through with {n} in person. Much clearer now.",
      obs: "You talked with Lin about the watch list. He listened carefully.",
      transfer: "You talked with {n} about the team change. \"New place, take your time.\"",
      launch: "You talked with {n} about the release that just went out. \"Everyone saw this one.\"",
      promo: "You talked with {n} about what comes after the promotion, and got a few pointers.",
      newbie: "You chatted with {n}. The new-job nerves eased a little.",
      encourage: "You told {n} what's been hard. He nodded: \"Take your time. That's normal.\""
    },
    msgHint: "To talk in person, go to the coffee cup on your desk."
  },
  rest: {
    title: "Take a break",
    intro: "{e}. Lean back on the cushion and pull the blanket over you.",
    spot: "Rest",
    spotLab: "Cushion · rest"
  },
  housingIntro: "The rental app on your phone is suggesting places.",
  notes16: {
    grace: "Zhou said: the first few weeks are a settling-in period. Don't panic about what slips; everyone goes through it.",
    encourage: {
      tired: "Lin passed by your desk: \"You look short on energy. Head out early tonight.\" He took a few small things off your plate.",
      tense: "Lin pulled you into the pantry: \"Stress is normal. Finish the most urgent thing first; I'll coordinate the rest.\" You felt a bit lighter.",
      pile: "Lin looked over your to-dos: \"Don't carry it all yourself.\" He moved one of them to someone else.",
      slow: "Lin looked at your sprint: \"Slow is fine. Get the core piece working first.\" He had Zhou give you a push."
    },
    obs_fail: "You didn't get through the watch period. You're moved to another team and the sprint starts over. Most of the goodwill you built comes with you, but your new colleagues still need to get to know you."
  },
  scenes: {
    enc_tired: [[["lin", "I saw you earlier. Have you been sleeping badly lately?"], ["you", "...A bit."], ["lin", "Everyone does when they're new. A small tip: ten minutes before you leave, write tomorrow's first task on a sticky note. You can start the moment you walk in, no thinking needed."], ["lin", "Head out early tonight. I'll cover the small stuff for now."]]],
    enc_tense: [[["lin", "Come, sit in the pantry for a minute."], ["lin", "Feeling the pressure is nothing to be ashamed of. When I started, review comments nearly made me quit."], ["lin", "Here's a way through: one thing at a time. Circle today's most urgent thing and set the rest aside. I'll have a word with the others."], ["you", "Thanks, Lin."]]],
    enc_pile: [[["lin", "I looked at your to-dos. A few have piled up."], ["lin", "Not everything has to be you. Put the urgent ones first, and ask others for help where you can. I've handed one of these to someone else."], ["you", "Okay. I'll prioritize first from now on."]]],
    enc_slow: [[["lin", "I checked your sprint progress. It's a little slower than I expected."], ["lin", "That's okay, the first few weeks are like that. One way: get the core piece working first, instead of aiming for the whole thing."], ["lin", "I'll ask Zhou to leave more review time for you this week, to give you a push."], ["you", "Okay. Core first."]]]
  },
  // ---------- 0.9.3 / rules v1.7 ----------
  v17: {
    effE: ["a little energy back", "decent energy back", "lots of energy back"], arrE: ["↑", "↑↑", "↑↑↑"],
    effS: ["stress dips a little", "stress drops quite a bit", "stress drops a lot"], arrS: ["↓", "↓↓", "↓↓↓"],
    free: "Free", paid: "¥{m}",
    calm: "You're in good shape right now (plenty of energy, low stress). You could save the money — though treating yourself is perfectly fine too.",
    block: {
      gate: { zhou: "Stuck in code review; Zhou signs off", lin: "Stuck in release review; Lin signs off", chen: "Stuck on the resource request; Chen Ran signs off" },
      cap: "This week's progress has hit its limit",
      hintGate: "Talk to {n} at the coffee cup, or deal with {n}'s comments first.",
      hintCap: "Pick it up next week; do something else this week."
    },
    miss: {
      proj: "you have {a} of the {b} launches needed", recog: "{a} of the {b} people needed vouch for you ({who})",
      P: ["your skills are just a touch short", "your skills need to be a bit more solid"], C: ["your teamwork is just a touch short", "your teamwork isn't there yet"], S: "you're wound too tight; stress has to come down"
    },
    note: {
      label: "Leave the developer a note (optional, up to 300 characters)", ph: "E.g. where you got stuck, what you didn't understand, what felt off... or leave it empty.",
      sub: "The note is sent with the log. You can send without one."
    }
  },
  energyTip: "This is a rough read of your energy — no numbers. To rest, tap the cushion on your desk.",
  guide: [
    { obj: "apbanner", text: "Look at the banner across the very top first: how many things you can still do this week. Different things live on different objects on your desk; the badge shows how many are waiting there." },
    { obj: "energy", text: "The small label on the left, just under the banner, is how your energy is right now — a rough read, no numbers. When it runs low, it's time to rest." },
    { obj: "goalbar", text: "The line below that is this week's focus. During a performance watch it also lists your goals and progress. Tap it for details." },
    { obj: "computer", text: "Computer: this week's plan, and pushing the sprint. Your weekly report shows up on this screen after work, too." },
    { obj: "phone", text: "Phone: messages from colleagues, your savings at the bank, and the phone shop." },
    { obj: "folder", text: "Folder and sticky notes: handle your to-dos, up to two at a time." },
    { obj: "calendar", text: "Calendar: which week it is and how long until your promotion review. One page a week, four weeks a month." },
    { obj: "coffee", text: "Coffee cup: tap it to talk to someone. Who you've worked with lately and who has something to say are written out there." },
    { obj: "rest", text: "The cushion at the bottom left: tap it to rest when you're tired or stressed. You can also spend money to really unwind, or see a doctor." },
    { obj: "card", text: "The nameplate on the desk edge: tap it for your business card — change your name and style." },
    { obj: "offwork", text: "Leave work: ends the week. Long-press \"Leave work\", or tap \"List\" next to it, to see this week's to-dos." }
  ]
};
export default { zh: ZH, en: EN };
