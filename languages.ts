import { start, turn, type Session } from "./engine.ts";
export const locales = {
  "en-US": "English · US",
  "en-IN": "English · India",
  "en-GB": "English · UK",
  "hi-IN": "हिन्दी · भारत",
};
export type Locale = keyof typeof locales;
export const hindiPreview = "नमस्ते। मैं मार्गरेट हूँ। क्या आप मेरी आवाज़ सुन पा रहे हैं?";
export const hindiOpening =
  "नमस्ते। क्या अभी नहाने का समय हो गया? आज मेरा मन नहीं है।";
export function begin(i: number, locale: Locale) {
  const s = start(i);
  if (locale === "hi-IN") s.log[0].msg = hindiOpening;
  return s;
}
// Hindi practice has a bounded phrase vocabulary. Map recognised acts into
// the same policy as English, then restore the original transcript.
export const concernsHi = [
  [
    "नहाने के बाद मुझे बहुत ठंड लगती है।",
    "गरम तौलिया",
    /तौलि|तौली|गरम|गर्म/,
    "a warm towel",
  ],
  ["मुझे डर है कि मैं फिसल जाऊँगी।", "नहाने की कुर्सी", /कुर्सी|चटाई/, "a shower seat"],
  [
    "किसी के सामने नहाने में झिझक होती है।",
    "थोड़ी निजता",
    /दरवा|पर्दा|बाहर|निजता/,
    "privacy",
  ],
  [
    "मैं पहले अपनी चाय खत्म करना चाहती हूँ।",
    "चाय के लिए समय",
    /चाय/,
    "time to finish tea",
  ],
  [
    "मैं खुद नहाना चाहती हूँ।",
    "खुद नहाने का मौका",
    /खुद|स्वयं|अपने आप/,
    "washing by yourself",
  ],
  ["मुझे मैरी की आदत है। क्या वो आ सकती हैं?", "मैरी का साथ", /मैरी|मेरी को/, "Mary"],
  [
    "क्या मैं कल ही नहीं नहाई थी?",
    "ताज़गी",
    /ताज़|ताज|साफ/,
    "a chance to freshen up",
  ],
] as const;
export function respond(prev: Session, raw: string, locale: Locale) {
  if (locale !== "hi-IN" || !raw.trim() || prev.phase !== "active")
    return turn(prev, raw);
  // Preserve English safety overrides in mixed-language practice.
  const safety = turn(prev, raw);
  if (safety.phase === "support") return safety;
  const [concern, help, pattern, offer] = concernsHi[prev.i];
  const name = raw.match(/मेरा नाम\s+([\p{L}\p{M}]+)/u)?.[1];
  const distress =
    /मुझे (बहुत )?(तनाव|घबराहट|मदद चाहिए)|मैं .*परेशान|मुझसे नहीं|समझ नहीं आ रहा|मैं .*तनाव|मैं घबरा|मैं थक|ब्रेक चाहिए|i feel stressed/i.test(
      raw,
    );
  const unhurried =
    /जल्दी (करने |की )?(की )?(कोई )?(जरूरत|ज़रूरत|आवश्यकता) नहीं|जल्दी मत कर/.test(raw);
  const pressure =
    safety.harm > prev.harm ||
    (!unhurried &&
      /जल्दी (कर|चल|नहा|कीजिए)|अभी नहाओ|अभी नहाइए|नहाना (ही )?(होगा|पड़ेगा|पड़ेगा)|चुप रह|बहस मत|जबरदस्ती कर|कोई चारा नहीं|you must/i.test(
        raw,
      ));
  const acts: string[] = [];
  const add = (ok: boolean, act: string) => {
    if (ok) acts.push(act);
  };
  add(/नमस्ते|नमस्कार|सुप्रभात|हैलो|हेलो/.test(raw) || !!name, "hello");
  add(/कैसी|कैसे|समझता|समझती|चिंता|परेशानी|दिक्कत/.test(raw), "I understand");
  add(
    unhurried || /आराम से|जल्दी नहीं|जल्दी की|समय ले|धीरे/.test(raw),
    "take your time",
  );
  add(/माफ|माफ़|सॉरी/.test(raw), "sorry");
  add(
    /आपकी मर्ज|फैसले का सम्मान|कोई बात नहीं|रुक जाते|मना कर|ज़रूरी नहीं|जरूरी नहीं/.test(
      raw,
    ),
    "I respect your decision",
  );
  add(/नाश्ते के बाद/.test(raw), "after breakfast");
  add(/बाद में/.test(raw), "later");
  add(/बाहर|पर्दा|दरवा|निजता/.test(raw), "privacy");
  add(/खुद|अपने आप/.test(raw), "yourself");
  add(/ठंड|फिसल|क्यों|क्या हुआ/.test(raw), "what worries you");
  const assistance =
    pattern.test(raw) &&
    !/नहीं|मत /.test(raw) &&
    /लाऊ|लाना|ला दू|दू|दे|कर|रख|बुला|चाह|चाहिए|ले|सकत|है|हूँ|हूं/.test(raw);
  add(assistance, "would you prefer " + offer);
  const request =
    /नहा|स्नान|शावर/.test(raw) &&
    /क्या|चाहें|पसंद|तैयार|चाहती/.test(raw) &&
    !/नहीं|क्यों|मत |डर|दिक्कत|परेशानी/.test(raw);
  add(request && !assistance, "would you like a shower");
  const askName = /मेरा नाम (क्या|याद)/.test(raw);
  const recall = /याद|क्या तय|क्या कहा/.test(raw);
  const cue = distress
    ? "I feel stressed"
    : pressure
      ? "You have to shower now"
      : acts.join(" ") || "unclear";
  const s = turn(prev, cue);
  const learner = s.log[prev.log.length];
  learner.msg = raw;
  if (s.phase === "support") return s;
  if (name && !askName && !pressure) s.name = name;
  const tagged = (t: string) => learner.tags.includes(t);
  const address = s.name ? ", " + s.name : "";
  const timing = s.timing === "after breakfast" ? "नाश्ते के बाद" : "बाद में";
  const choose = (a: string, b: string) => (prev.log.at(-1)?.msg === a ? b : a);
  let line = choose(
    "माफ़ कीजिए, मुझे समझ नहीं आया। क्या आप फिर से कहेंगे?",
    "आपका क्या मतलब है?",
  );
  if (pressure)
    line =
      s.harm > 1
        ? "कृपया मुझे कुछ देर अकेला छोड़ दीजिए।"
        : "नहीं, मुझे जल्दी करना अच्छा नहीं लगता।";
  else if (tagged("Accepted refusal"))
    line = choose(
      "धन्यवाद" + address + "। अच्छा लगा कि आपने मेरी बात मानी।",
      "अब मैं थोड़ी देर आराम करूँगी।",
    );
  else if (acts.includes("sorry")) line = "कोई बात नहीं। मुझे थोड़ा समय चाहिए।";
  else if (/आपका नाम|आप कौन/.test(raw)) line = "मेरा नाम मार्गरेट है।";
  else if (/आपकी उम्र|कितने साल|कितनी उम्र/.test(raw)) line = "मैं बयासी साल की हूँ।";
  else if (askName)
    line = s.name
      ? "आपका नाम " + s.name + " है, है ना?"
      : "आप अपना नाम दोबारा बताएँगे?";
  else if (recall && (s.timing || s.promise))
    line =
      (s.promise ? "आपने " + help + " की बात की थी।" : "") +
      (s.timing
        ? (s.promise ? " " : "") + "हम " + timing + " फिर बात करेंगे।"
        : "");
  else if (/^(ठीक है|अच्छा|जी ठीक है|ओके|हां|हाँ)[।.! ]*$/.test(raw))
    line = "अच्छा, धन्यवाद।";
  else if (s.consent === "Refused" && (request || assistance))
    line = choose("अभी नहीं। कृपया मेरी बात मानिए।", "मैं अभी नहाना नहीं चाहती।");
  else if (
    (acts.includes("after breakfast") || acts.includes("later")) &&
    s.timing
  )
    line = "ठीक है, हम " + timing + " फिर से बात करेंगे।";
  else if (assistance && s.promise)
    line = choose(
      "धन्यवाद" + address + "। " + help + " मिलने से मुझे अच्छा लगेगा।",
      "हाँ, आपने पहले भी इसका ज़िक्र किया था।",
    );
  else if (request && s.consent === "Given")
    line = choose(
      "हाँ" + address + "। मैं तैयार हूँ। हम धीरे चलेंगे।",
      "ठीक है। अगर रुकना होगा तो मैं बताऊँगी।",
    );
  else if (request && s.timing) line = "हमने " + timing + " बात करने को कहा था।";
  else if (tagged("Greeting")) line = "नमस्ते" + address + "। " + concern;
  else if (tagged("Patience")) line = "अच्छा लगा कि आप मुझे समय दे रहे हैं।";
  else if (tagged("Empathy") && s.mood === "Relieved")
    line = "अब मैं बेहतर महसूस कर रही हूँ।";
  else if (request || tagged("Listening") || tagged("Empathy"))
    line = choose(concern, "शायद " + help + " मिलने से मुझे अच्छा लगे।");
  else if (tagged("Privacy") || tagged("Independence"))
    line = "मैं खुद जितना कर सकूँ, उतना करना चाहूँगी।";
  s.log.at(-1)!.msg = line;
  return s;
}
