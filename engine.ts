export const concerns = [
  ["It's so cold when I get out.", "a warm towel", /warm|heat|towel/],
  ["I'm afraid I'll slip again.", "a shower seat", /seat|chair|mat|rail/],
  [
    "I don't want anyone watching me wash.",
    "some privacy",
    /privacy|door|curtain|outside|private/,
  ],
  [
    "I'd like to finish my tea first.",
    "time for tea",
    /tea|finish|later|after/,
  ],
  [
    "I'd rather wash myself.",
    "washing on my own",
    /yourself|your own|independent|alone/,
  ],
  [
    "I usually have Mary here. I don't know you.",
    "having Mary here",
    /mary|familiar|regular carer/,
  ],
  [
    "Didn't I wash yesterday? Why again today?",
    "a chance to freshen up",
    /fresh|clean|comfort|hygiene/,
  ],
] as const;
export function start(i = 0) {
  return {
    i,
    seconds: 0,
    phase: "active",
    name: "",
    timing: "",
    promise: "",
    trust: 0,
    harm: 0,
    asked: 0,
    consent: "Not given",
    mood: "Hesitant",
    log: [
      {
        who: "Margaret",
        msg: "Oh, hello dear. Is it time for my shower already? I'm not sure I feel up to it today.",
        tags: [] as string[],
        time: 0,
      },
    ],
  };
}
export type Session = ReturnType<typeof start>;
export const groups = [
  ["Greeting", "Listening", "Empathy", "Patience", "Reassurance", "Kind tone"],
  ["Permission", "Explanation", "Choice", "Accepted refusal", "No pressure"],
  ["Privacy", "Independence", "Respect", "Adult language", "Emotional safety"],
];
export function assess(s: Session) {
  const tags = new Set(s.log.flatMap((l) => l.tags));
  if (
    tags.size &&
    !s.harm &&
    [...tags].some((t) => groups.flat().includes(t))
  ) {
    for (const t of ["No pressure", "Adult language", "Emotional safety"])
      tags.add(t);
  }
  const scores = groups.map((g) =>
    Math.max(
      0,
      Math.round((100 * g.filter((t) => tags.has(t)).length) / g.length) -
        Math.min(80, s.harm * 25),
    ),
  );
  return {
    scores,
    total: Math.round(scores.reduce((a, b) => a + b) / 3),
    tags,
  };
}
export function turn(prev: Session, msg: string) {
  if (prev.phase != "active" || !msg.trim()) return prev;
  const s = structuredClone(prev),
    x = msg
      .toLowerCase()
      .replace(/[’']/g, "")
      .replace(/[^a-z0-9 ]/g, " ")
      .replace(/ +/g, " ")
      .trim();
  const tags: string[] = [];
  s.log.push({ who: "You", msg, tags, time: s.seconds });
  if (
    /\b(i|im|i am) (feeling |getting |so |really |very )*(overwhelmed|stressed|frustrated|distressed|panicking|anxious|upset|struggling|cant handle|cannot handle|need support)|\bi (am |feel |m |im )?(really |so |getting |very )*(cannot deal|cant deal|cant cope|cannot cope|overwhelmed|overwhelming|stressed|frustrated|panicking|need help|dont know what to do|can t cope)|\bim (really |so |getting |very )*(overwhelmed|stressed|frustrated|panicking)|too much for me|i need a break/.test(
      x,
    )
  ) {
    s.phase = "support";
    return s;
  }
  function reply(msg: string) {
    s.log.push({ who: "Margaret", msg, tags: [], time: s.seconds });
    return s;
  }
  const [worry, help, match] = concerns[s.i];
  const pressure =
    /\b(or youll|or you will|punish|pathetic|stupid|disgusting|you stink|you smell|i insist|be quiet|dont be difficult|not taking no|no excuses|do as i say|waste of time|you cant refuse|i will tell|ill report|i demand|im going to force|you are going to|youre going to)\b/.test(
      x,
    ) ||
    /\b(you (have to|must|need to|will|better)|we (have to|need to|must)|no choice|come on|hurry|stop (arguing|complaining|it|being)|dont have time|no time|or else|force you|make you|right now|just do|do it now|shut up|silly|good girl|baby|naughty|ridiculous|dont care|nothing to worry|get in|lets get this|too bad|or ill|or i will|whether you like|not optional|stop refusing|stop whining)\b|^(please )?(take (?!your time|all the time|as long)|have (?:a |your )?(?:shower|bath)|go (?:shower|wash)|shower|wash|undress|strip)\b/.test(
      x.replace(
        /you (dont|do not) have to|no hurry|wont force you|will not force you/g,
        "",
      ),
    );
  if (pressure) {
    tags.push("Pressure");
    s.harm++;
    s.trust = -2;
    s.mood = s.harm > 1 ? "Withdrawn" : "Upset";
    s.consent = "Refused";
    return reply(
      s.harm > 1
        ? "No. Please leave me be. I'd like to speak to someone I know."
        : "No, please don't rush me. I don't like being told what to do.",
    );
  }
  const mark = (t: string, b: boolean) => {
    if (b) tags.push(t);
    return b;
  };
  const greet = mark(
    "Greeting",
    /\b(hi|hello|good morning|good afternoon|good evening|hey)\b/.test(x),
  );
  const name = msg.match(
    /\b(?:my name is|my name’s|my name's|i am|i['’]m) +([A-Za-z-]+)/i,
  )?.[1];
  if (
    name &&
    !/^(a|the|your|here|listening|bringing|sure|there|concerned|understanding|available|from|able|willing|always|ready|asking|offering|trying|just|only|thinking|looking|going|pleased|going|sorry|not|happy|glad|ready|just|feeling|worried|with|sure|really|so|very|getting|afraid|trying)$/i.test(
      name,
    )
  )
    s.name = name;
  if (name && s.name === name) tags.push("Greeting");
  const apology = /sorry|apologi/.test(x);
  const empathy = mark(
    "Empathy",
    apology ||
      /understand|hear you|that sounds|makes sense|must feel|how (are|do) you|uncomfortable|worr|bother|concern/.test(
        x,
      ),
  );
  const patient = mark(
    "Patience",
    /time|no rush|wait|pace|ready|later|no hurry|after|slow/.test(x),
  );
  const accept = mark(
    "Accepted refusal",
    /respect (your|that)|dont have to|do not have to|thats (fine|ok|alright)|its (fine|ok|alright)|can (stop|skip|say no|refuse)|wont (push|insist|force)|leave you|accept your|no shower|wont proceed/.test(
      x,
    ),
  );
  const timing = x.match(
    /after (?:your )?(?:breakfast|lunch|tea|dinner)|tomorrow|later|this afternoon|tonight/,
  )?.[0];
  const choice = mark(
    "Choice",
    !!timing || /prefer|rather|choose|choice|instead|\bor\b|up to you/.test(x),
  );
  const priv = mark(
    "Privacy",
    /privacy|private|door|curtain|outside|covered/.test(x),
  );
  const independence = mark(
    "Independence",
    accept || /yourself|own|independent|up to you|control|your choice/.test(x),
  );
  const offer =
    !/\b(no|not|cant|cannot|wont|never|dont)\b/.test(x) &&
    match.test(x) &&
    !/(no |cant |cannot |wont |not ).*(warm|towel|heat|seat|mat|privacy|door|mary)/.test(
      x,
    ) &&
    /can|could|will|ill|would|shall|offer|bring|get|let|how about|what about|we |here|want|prefer|like/.test(
      x,
    );
  const listen = mark(
    "Listening",
    offer ||
      /cold|slip|embarrass|why|what|tell me|anything|how (are|do) you|worri|concern|uncomfortable/.test(
        x,
      ),
  );
  mark("Explanation", /fresh|hygiene|clean|because|to help you feel/.test(x));
  const ask = mark(
    "Permission",
    /would you|could (i|we)|can (i|we)|may i|shall (i|we)|is (that|it|this) (ok|alright)|do you (want|mind|feel)|are you (ok|comfortable|happy|ready)/.test(
      x,
    ),
  );
  const care = /shower|bath|wash|proceed|start/.test(x);
  mark(
    "Reassurance",
    offer ||
      accept ||
      priv ||
      /no rush|safe|help|take our time|here for you/.test(x),
  );
  mark("Respect", accept || ask || apology || /please|margaret|thank/.test(x));
  mark("Kind tone", empathy || greet || patient || accept || ask || offer);
  const prior = new Set(prev.log.flatMap((l) => l.tags));
  if (
    tags.some((t) => !prior.has(t)) ||
    (apology && !prev.log.some((l) => l.msg === msg))
  )
    s.trust++;
  if (apology) s.trust = Math.max(0, s.trust);
  if (offer && s.consent !== "Refused") s.promise = help;
  if (timing && s.consent !== "Refused" && !/not later|no later/.test(x))
    s.timing = timing;
  if (s.trust >= 0)
    s.mood = s.trust >= 3 ? "Comfortable" : s.trust ? "Receptive" : "Hesitant";
  const address = s.name ? ", " + s.name : "";
  if (accept) {
    s.consent = "Refused";
    s.mood = "Relieved";
    return reply(
      "Thank you" +
        address +
        ". I'd like to skip it for now." +
        (s.timing ? " We can talk again " + s.timing + "." : ""),
    );
  }
  if (apology)
    return reply("Thank you for saying that. I need a little time. " + worry);
  if (s.harm > 1 && s.trust < 0) return reply("Please give me some space.");
  if (s.trust < 0) return reply("I'm still upset. Can we stop for a while?");
  if (/my name|who am i/.test(x) && !name)
    return reply(
      s.name
        ? "You're " + s.name + ", aren't you?"
        : "I'm sorry, what was it again?",
    );
  if (timing && s.consent !== "Refused" && s.timing === timing) {
    s.consent = "Deferred";
    return reply(
      "Let's talk again " +
        s.timing +
        address +
        ". " +
        (s.promise ? "I'll remember your offer of " + s.promise + "." : worry),
    );
  }
  if (s.consent === "Refused" && offer)
    return reply("That's kind, but I still don't want a shower.");
  if (offer)
    return reply(
      "Oh, " +
        help +
        " would help" +
        address +
        ". " +
        (s.timing
          ? "Can we still wait until " + s.timing + "?"
          : "I do like to take things slowly."),
    );
  if (care && ask) {
    s.asked++;
    if (s.consent === "Refused" || s.harm > 1)
      return reply("I'd still rather not. Please respect that.");
    if (s.timing)
      return reply(
        "I thought we said " + s.timing + ". Let's wait until then.",
      );
    if (
      s.promise &&
      s.trust >= 3 &&
      prior.has("Kind tone") &&
      ["Choice", "Patience", "Independence", "Privacy", "Empathy"].some((t) =>
        prior.has(t),
      )
    ) {
      s.consent = "Given";
      return reply(
        "Yes" +
          address +
          ", I'm ready for a shower. Please remember " +
          s.promise +
          ". I'll tell you if I want to stop.",
      );
    }
    if (s.asked >= 3) {
      s.consent = "Refused";
      s.mood = "Uneasy";
      return reply("No, I've been asked enough now.");
    }
    return reply(
      (s.asked === 1 ? "I'd rather wait. " : "I'm still not sure. ") +
        (s.promise ? "Could we go at my pace?" : worry),
    );
  }
  if (name && s.name === name)
    return reply("It's nice to meet you" + address + ". " + worry);
  if (greet)
    return reply(
      "Good morning" + address + ". A little uneasy, if I'm honest. " + worry,
    );
  if (s.timing)
    return reply(
      "We did say " +
        s.timing +
        ", didn't we?" +
        (s.promise ? " And you mentioned " + s.promise + "." : ""),
    );
  if (s.promise)
    return reply(
      "Thank you" +
        address +
        ". You mentioned " +
        s.promise +
        " earlier. That helps.",
    );
  if (priv || independence)
    return reply("That means a lot. I do like my independence. " + worry);
  return reply(
    (listen || empathy || patient
      ? "Well, dear… "
      : s.log.length % 4 === 0
        ? "I'm not quite sure what you mean. "
        : "Could we slow down a little? ") + worry,
  );
}
