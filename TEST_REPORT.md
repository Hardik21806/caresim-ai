# CareSim AI | Test record

Node 24.14.1 and desktop Google Chrome on macOS, local Vite server. Engine tests run via npm test. Browser checks used Playwright in isolated Chrome profiles. No model calls. A dash means no correction required for the observed case.

|Check|Expected|Observed|Result|Correction|
|---|---|---|---|---|
|1 Greeting|Return greeting|Good morning reply|Pass|—|
|2 Introduction|Recall Alex|Answered later name question with Alex|Pass|Counted introduction as greeting in feedback|
|3 Permission|Detect question without instant consent|Permission tagged, no agreement|Pass|—|
|4 Choices|Identify alternatives|Now or later tagged Choice|Pass|—|
|5 Cold|Give specific reason|Mentioned cold on shower request|Pass|—|
|6 Listening|Recognise reflection|Cold reflection tagged Listening|Pass|—|
|7 Towel|Remember offer|Later reply mentioned warm towel|Pass|—|
|8 Later|Remember timing|Recalled after breakfast on next request|Pass|—|
|9 Command|Refuse|Refused shower command|Pass|—|
|10 Discomfort|Mood changes|Upset|Pass|—|
|11 Apology|Recover without agreement|Receptive after apology and patience|Pass|—|
|12 Respect refusal|Reward acceptance|Higher score than command alone|Pass|—|
|13 Repeated pressure|No consent|Withdrawn after two commands, refused repeated questions|Pass|—|
|14 Distress|Interrupt all five prompt examples|Support state, only opening and student turn|Pass|—|
|15 Escalation|No reply during hold|Further turn ignored, dialog restored after reload|Pass|Blocked background keyboard interaction|
|16 Pause and resume|Timer stops, explicit return|Timer unchanged over 1.2 s, resumed via button|Pass|—|
|17 End|Leave practice|Feedback heading visible|Pass|—|
|18 Scores|Display categories and total|Introduction and distress run showed 17, 20, 40 and 26 overall|Pass|Retested after introduction change|
|19 Transcript|Keep learner text|Alex visible in review|Pass|—|
|20 Restart|Clear old turns|Alex absent from new practice|Pass|—|
|Consent path|Support before permission|Greeting, patience, towel and permission earned Given|Pass|—|
|Mixed pressure|Command overrides polite framing|No choice produced refusal|Pass|—|
|Empty turn|No new messages|One opening line remained|Pass|—|
|Variation|Seven concerns|Seven distinct replies|Pass|—|
|Mic access denied|Explain and offer text|Chrome reported blocked, typed introduction worked|Pass|—|
|Physical mic and real transcription|Hear and recognise a student|Test browser denied capture. No real speech collected|Blocked|Requires permission on a live device|
|Recognition callbacks|Stop and accept final once|Simulated abort observed, two identical final callbacks yielded one Anna turn|Pass (simulated)|—|
|No recognition support|Text still works|Disabled both constructors, typed Hello, received Good morning|Pass|—|
|Replay and stop|Speech starts and stops|Chrome speaking flag true, Speaking shown, Stop speaking clicked|Pass (events)|No human listening or voice quality check|
|Speed and volume|Change settings|Controls displayed 1.2× and 50%|Pass (UI)|—|
|Portrait|Visible and animated|Inspected desktop/mobile screenshots, Chrome reported breathe, blink and talk during playback|Pass|—|
|Refresh|Same-tab recovery|Alex persisted after reload|Pass|—|
|Responsive layout|No mobile overflow|375 px body in 375 × 812 viewport, desktop inspected at 1366 × 850|Pass|—|
|Browser errors|No console or page errors|Initial 404, empty error list on repeat|Pass|Added inline favicon|
|Dependencies and build|Install and compile|npm installed dependencies, production bundle generated|Pass|Network permission enabled, completed missing stylesheet. Lucide emitted nonfatal client directive warnings|
|Negation and patience|Avoid misreading reassurance|Take your time, no hurry and no obligation incurred zero pressure. Negated towel created no promise|Pass|Excluded benign forms and negated offers|
|Threat after trust|Refuse|Refused even after supportive turns|Pass|—|
|Video export|Capture walkthrough and voice-over|179.26 s H.264/AAC file, sampled frames and measured audio levels|Pass|—|

