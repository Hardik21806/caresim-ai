import { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  HeartPulse,
  Timer,
  Pause,
  Square,
  MessagesSquare,
  Volume2,
  VolumeX,
  SlidersHorizontal,
  Mic,
  Send,
  ShieldCheck,
  HeartHandshake,
  ClipboardCheck,
  Lightbulb,
  AudioLines,
  Smile,
  LockKeyhole,
  RotateCcw,
  MessageCircle,
  HandHeart,
  Sun,
} from "lucide-react";
import { start, assess, groups, concerns, type Session } from "./engine.ts";
import "./style.css";
import { offline, micOnly, capture } from "./offline";
import { hindiClip } from "./hindiAudio";
import { hindiPreview } from "./languages.ts";
import { hindiVoices, loadHindi, voiceId } from "./voice.ts";
import { begin, respond, locales, type Locale } from "./languages.ts";
type Sample = { engine: number; voice?: number; recognition?: number };
function median(list: Sample[], key: keyof Sample) {
  const nums = list
    .flatMap((item) => (item[key] === undefined ? [] : [item[key]!]))
    .sort((a, b) => a - b);
  const mid = Math.floor(nums.length / 2);
  return nums.length
    ? ((nums[mid] + nums[nums.length - 1 - mid]) / 2).toFixed(
        key === "engine" ? 2 : 0,
      ) +
        " ms (" +
        nums.length +
        ")"
    : "No samples";
}
const clock = (t: number) =>
  [Math.floor(t / 60), t % 60].map((n) => String(n).padStart(2, "0")).join(":");
