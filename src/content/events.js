/* 事件内容数据：日常/机会事件（选项、效果、风险）、小确幸、同事小故事。显示文字在 text_zh.js（按 id 对应）。 */
export const EV_POOL = {
 "routine": [
  {
   "id": "ui_bug",
   "opts": [
    {
     "id": "fix",
     "fx": {
      "E": -6,
      "Pr": 1,
      "C": 1
     }
    },
    {
     "id": "defer",
     "fx": {
      "E": -1,
      "S": 3,
      "C": 2
     }
    },
    {
     "id": "sweep",
     "fx": {
      "E": -7,
      "S": 1,
      "Pr": 2,
      "C": 1
     },
     "need": "细节控"
    }
   ]
  },
  {
   "id": "tracking",
   "opts": [
    {
     "id": "add",
     "fx": {
      "E": -4,
      "S": 1,
      "C": 3,
      "prog": -1
     }
    },
    {
     "id": "spec",
     "fx": {
      "E": -1,
      "S": 2,
      "Pr": 1,
      "C": 1
     },
     "no": true
    },
    {
     "id": "push",
     "fx": {
      "E": -3,
      "S": 1,
      "C": 2,
      "lin": -1,
      "Pr": 1
     },
     "need": "直来直去"
    }
   ]
  },
  {
   "id": "api_q",
   "opts": [
    {
     "id": "explain",
     "fx": {
      "E": -4,
      "C": 1,
      "chen": 1
     },
     "help": true
    },
    {
     "id": "link",
     "fx": {
      "E": -1,
      "S": 1,
      "C": 1
     },
     "no": true
    },
    {
     "id": "trace",
     "fx": {
      "E": -6,
      "S": 1,
      "Pr": 1,
      "C": 1,
      "chen": 2
     },
     "need": "老好人"
    }
   ]
  },
  {
   "id": "slow",
   "opts": [
    {
     "id": "profile",
     "fx": {
      "E": -6,
      "S": 0,
      "Pr": 2
     }
    },
    {
     "id": "cache",
     "fx": {
      "E": -2,
      "S": 2
     },
     "risk": {
      "p": 0.6,
      "good": {
       "Pr": 2,
       "C": 2
      },
      "bad": {
       "S": 3,
       "prog": -4
      }
     }
    },
    {
     "id": "refactor",
     "fx": {
      "E": -5,
      "S": 1,
      "Pr": 1,
      "prog": 6
     },
     "need": "急性子"
    }
   ]
  },
  {
   "id": "doc",
   "opts": [
    {
     "id": "write",
     "fx": {
      "E": -6,
      "S": 0,
      "Pr": 1,
      "C": 1
     },
     "tal": {
      "拖延体质": {
       "S": 2
      }
     }
    },
    {
     "id": "later",
     "fx": {
      "E": 0,
      "S": 1,
      "prog": -2,
      "C": 1
     },
     "tal": {
      "拖延体质": {
       "S": 3
      }
     }
    },
    {
     "id": "overnight",
     "fx": {
      "E": -8,
      "S": 2,
      "Pr": 2,
      "C": 2
     },
     "need": "拖延体质",
     "risk": {
      "p": 0.6,
      "good": {},
      "bad": {
       "S": 3,
       "prog": -3
      }
     }
    }
   ]
  },
  {
   "id": "newbie",
   "opts": [
    {
     "id": "pair",
     "fx": {
      "E": -5,
      "C": 1,
      "lin": 1
     },
     "help": true
    },
    {
     "id": "doclink",
     "fx": {
      "E": -1,
      "S": 2,
      "C": 1
     },
     "no": true
    },
    {
     "id": "record",
     "fx": {
      "E": -6,
      "S": 0,
      "Pr": 1,
      "C": 2
     },
     "need": "细节控"
    }
   ]
  },
  {
   "id": "ops_data",
   "opts": [
    {
     "id": "sql",
     "fx": {
      "E": -3,
      "S": 1,
      "C": 2
     }
    },
    {
     "id": "tool",
     "fx": {
      "E": -8,
      "S": 0,
      "Pr": 2,
      "C": 1,
      "prog": -2
     }
    },
    {
     "id": "tomorrow",
     "fx": {
      "E": 0,
      "S": 2,
      "C": 1
     },
     "no": true
    },
    {
     "id": "mvp",
     "fx": {
      "E": -5,
      "S": 1,
      "Pr": 1,
      "C": 1,
      "prog": 2
     },
     "need": "结果导向"
    }
   ]
  },
  {
   "id": "pipeline",
   "opts": [
    {
     "id": "fix",
     "fx": {
      "E": -5,
      "S": 0,
      "C": 2
     }
    },
    {
     "id": "ping",
     "fx": {
      "E": -1,
      "S": 2,
      "C": 1
     },
     "risk": {
      "p": 0.5,
      "good": {
       "C": 2
      },
      "bad": {
       "S": 2
      }
     }
    },
    {
     "id": "callout",
     "fx": {
      "E": -3,
      "S": 1,
      "C": 2,
      "chen": -1,
      "zhou": 1
     },
     "need": "直来直去"
    },
    {
     "id": "lucky_find",
     "fx": {
      "E": -2,
      "S": 1,
      "C": 2
     },
     "need": "运气不错"
    }
   ]
  },
  {
   "id": "meeting",
   "opts": [
    {
     "id": "go",
     "fx": {
      "E": -5,
      "S": 1,
      "C": 3
     },
     "tal": {
      "玻璃心": {
       "S": 1
      }
     }
    },
    {
     "id": "skip",
     "fx": {
      "S": -2,
      "C": -1
     },
     "no": true,
     "tal": {
      "玻璃心": {
       "S": 3
      }
     }
    },
    {
     "id": "notes",
     "fx": {
      "E": -2,
      "S": 0,
      "Pr": 1
     }
    },
    {
     "id": "ask_first",
     "fx": {
      "E": -3,
      "S": 0,
      "C": 2
     },
     "need": "玻璃心"
    }
   ]
  },
  {
   "id": "big_cr",
   "opts": [
    {
     "id": "deep",
     "fx": {
      "E": -6,
      "S": 0,
      "Pr": 1,
      "C": 1
     }
    },
    {
     "id": "lgtm",
     "fx": {
      "E": -1,
      "S": 1
     },
     "risk": {
      "p": 0.7,
      "good": {
       "C": 1,
       "Pr": 1
      },
      "bad": {
       "S": 4,
       "prog": -5
      }
     }
    },
    {
     "id": "line",
     "fx": {
      "E": -9,
      "S": 0,
      "Pr": 2,
      "C": 1,
      "zhou": 1
     },
     "need": "细节控"
    }
   ]
  },
  {
   "id": "estimate",
   "opts": [
    {
     "id": "pad",
     "fx": {
      "S": -1,
      "lin": -1
     }
    },
    {
     "id": "tight",
     "fx": {
      "S": 1,
      "lin": 1,
      "prog": -2
     }
    },
    {
     "id": "blunt",
     "fx": {
      "E": 0,
      "S": 0
     },
     "need": "直来直去",
     "risk": {
      "p": 0.5,
      "good": {
       "lin": 2,
       "C": 1
      },
      "bad": {
       "lin": -1,
       "S": 2
      }
     }
    }
   ]
  },
  {
   "id": "fair",
   "opts": [
    {
     "id": "listen",
     "fx": {
      "E": -3,
      "S": 1,
      "C": 2
     },
     "help": true
    },
    {
     "id": "rebalance",
     "fx": {
      "E": -7,
      "S": 0,
      "C": 3,
      "prog": -1
     }
    },
    {
     "id": "steady",
     "fx": {
      "E": 0,
      "S": 2,
      "C": 1
     },
     "no": true
    },
    {
     "id": "mediate",
     "fx": {
      "E": -6,
      "S": 0,
      "C": 2,
      "lin": 2
     },
     "need": "老好人"
    }
   ]
  }
 ],
 "opp": [
  {
   "id": "talk",
   "opts": [
    {
     "id": "speak",
     "fx": {
      "E": -4,
      "S": 4,
      "Pr": 2,
      "C": 1,
      "lin": 1
     },
     "tal": {
      "玻璃心": {
       "S": 3
      }
     }
    },
    {
     "id": "prep",
     "fx": {
      "E": -6,
      "S": 0,
      "Pr": 1,
      "C": 2
     }
    },
    {
     "id": "decline",
     "fx": {
      "S": -1
     },
     "no": true
    },
    {
     "id": "rehearse",
     "fx": {
      "E": -5,
      "S": 0,
      "Pr": 1,
      "C": 1,
      "zhou": 1
     },
     "need": "玻璃心"
    }
   ]
  },
  {
   "id": "arch",
   "opts": [
    {
     "id": "speak",
     "fx": {
      "E": -5,
      "S": 3,
      "Pr": 2,
      "C": 1,
      "lin": 1
     }
    },
    {
     "id": "listen",
     "fx": {
      "E": -2,
      "S": 0,
      "Pr": 1
     }
    },
    {
     "id": "sharp",
     "fx": {
      "E": -3,
      "S": 1
     },
     "need": "直来直去",
     "risk": {
      "p": 0.5,
      "good": {
       "Pr": 3,
       "lin": 2,
       "C": 2
      },
      "bad": {
       "lin": -1,
       "S": 2
      }
     }
    }
   ]
  },
  {
   "id": "cross",
   "opts": [
    {
     "id": "take",
     "fx": {
      "E": -6,
      "S": 1,
      "Pr": 1,
      "C": 2,
      "chen": 2,
      "prog": -3
     }
    },
    {
     "id": "advise",
     "fx": {
      "E": -1,
      "S": 0,
      "C": 2
     }
    },
    {
     "id": "fast",
     "fx": {
      "E": -3,
      "S": 2,
      "Pr": 1,
      "C": 2,
      "chen": 1,
      "prog": -1
     },
     "need": "急性子"
    }
   ]
  },
  {
   "id": "norms",
   "opts": [
    {
     "id": "lead",
     "fx": {
      "E": -7,
      "S": 1,
      "Pr": 1,
      "C": 2,
      "lin": 2
     }
    },
    {
     "id": "opine",
     "fx": {
      "E": -1,
      "S": 0,
      "C": 1,
      "lin": 1
     }
    },
    {
     "id": "full",
     "fx": {
      "E": -10,
      "S": 1,
      "Pr": 2,
      "C": 2,
      "lin": 2,
      "zhou": 1
     },
     "need": "细节控"
    }
   ]
  },
  {
   "id": "mentor",
   "opts": [
    {
     "id": "deep",
     "fx": {
      "E": -6,
      "S": 0,
      "Pr": 2,
      "zhou": 2
     }
    },
    {
     "id": "quick",
     "fx": {
      "E": -1,
      "S": 0,
      "Pr": 1,
      "zhou": 1
     }
    },
    {
     "id": "ask_all",
     "fx": {
      "E": -4,
      "S": 0,
      "Pr": 2,
      "zhou": 1,
      "lin": 1
     },
     "need": "结果导向"
    }
   ]
  },
  {
   "id": "hack",
   "opts": [
    {
     "id": "join",
     "fx": {
      "E": -7,
      "S": 1,
      "Pr": 1,
      "C": 2
     },
     "risk": {
      "p": 0.5,
      "good": {
       "Pr": 2,
       "lin": 1
      },
      "bad": {
       "S": 3
      }
     }
    },
    {
     "id": "watch",
     "fx": {
      "E": -1,
      "S": 0,
      "C": 1
     }
    },
    {
     "id": "lucky_team",
     "fx": {
      "E": -5,
      "S": 1,
      "Pr": 1,
      "C": 2,
      "chen": 1
     },
     "need": "运气不错"
    }
   ]
  }
 ]
};

