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