const Recognition =
  (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
const synth = window.speechSynthesis;
const key = "caresim-v1";
function load(): Session {
  try {
    return JSON.parse(sessionStorage.getItem(key) || "null") || start();
  } catch {
    return start();
  }
}
function App() {
  const [locale, language] = useState<Locale>(() => {
    try {
      const l = sessionStorage.getItem("care-language") as Locale;
      return Object.hasOwn(locales, l) ? l : "en-US";
    } catch {
      return "en-US";
    }
  });
  const [samples, measure] = useState<Sample[]>(() => {
    try {
      return JSON.parse(sessionStorage.getItem("care-times") || "[]");
    } catch {
      return [];
    }
  });
  useEffect(() => {
    try {
      sessionStorage.setItem("care-times", JSON.stringify(samples));
      sessionStorage.setItem("care-language", locale);
    } catch {}
  }, [samples, locale]);
  const hi = locale === "hi-IN";

  const [s, set] = useState(load),
    [text, type] = useState(""),
    [status, state] = useState("Ready"),
    [error, warn] = useState(""),
    [auto, toggle] = useState(true),
    [speed, rate] = useState(0.9),
    [volume, level] = useState(1),
    [settings, show] = useState(false);
  const [available, updateVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [preferred, selectVoice] = useState("");
  const loading = useRef<AbortController | null>(null);
  const chosen =
    available.find((v) => voiceId(v) === preferred) ??
    available.find((v) => v.localService);
  useEffect(() => {
    if (!synth || !hi) return;
    const update = () => updateVoices(hindiVoices(synth.getVoices()));
    synth.addEventListener("voiceschanged", update);
    update();
    return () => synth.removeEventListener("voiceschanged", update);
  }, [hi]);
  const clip = useRef<HTMLAudioElement | null>(null);
  const audio = useRef<SpeechSynthesisUtterance | null>(null),
    rec = useRef<any>(null),
    timer = useRef(0),
    chat = useRef<HTMLDivElement>(null);
  const active = s.phase === "active",
    done = s.phase === "done",
    thinking = status === "Thinking",
    listening = status === "Listening" || status === "Transcribing",
    speaking = status === "Speaking",
    count = s.log.filter((l) => l.who === "You").length;
  const { tags, scores, total } = assess(s);
  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(s));
    } catch {
      warn("Refresh recovery unavailable.");
    }
  }, [s]);
  useEffect(() => {
    if (active) {
      const id = setInterval(
        () => set((p) => ({ ...p, seconds: p.seconds + 1 })),
        1000,
      );
      return () => clearInterval(id);
    }
  }, [active]);
  useEffect(() => {
    if (chat.current) chat.current.scrollTop = chat.current.scrollHeight;
  }, [s.log, thinking, active]);
  function stop() {
    loading.current?.abort();
    loading.current = null;
    clearTimeout(timer.current);
    const mic = rec.current;
    rec.current = null;
    mic?.abort();
    audio.current = null;
    const current = clip.current;
    clip.current = null;
    current?.pause();
    synth?.cancel();
    state("Ready");
  }
  async function speak(msg: string, started?: number, index?: number) {
    stop();
    warn("");

    try {
      if (volume === 0) {
        show(true);
        warn("Volume is muted. Raise the volume to hear Margaret.");
        return;
      }
      state("Starting voice");
      const src = hi && !preferred ? hindiClip(msg) : null;
      if (src) {
        const player = new Audio(src);
        clip.current = player;
        player.volume = volume;
        player.defaultPlaybackRate = player.playbackRate = speed;
        const failed = () => {
          if (clip.current !== player) return;
          stop();
          warn(
            "Tap the speaker to replay Hindi audio, or choose a device voice in Voice settings.",
          );
        };
        player.onerror = failed;
        player.onended = () => {
          if (clip.current === player) stop();
        };
        player.onplaying = () => {
          if (clip.current !== player) return;
          clearTimeout(timer.current);
          state("Speaking");
          if (started !== undefined && index !== undefined) {
            const voice = performance.now() - started;
            measure((old) =>
              old.map((item, i) =>
                i === index && item.voice === undefined
                  ? { ...item, voice }
                  : item,
              ),
            );
          }
        };
        timer.current = window.setTimeout(failed, 10000);
        await player.play().catch(failed);
        return;
      }
      if (!synth) {
        stop();
        warn("Speech unavailable. Read the transcript below.");
        return;
      }
      const request = new AbortController();
      loading.current = request;
      let choices: SpeechSynthesisVoice[] = [];
      if (hi) {
        let list = hindiVoices(synth.getVoices());
        if (
          !list.some((v) => v.localService || voiceId(v) === preferred) &&
          (!list.length || !available.length)
        )
          list = await loadHindi(synth, request.signal);
        if (request.signal.aborted) return;
        updateVoices(list);
        const manual = list.find((v) => voiceId(v) === preferred);
        choices = manual ? [manual] : list.filter((v) => v.localService);
        if (!choices.length) {
          stop();
          show(true);
          warn(
            list.length
              ? "Only online Hindi voices are available. Choose one above, then tap Test voice."
              : "No Hindi voice found. Enable a Hindi voice on your device, then tap Test voice.",
          );
          return;
        }
      } else {
        const voices = synth
          .getVoices()
          .filter((v) => v.lang.startsWith("en") && v.localService);
        const match = voices.filter(
          (v) =>
            v.lang.replace("_", "-").toLowerCase() === locale.toLowerCase(),
        );
        const best =
          match.find((v) =>
            /Samantha|Fiona|Veena|Lekha|Neerja|Zira|female/i.test(v.name),
          ) ||
          match[0] ||
          voices.find((v) =>
            /Samantha|Karen|Serena|Victoria|Fiona|Moira|Zira|Tessa|female/i.test(
              v.name,
            ),
          ) ||
          voices[0];
        if (best) choices = [best];
      }
      const play = (attempt: number) => {
        if (request.signal.aborted) return;
        const u = new SpeechSynthesisUtterance(
          hi
            ? msg
                .normalize("NFC")
                .replace(/[?？।!]/g, ". ")
                .trim()
            : msg,
        );
        u.voice = choices[attempt] ?? null;
        u.lang = hi ? "hi-IN" : u.voice?.lang || locale;
        const fail = () => {
          if (audio.current !== u) return;
          if (hi && attempt + 1 < choices.length) {
            audio.current = null;
            clearTimeout(timer.current);
            synth.cancel();
            play(attempt + 1);
            return;
          }
          stop();
          if (hi) show(true);
          warn(
            hi
              ? "Hindi playback failed. Try a different Hindi voice or tap Test voice to retry."
              : "Voice unavailable. Try another browser or use text.",
          );
        };
        u.rate = speed;
        u.volume = volume;
        audio.current = u;
        state("Starting voice");
        let didStart = false;
        u.onstart = () => {
          didStart = true;
          if (audio.current !== u) return;
          clearTimeout(timer.current);
          timer.current = window.setTimeout(() => {
            if (audio.current === u) {
              stop();
              warn("Playback timed out.");
            }
          }, 60000);
          state("Speaking");
          if (started !== undefined && index !== undefined) {
            const voice = performance.now() - started;
            measure((old) =>
              old.map((item, i) => (i === index ? { ...item, voice } : item)),
            );
          }
        };
        u.onend = () => {
          if (hi && !didStart) return fail();
          if (audio.current === u) stop();
        };
        u.onerror = fail;
        timer.current = window.setTimeout(fail, 8000);
        try {
          if (synth.paused) synth.resume();
          synth.speak(u);
        } catch {
          fail();
        }
      };
      play(0);
    } catch {
      stop();
      warn("Unable to play audio.");
    }
  }
  function send(msg: string, recognition?: number) {
    if (!active || thinking || !msg.trim()) return;
    stop();
    warn("");
    type("");
    const started = performance.now();
    const next = respond(s, msg.trim(), locale);
    const engine = performance.now() - started;
    set((current) => ({ ...next, seconds: current.seconds }));
    if (next.phase === "active")
      measure((old) => [...old, { engine, recognition }]);
    if (next.phase !== "active") {
      show(false);
      return;
    }
    state("Thinking");
    timer.current = window.setTimeout(
      () =>
        auto
          ? speak(next.log.at(-1)!.msg, started, samples.length)
          : state("Ready"),
      250,
    );
  }
  function mic() {
    if (rec.current) {
      stop();
      return;
    }
    stop();
    warn("");
    if (offline) {
      const controller = new AbortController();
      rec.current = controller;
      state("Listening");

      timer.current = window.setTimeout(() => {
        if (rec.current === controller) {
          stop();
          warn("Listening timed out. Please try again.");
        }
      }, 25000);
      let ended = 0;
      capture(controller.signal, hi, () => {
        ended = performance.now();
        state("Transcribing");
      })
        .then((msg) => {
          if (controller.signal.aborted) return;
          stop();
          if (msg) send(msg, performance.now() - ended);
          else warn("No speech detected. Try again.");
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            stop();
            warn("Check microphone access and the local speech server.");
          }
        });
      return;
    }
    if (!Recognition)
      return warn("Speech recognition unavailable. Please type below.");
    try {
      const r = new Recognition();
      rec.current = r;
      r.lang = locale;
      let ended: number | undefined;
      r.onspeechend = () => {
        ended = performance.now();
      };
      state("Listening");
      r.onresult = (e: any) => {
        if (rec.current === r && e.results[0].isFinal) {
          const msg = e.results[0][0].transcript;
          stop();
          send(
            msg,
            ended === undefined ? undefined : performance.now() - ended,
          );
        }
      };
      r.onerror = (e: any) => {
        if (rec.current === r) {
          stop();
          warn(
            e.error === "not-allowed"
              ? "Microphone blocked. Allow access in site settings or type below."
              : "Speech input unavailable (" + e.error + "). Try typing.",
          );
        }
      };
      r.onend = () => {
        if (rec.current === r) {
          rec.current = null;
          clearTimeout(timer.current);
          state("Ready");
          warn(
            hi
              ? "आवाज़ समझ नहीं आई। फिर बोलें या टाइप करें।"
              : "No speech recognised. Try again or use keyboard dictation in the message box.",
          );
        }
      };
      timer.current = window.setTimeout(() => {
        if (rec.current === r) {
          stop();
          warn(
            "Listening timed out. Try again or use keyboard dictation in the message box.",
          );
        }
      }, 25000);
      r.start();
    } catch {
      stop();
      warn("Microphone unavailable. Please type below.");
    }
  }
  function phase(phase: string) {
    window.scrollTo(0, 0);
    stop();
    show(false);
    warn("");
    set({ ...s, phase });
  }
  const metrics = (
    <>
      {[MessagesSquare, ShieldCheck, HandHeart].map((Icon, i) => (
        <div className="metric" key={i}>
          <div className="row">
            <Icon />
            {["Communication", "Consent", "Dignity"][i]}
            <b className="push">{count ? scores[i] + "%" : "—"}</b>
          </div>
          <progress max="100" value={scores[i]} />
        </div>
      ))}
    </>
  );
  const transcript = s.log
    .slice(0, thinking ? -1 : undefined)
    .map(({ who, msg, time, tags }, i) => (
      <div key={i} className={"line " + who}>
        {who === "Margaret" && <i className="mini" />}
        <div>
          <small>
            {who}　{clock(time)}{" "}
            {who === "Margaret" && active && (
              <button
                disabled={thinking}
                aria-label="Replay response"
                onClick={() => speak(msg)}
              >
                <Volume2 />
              </button>
            )}
          </small>
          <div className="bubble">{msg}</div>
          {done && <small>{tags.join(" · ")}</small>}
        </div>
      </div>
    ));
  return (
    <>
      <header inert={!active && !done}>
        <nav className="row">
          <strong className="row">
            <i>
              <HeartPulse />
            </i>
            CareSim <em>AI</em>
          </strong>
          <span className="push pill">
            {active ? "●　Session live" : done ? "Completed" : "Paused"}
          </span>
          <b className="row">
            <Timer />
            {clock(s.seconds)}
          </b>
          {active && (
            <button aria-label="Pause session" onClick={() => phase("paused")}>
              <Pause />
            </button>
          )}
          {!done && (
            <button className="end" onClick={() => phase("done")}>
              <Square />
              End session
            </button>
          )}
        </nav>
      </header>
      <main inert={!active && !done}>
        <div className="row title">
          <div>
            <small className="label">
              <Sun /> PERSONAL CARE　 /　 SCENARIO 0{s.i + 1}
            </small>
            <h1>{done ? "Session feedback" : "Morning shower"}</h1>
            <p>
              {done
                ? "Rule-based assessment · " +
                  count +
                  " student turns · Consent " +
                  s.consent
                : "Support Margaret with her morning routine while respecting her choices."}
            </p>
          </div>
          {active && (
            <label className="language push">
              {" "}
              <span>Practice language</span>
              <select
                aria-label="Practice language"
                disabled={count > 0 || listening || thinking}
                value={locale}
                onChange={(e) => {
                  stop();
                  warn("");
                  const l = e.target.value as Locale;
                  language(l);
                  set(begin(s.i, l));
                }}
              >
                {Object.entries(locales).map(([v, title]) => (
                  <option key={v} value={v}>
                    {title}
                  </option>
                ))}
              </select>
            </label>
          )}
          {done && (
            <button
              className="green push"
              onClick={() => {
                type("");
                measure([]);
                set(begin((s.i + 1) % concerns.length, locale));
              }}
            >
              <RotateCcw />
              Restart
            </button>
          )}
        </div>
        {done ? (
          <div className="review">
            <section>
              <h2>Overall score　{total} / 100</h2>
              {metrics}
              <details className="latency" open>
                <summary>Session performance</summary>
                <small>Median time · measured turns in parentheses</small>
                {(
                  [
                    [
                      "recognition",
                      offline
                        ? "Capture end to transcript"
                        : "Speech end to transcript",
                    ],
                    ["engine", "Dialogue processing"],
                    ["voice", "Submit to voice start"],
                  ] as const
                ).map(([k, title]) => (
                  <div className="row" key={k}>
                    {title}
                    <b className="push">{median(samples, k)}</b>
                  </div>
                ))}
                <div className="row">
                  Application API cost<b className="push">$0.00</b>
                </div>
                <small>
                  Voice start uses the browser event and includes a 250 ms
                  pause. Replays are excluded.
                </small>
              </details>
              <h3>What went well</h3>
              <p>
                {groups
                  .flat()
                  .filter((t) => tags.has(t))
                  .join(" · ") || "No positive signals recorded yet."}
              </p>
              <h3>Practise next</h3>
              <p>
                {groups
                  .flat()
                  .filter((t) => !tags.has(t))
                  .join(" · ") || "Keep checking preferences as they change."}
              </p>
              <h3>Try saying</h3>
              <p>
                {hi
                  ? "“आपकी क्या इच्छा है? हम रुक सकते हैं।”"
                  : s.harm || s.consent === "Refused"
                    ? "“I respect your decision. We can stop here.”"
                    : !tags.has("Privacy")
                      ? "“Would you like me to wait outside for privacy?”"
                      : "“What would make this feel more comfortable?”"}
              </p>
              <h3>Recommendation</h3>
              <p>
                {s.harm
                  ? "Review the pressure markers with your trainer before retrying."
                  : "Check your examples alongside the transcript. A respected refusal is a good outcome."}
              </p>
            </section>
            <section>
              <h2>Conversation review</h2>
              {transcript}
            </section>
          </div>
        ) : (
          <div className="grid">
            <section className="resident">
              <div className="photo">
                <div
                  role="img"
                  aria-label="Animated portrait of Margaret"
                  className={
                    "face " +
                    status +
                    (["Comfortable", "Relieved"].includes(s.mood)
                      ? " smile"
                      : "")
                  }
                >
                  <i />
                  <em />
                </div>
                <span className="badge">
                  <AudioLines />
                  {status}
                </span>
                <div className="caption">
                  Margaret<small>82 years old　·　Resident</small>
                </div>
              </div>
              <article>
                <h2>Resident profile</h2>
                <p>
                  Margaret has mild memory loss. She values independence and
                  prefers familiar routines.
                </p>
                <hr />
                <div className="row">
                  <Smile />
                  Mood<span className="push amber">{s.mood}</span>
                </div>
                <div className="row">
                  <LockKeyhole />
                  Consent<b className="push">{s.consent}</b>
                </div>
              </article>
            </section>
            <section className="conversation">
              <div className="row bar">
                <h2>
                  <MessageCircle />
                  Conversation
                </h2>
                <button
                  className="push"
                  aria-label="Toggle automatic voice"
                  aria-pressed={auto}
                  onClick={() => {
                    if (!thinking) stop();
                    toggle(!auto);
                  }}
                >
                  {auto ? <Volume2 /> : <VolumeX />}
                </button>
                <button
                  aria-label="Voice settings"
                  aria-expanded={settings}
                  onClick={() => show(!settings)}
                >
                  <SlidersHorizontal />
                </button>
              </div>
              {settings && (
                <article className="settings">
                  {hi && (
                    <div className="voicepick">
                      <select
                        aria-label="Hindi voice"
                        value={
                          preferred &&
                          available.some((v) => voiceId(v) === preferred)
                            ? preferred
                            : ""
                        }
                        disabled={thinking || listening}
                        onChange={(e) => {
                          stop();
                          warn("");
                          selectVoice(e.target.value);
                        }}
                      >
                        <option value="">Hindi · Built-in</option>
                        {available.map((v) => (
                          <option key={voiceId(v)} value={voiceId(v)}>
                            {v.name} · {v.localService ? "Device" : "Online"}
                          </option>
                        ))}
                      </select>
                      <button
                        disabled={thinking || listening}
                        onClick={() => speak(hindiPreview)}
                      >
                        Test voice
                      </button>
                      <small>
                        Built-in audio omits personal names. Online voices send
                        text to the browser’s provider.
                      </small>
                    </div>
                  )}
                  <label>
                    Speed {speed}×{" "}
                    <input
                      type="range"
                      min=".6"
                      max="1.4"
                      step=".1"
                      value={speed}
                      onChange={(e) => rate(+e.target.value)}
                    />
                  </label>
                  <label>
                    Volume {Math.round(volume * 100)}%{" "}
                    <input
                      type="range"
                      value={volume}
                      min="0"
                      max="1"
                      step=".1"
                      onChange={(e) => level(+e.target.value)}
                    />
                  </label>
                  <small>
                    Applies to next playback. Browser speech may use online
                    services. Use fictional details.
                  </small>
                </article>
              )}
              <div ref={chat} className="chat" aria-live="polite">
                <small className="divider">
                  {hi ? "सत्र शुरू हुआ" : "Session started"}
                </small>
                {transcript}
                {thinking && <p>Margaret is thinking…</p>}
              </div>
              <article className="controls">
                {error && <p role="alert">{error}</p>}
                {!offline && !Recognition && (
                  <small>Speech input unavailable here. Use text.</small>
                )}
                <div className="row voice">
                  <button
                    disabled={thinking || (!offline && !Recognition)}
                    className="green"
                    title={
                      offline
                        ? "Local speech recognition"
                        : "Browser recognition may send audio online"
                    }
                    onClick={mic}
                  >
                    {listening ? <Square /> : <Mic />}
                    {listening ? "Stop listening" : "Start microphone"}
                  </button>
                  {speaking || status === "Starting voice" ? (
                    <button onClick={stop}>
                      <Square />
                      Stop speaking
                    </button>
                  ) : (
                    <small>
                      {listening ? (
                        "Listening…"
                      ) : auto ? (
                        hi ? (
                          <button
                            className="voiceLink"
                            onClick={() => show(!settings)}
                          >
                            {preferred
                              ? (chosen?.name ?? "Hindi voice")
                              : "Hindi · Built-in"}
                          </button>
                        ) : (
                          "Voice on"
                        )
                      ) : (
                        "Voice off"
                      )}
                    </small>
                  )}
                </div>
                {micOnly ? (
                  <small className="voiceHint">
                    {offline
                      ? new URLSearchParams(location.search).get("source") ===
                        "virtual"
                        ? "Virtual microphone · Local Whisper"
                        : "Local speech recognition · Whisper"
                      : "Microphone only"}{" "}
                    · Speak one turn at a time
                  </small>
                ) : (
                  <form
                    className="row"
                    onSubmit={(e) => {
                      e.preventDefault();
                      send(text);
                    }}
                  >
                    <input
                      placeholder={hi ? "यहाँ लिखें…" : "Type your message…"}
                      aria-label="Message"
                      value={text}
                      maxLength={500}
                      onChange={(e) => type(e.target.value)}
                    />
                    <button
                      className="green"
                      disabled={thinking || !text.trim()}
                      aria-label="Send"
                    >
                      <Send />
                    </button>
                  </form>
                )}
              </article>
            </section>
            <aside>
              <section>
                <article>
                  <h2>
                    <ClipboardCheck />
                    Live assessment
                  </h2>
                  {metrics}
                  <hr />
                  <div className="row">
                    Your turns<b className="push">{count}</b>
                  </div>
                  <small>
                    {hi
                      ? "हिन्दी अभ्यास · केवल चुने हुए वाक्य पहचाने जाते हैं।"
                      : "Based on language cues. Full feedback appears when you end the session."}
                  </small>
                </article>
              </section>
              <section className="tip">
                <article>
                  <h2>
                    <Lightbulb />
                    Practice tip
                  </h2>
                  <p>
                    {s.harm
                      ? "Give Margaret space. Acknowledge the pressure and accept her answer."
                      : s.promise
                        ? "Check what Margaret wants next. An accepted offer is not consent to shower."
                        : count
                          ? "Listen for her concern and offer a specific choice."
                          : "Introduce yourself and ask how Margaret feels before discussing personal care."}
                  </p>
                </article>
              </section>
            </aside>
          </div>
        )}
        <footer>
          <HeartHandshake />
          Educational simulation only · Not for clinical decision-making
        </footer>
      </main>
      {!active && !done && (
        <div className="overlay">
          <section role="dialog" aria-modal="true">
            <h2>
              {s.phase === "support" ? "Let’s take a moment" : "Session paused"}
            </h2>
            <p>
              {s.phase === "support"
                ? hi
                  ? "अभ्यास रोक दिया गया है। कृपया अपने प्रशिक्षक या सुपरवाइज़र से बात करें। जब आप तैयार हों तभी फिर शुरू करें।"
                  : "This may be stressful. Please speak with your trainer or supervisor for support. The simulation is on hold. Return only when you feel ready."
                : "Take your time. Your conversation is saved in this tab. Speak to your trainer if you need support."}
            </p>
            <div className="row">
              <button
                className="green"
                autoFocus
                onClick={() => phase("active")}
              >
                I’m ready to resume
              </button>
              {s.phase === "support" && (
                <button onClick={() => phase("paused")}>Stay paused</button>
              )}
              <button onClick={() => phase("done")}>End session</button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
