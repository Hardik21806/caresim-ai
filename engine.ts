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
  // Prefer an unused reply for this intent. Once exhausted, reuse the oldest.
  // Deriving recency from the transcript also works for restored sessions.
  const recent = prev.log.filter((l) => l.who === "Margaret").map((l) => l.msg);
  function reply(...options: string[]) {
    const msg = options.reduce((best, next) =>
      recent.lastIndexOf(next) < recent.lastIndexOf(best) ? next : best,
    );
    s.log.push({ who: "Margaret", msg, tags: [], time: s.seconds });
    return s;
  }
  const [worry, help, match] = concerns[s.i];
  const details = [
    "It's the walk back to my chair in a damp towel. I get the shivers.",
    "My feet don't feel steady on the wet floor.",
    "I feel exposed when someone stands there watching me.",
    "My tea goes cold so quickly. I was looking forward to it.",
    "I've always done my own washing. I'd like to keep doing what I can.",
    "Mary knows my routine. It's hard to ask someone new for help.",
    "The days run together sometimes. I thought I'd already washed.",
  ][s.i];
  const concernLine = recent.at(-1)?.includes(worry) ? details : worry;
  const checkIn =
    /\b(how are you|how do you feel|are you (ok|okay|alright|feeling)|feeling better|how are things)\b/.test(
      x,
    );
  const care = /\b(shower|bath|wash|proceed|start)\b/.test(x);
  const declined = s.consent === "Refused";
  const quick = /\b(quick|fast|just a minute)\b/.test(x);
  const proposing =
    care &&
    /\b(lets|shall we|would you like|can we|how about|ready for|time for|go for|want to|should we)\b/.test(
      x,
    );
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
    if (s.harm > 1)
      return reply(
        "No. Please leave me be. I'd like to speak to someone I know.",
        "I've said no. Please give me some space.",
        "Please stop asking. I'd like someone else to sit with me.",
      );
    return reply(
      "No, please don't rush me. I don't like being told what to do.",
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
  const reassurance =
    /\b(no worries|no problem|no rush|no hurry|take your time|we can wait)\b/.test(
      x,
    );
  const empathy = mark(
    "Empathy",
    apology ||
      (!reassurance &&
        /understand|hear you|that sounds|makes sense|must feel|how (are|do) you|uncomfortable|worr|bother|concern/.test(
          x,
        )),
  );
  const patient = mark(
    "Patience",
    /time|no rush|wait|pace|ready|later|no hurry|after|slow/.test(x),
  );
  const acknowledgment =
    /^(?:(?:ok(?:ay)?|alright|sure|fine|of course|i understand|no worries|no problem|thats alright|thats fine|thank you|thanks|fair enough|no rush|take your time|we can wait|lets wait|then|margaret|dear|its okay|thats okay|thats ok)(?: |$))+$/.test(
      x,
    );
  const accept = mark(
    "Accepted refusal",
    !proposing &&
      ((declined && acknowledgment) ||
        /respect (your|that)|dont have to|do not have to|thats (fine|ok|alright)|its (fine|ok|alright)|can (stop|skip|say no|refuse)|wont (push|insist|force)|leave you|accept your|no shower|wont proceed/.test(
          x,
        )),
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
      (!reassurance &&
        /cold|slip|embarrass|why|what (can i do|would help|do you need|is wrong|bothers)|whats wrong|tell me|anything|how (are|do) you|worri|concern|uncomfortable/.test(
          x,
        )),
  );
  mark("Explanation", /fresh|hygiene|clean|because|to help you feel/.test(x));
  const ask = mark(
    "Permission",
    !/^how (do you feel|are you feeling)/.test(x) &&
      /would you|could (i|we)|can (i|we)|may i|shall (i|we)|is (that|it|this) (ok|alright)|do you (want|mind|feel)|are you (ok|comfortable|happy|ready)/.test(
        x,
      ),
  );

  mark(
    "Reassurance",
    offer ||
      accept ||
      priv ||
      reassurance ||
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
  const address = s.name
    ? ", " + s.name[0].toUpperCase() + s.name.slice(1)
    : "";
  if (accept) {
    s.consent = "Refused";
    s.trust = Math.max(0, s.trust);
    s.mood = "Relieved";
    if (/wait|some time|later/.test(x))
      return reply(
        "Thank you" + address + ". A little quiet time would be lovely.",
        "I'd like that. I'll let you know when I feel ready to talk.",
        "Let's leave it for today. I appreciate you listening.",
      );
    return reply(
      "Thank you" + address + ". It's a relief to know we can leave it there.",
      "I'm glad you understand. I'd like to rest a little now.",
      "That takes a weight off my mind. Thank you for listening.",
      "I'll let you know if I need anything else.",
    );
  }
  if (apology)
    return reply(
      "Thank you for saying that. I need a little time. " + concernLine,
      "I appreciate that" + address + ". It helps when you slow down.",
      "It's all right. Let's take a moment.",
    );
  if (/my name|who am i/.test(x) && !name)
    return s.name
      ? reply(
          "You're " + s.name + ", aren't you?",
          "I remember you, " + s.name + ".",
          "You said your name was " + s.name + ".",
        )
      : reply(
          "I'm sorry, what was it again?",
          "Would you remind me of your name?",
        );
  if (/your name|who are you/.test(x))
    return reply("I'm Margaret, dear.", "You can call me Margaret.");
  if (/\b(bye|goodbye|see you|ill leave|ill let you rest)\b/.test(x))
    return reply(
      "Goodbye" + address + ". Thank you for stopping by.",
      "Take care, dear.",
      "See you another time.",
    );
  const reason =
    /\b(why|what worries|whats wrong|what bothers|tell me more|whats bothering|what makes|what are you afraid|what is worrying|what concerns)\b/.test(
      x,
    );
  if (reason && (!proposing || /why (dont|do not|wouldnt|cant)/.test(x))) {
    if (/upset|angry|mad|annoyed/.test(x) && s.harm)
      return reply(
        "I felt rushed. I need to know I can say no.",
        "I didn't feel heard when I asked to stop.",
      );
    return reply(details, worry, "What might help is " + help + ".");
  }
  if (declined && (proposing || (care && ask && !offer) || (care && quick))) {
    s.asked++;
    s.mood = s.harm > 1 ? "Withdrawn" : "Uneasy";
    return reply(
      quick
        ? "Even a quick shower feels like too much. I'd like to wait."
        : "No, I'd still like to leave the shower for now.",
      "I've already said no. Could we talk about something else?",
      "Please leave the shower for another day. I'll let you know if I change my mind.",
    );
  }
  if (checkIn && (!care || /^how (do you feel|are you feeling)/.test(x))) {
    if (prev.mood === "Relieved" || (declined && s.trust >= 0)) {
      s.mood = "Relieved";
      return reply(
        "I'm feeling calmer now, thank you for asking.",
        "A little tired, but it's nice to sit and chat.",
        "I'm all right now. It helps to have a little time.",
      );
    }
    if (declined)
      return reply(
        "I'm a little shaken. I'd like a moment to myself.",
        "I need some time to settle, dear.",
      );
    if (s.promise)
      return reply(
        "I feel better knowing you've thought about " + s.promise + ".",
        "I'm a bit more at ease now, thank you.",
      );
    return reply(
      "A bit nervous, to be honest. " + concernLine,
      "I'm taking things slowly this morning.",
      "I could do with a little reassurance.",
    );
  }
  if (
    !care &&
    /\b(tea|coffee|water|drink)\b/.test(x) &&
    !/after|finish|instead/.test(x)
  )
    return reply(
      /water/.test(x)
        ? "A glass of water would be nice, thank you."
        : "I'd love a cup of tea. Just a little milk, please.",
      "Could you put it on the table beside me?",
      "Thank you. I'll sip it slowly.",
    );
  if (
    /what (did (we|you|i)|was the plan)|when (did we|will we|are we|should we)|remember|agreed/.test(
      x,
    ) &&
    (s.promise || s.timing)
  ) {
    const plan = [s.timing ? "another chat " + s.timing : "", s.promise]
      .filter(Boolean)
      .join(" and ");
    return reply(
      "We talked about " + plan + ".",
      "I remember you mentioning " + plan + ", dear.",
      "I think it was " + plan + ".",
    );
  }
  if (declined) {
    if (
      /how can i help|what (can i do|would help|do you need|would you like)/.test(
        x,
      )
    )
      return reply(
        "Could you sit with me for a minute?",
        "I'd like a little peace and quiet, please.",
        "Just give me a chance to rest.",
      );
    if (offer)
      return reply(
        "That's kind of you to offer " +
          help +
          ". I'd still like to skip the shower.",
        "I appreciate the offer. Let's leave the shower for now.",
      );
    if (patient || empathy || priv || independence)
      return reply(
        "I appreciate that. I'd like a little time to myself.",
        "Thank you for listening" + address + ". Let's leave it there.",
        "It helps to know it's my choice.",
      );
    if (care)
      return reply(
        "I'd rather leave the shower for another day.",
        "No, thank you. Let's talk about something else.",
      );
    if (s.trust < 0)
      return reply(
        "Can you give me a little space?",
        "I need a quiet moment before we talk.",
        "Could we sit quietly for a bit?",
      );
  }
  if (acknowledgment && !patient)
    return reply(
      s.timing
        ? "All right, I'll see you " + s.timing + "."
        : s.promise
          ? "I'm glad we've sorted that out."
          : "Thank you for understanding" + address + ".",
      "All right, dear.",
      "I'll let you know if I need anything.",
    );
  if (timing && s.consent !== "Refused" && s.timing === timing) {
    s.consent = "Deferred";
    if (prev.timing === timing)
      return reply(
        "Yes, let's keep it for " + timing + ".",
        "That suits me. Come back " + timing + ".",
        "I'll see you " + timing + ", then.",
      );
    return reply(
      "Let's talk again " +
        s.timing +
        address +
        ". " +
        (s.promise
          ? "I'll remember your offer of " + s.promise + "."
          : concernLine),
    );
  }

  if (offer && prev.promise === help)
    return reply(
      "Yes, " + help + " would still be lovely, thank you.",
      "I remember you offering " + help + ". That's very thoughtful.",
      "Just the one offer is enough, dear. Thank you.",
    );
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
  if (proposing && !ask)
    return reply(
      "Could you ask me first? " + concernLine,
      "I'd like to decide for myself, please.",
    );
  if (care && ask) {
    s.asked++;
    if (s.consent === "Given")
      return reply(
        "Yes, I'm ready. Let's go slowly.",
        "I haven't changed my mind. I'll tell you if I need to stop.",
        "I'm happy to start at my own pace.",
      );
    if (s.timing)
      return reply(
        "I thought we said " + s.timing + ". Let's wait until then.",
        "Let's stick to our plan and talk " + s.timing + ".",
        "I'd prefer to wait until " + s.timing + ", please.",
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
        (s.promise ? "Could we go at my pace?" : concernLine),
    );
  }
  if (name && s.name === name)
    return reply(
      "It's nice to meet you" + address + ". " + concernLine,
      "I remember you" + address + ".",
      "Yes" + address + ", we met a moment ago.",
    );
  if (greet)
    return reply(
      "Good morning" +
        address +
        ". A little uneasy, if I'm honest. " +
        concernLine,
      "Hello again" + address + ". How are you today?",
      "It's nice to have company this morning.",
    );
  if (priv || independence)
    return reply(
      "That means a lot. I do like my independence.",
      "I'd like to do as much as I can myself.",
      "Please wait outside until I call you.",
    );
  if (patient)
    return reply(
      "Thank you. I feel better when there's no hurry.",
      "Could we sit for a moment first?",
      "It helps to go at my own pace.",
    );
  if (
    /how can i help|what (can i do|would help|do you need|would you like)/.test(
      x,
    )
  )
    return reply(
      "I think " + help + " would make a difference.",
      "Could we arrange " + help + "?",
      details,
    );
  if (listen || empathy)
    return reply(
      s.promise
        ? "You've already helped by offering " + s.promise + "."
        : details,
      "I think " + help + " would make a difference.",
      "It helps when you take the time to listen.",
    );
  return reply(
    "I'm not sure I followed that. What did you mean?",
    "Could you say that another way, dear?",
    "I'm a little lost. Are we still talking about my morning routine?",
  );
}