export const JOY_POOL = [
 {
  "id": "soy",
  "cat": "同事",
  "fx": {
   "E": 2
  }
 },
 {
  "id": "tester_thanks",
  "cat": "同事",
  "fx": {
   "S": -2
  }
 },
 {
  "id": "newbie_thanks",
  "cat": "同事",
  "fx": {
   "C": 1
  },
  "cond": "newbie"
 },
 {
  "id": "milktea",
  "cat": "同事",
  "fx": {
   "S": -2
  }
 },
 {
  "id": "lin_stable",
  "cat": "同事",
  "fx": {
   "lin": 1
  },
  "cond": "launch"
 },
 {
  "id": "chen_reuse",
  "cat": "同事",
  "fx": {
   "chen": 1
  },
  "cond": "chen_ok"
 },
 {
  "id": "canteen",
  "cat": "生活",
  "fx": {
   "E": 2
  }
 },
 {
  "id": "sunset",
  "cat": "生活",
  "fx": {
   "S": -2
  }
 },
 {
  "id": "pothos",
  "cat": "生活",
  "fx": {
   "S": -1
  }
 },
 {
  "id": "metro_seat",
  "cat": "生活",
  "fx": {
   "E": 2
  }
 },
 {
  "id": "old_code",
  "cat": "成长",
  "fx": {
   "Pr": 1
  },
  "cond": "w6"
 },
 {
  "id": "idea_adopted",
  "cat": "成长",
  "fx": {
   "C": 1
  },
  "cond": "w4"
 }
];

export const STORY_POOL = [
 {
  "id": "zhou_rollback",
  "who": "zhou",
  "fx": {
   "Pr": 1
  }
 },
 {
  "id": "zhou_lunch",
  "who": "zhou",
  "fx": {
   "S": -2
  }
 },
 {
  "id": "lin_schedule",
  "who": "lin",
  "fx": {
   "lin": 1
  }
 },
 {
  "id": "chen_help",
  "who": "chen",
  "chen": "help",
  "fx": {
   "chen": 1
  }
 },
 {
  "id": "chen_steal",
  "who": "chen",
  "chen": "steal",
  "fx": {
   "S": -1
  }
 },
 {
  "id": "chen_none",
  "who": "chen",
  "chen_any": true,
  "fx": {
   "C": 1
  }
 },
 {
  "id": "help_record",
  "who": "zhou",
  "fx": {
   "E": 2
  }
 }
];
