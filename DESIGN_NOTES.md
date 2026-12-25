# CareSim AI | Design note

**Training objective.** Margaret values her familiar routine and independence. She may feel embarrassed or anxious, repeat a question or prefer to wait. The learner’s goal is to understand her, including when the outcome is a refusal.

**Architecture.** Vite serves a single React and TypeScript client. The dashboard, transcript, audio controls, pause dialog and review share one session. The pure engine in engine.ts accepts a session and a turn and returns a new session. This boundary makes the same rules testable without a browser. CSS masks animate eyes and mouth from an original four-frame portrait. Audio playback events control the talking loop. Lip motion is approximate.

**Data flow.** Typed text or a final Web Speech result → distress check → pressure check → positive language cues → context-dependent response → transcript and optional speech. Each microphone instance accepts one final result. A new utterance cancels prior playback. Native speech avoids app-managed audio uploads and paid dependencies, though browser vendors may process speech online.

**Memory and safety.** Tab storage preserves names, concerns, promises, timing, mood, trust, consent, elapsed seconds and tagged history across refresh. New positive cues build trust. Repetition alone cannot earn consent. A matching offer, prior supportive communication and permission are required for agreement. A firm refusal persists through the exercise. A student distress match suspends roleplay, stops audio and directs the learner to human support. Resume is explicit.

**Assessment.** Each category receives the rounded percentage of its listed cues observed at least once. A session with positive evidence and no pressure earns the three absence-of-harm cues. Each pressure turn deducts 25 points per category, capped at 80 with a zero floor. The overall score is the rounded category mean. Agreement itself earns nothing. Review matches against the transcript since rules cannot reliably measure intent.

**Experiments.** Hindi phrases share the English decision rules. Bundled Hindi speech avoids device voices that misread punctuation. Dynamic names stay visible in the transcript and are omitted from built-in audio. The review panel separates dialogue time from browser speech startup. A separate WebRTC page tests video transport in one tab. The Python coach retrieves fictional Markdown passages and optionally asks local Llama 3 for a cited answer. Its first measured call took about 75 seconds, so live dialogue stays independent.

**Cost and next steps.** Estimated application API cost is $0 per local session, excluding hardware and connectivity. Browser microphone support varies. Only fictional data should be used. Validate scoring with trainers, review Hindi and English recordings with native speakers, improve negation handling and measure lip alignment. Any optional model should be isolated behind a server with consent, redaction and deterministic fallback.