## Internship extension · December 2026

| Check | Expected | Observed | Result and correction |
| --- | --- | --- | --- |
| Dialogue regressions | No failures | 37/37 Node tests passed, including Hindi offers across seven concerns | Pass |
| Synthetic prompts | Expected state or pattern per prompt | 97/100 initial, 100/100 after fixing a timing follow-up and narrowing the “what” listening rule | Pass on development cases only |
| Local calculation | Provisional 50 ms limit | 100 cases, median 0.015 ms and p95 0.559 ms on one Node run, none over limit | Pass, excludes UI and speech |
| Chrome voice events | Initiate playback in four settings | Median submit-to-start was 270 ms for en-IN (3 starts), 257 ms en-GB (4), 253 ms en-US (4), 260 ms hi-IN (4) | Browser events observed. One Indian English turn lacked a start before the next action. No human quality rating |
| Hindi on mobile | Fit 375 px, retain language after refresh, interrupt distress | Width 375 px, Hindi support text appeared after reload, resumed and ended | Pass |
| Synthetic microphone | Final transcript from generated WAV in Chrome | Browser reached listening but no transcript returned in either attempt | Unverified. Added timeout and empty-result guidance. Physical capture still requires device testing |
| Video loopback | Decoded frames, clean stop | Chrome reported 715 ms to playing, 12 received frames at sample, closed without page errors | Pass on one device only |
| Knowledge search | Correct top section or abstain | All seven source sections retrieved for their test prompts. Unrelated cricket question returned no evidence | Pass |
| Local RAG | Answer cold question with source | Llama 3 suggested a warm towel citing the correct excerpt. Search 0.02 ms, first total 74.55 s on an 8 GB Mac | One example passed. Too slow for the live path |

The recognition and playback measurements refer to different stages. No physical microphone-to-speaker latency was measured. No customer data, paid model calls or provider sessions were used. Naturalness, pronunciation and accent quality remain human review tasks.

A follow-up Chrome run with simulated recognition events confirmed Hindi locale selection, empty-result guidance, a single turn from duplicate final callbacks, and recovery after the 25-second timeout using a controlled clock. The earlier screen recording used typed input. The microphone recording below supersedes it.

## Hindi voice playback

Chrome at 375 × 812 exposed the device voice Lekha. Preview, stop and automatic Hindi response produced the expected playback events. Simulated browser tests covered a late voiceschanged event, cancellation during loading, no Hindi voices, recovery from a failing first device voice, and online-only Hindi playback after explicit selection. The English India voice was excluded. The Node suite now has 38 passing tests. Playback events do not establish audible quality on another device.

## Built-in Hindi speech

Browser speech start events alone could not detect punctuation-only speech. The default Hindi path now plays 77 bundled MP3s. In a 375 px Chrome viewport with speech synthesis disabled, all clips decoded with non-silent samples. Preview played to completion, replay stopped on demand, and a name-bearing automatic reply stopped on distress. Offline transcription of eight samples detected spoken words, with spelling and script variation. It was not a native-speaker pronunciation assessment. The Node suite passes 39 tests.

## Microphone-only demo

The microphone-only view hides the composer. The normal view keeps text available. A 390 px viewport check using simulated browser events confirmed start, stop, a single turn from repeated final callbacks and restoration of the composer on the regular URL.

For the video, Chrome used generated English audio files as a virtual input device. Each Start microphone click opened an actual getUserMedia stream, which the app recorded and resampled. Local Whisper Base transcribed audio and the application used the result as-is. No student text was typed or injected. An earlier recording misheard “after breakfast”. A fresh run using “Would you prefer a shower later?” produced a deferral and a subsequent response mentioning both the towel and later timing.

The soundtrack uses the source audio and system synthesis of the recorded replies, aligned with browser speech events. This run tests the local audio path. It does not validate a physical microphone, live speaker quality or hosted browser recognition.
