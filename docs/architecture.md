# Real-time avatar architecture · technical interview brief

## 1 · What actually runs

```mermaid
flowchart LR
  Mic[Microphone] --> STT[Browser recognition]
  STT --> In[Final transcript]
  Text[Keyboard] --> In
  In --> Policy{Distress?}
  Policy -->|Yes| Hold[Stop audio and show trainer support]
  Policy -->|No| Dialog[Pressure, intent and consent rules]
  Dialog <--> State[(Tab memory)]
  Dialog --> Reply[Contextual reply]
  Reply --> Voice[System voice]
  Voice -->|Speech events| Face[Portrait animation]
  State --> Review[Scoring and latency report]
```

A single turn has one decision shared by text, speech and transcript. The English engine checks distress before pressure, then recognises multiple behaviours. The Hindi adapter maps supported phrases to the same policy and preserves the original text. A name, a promise and an agreed time belong to this session. A safety decision never waits for generation.

**Three isolated experiments.** The web app demonstrates the communication policy. The [Python coach](../lab/coach.py) demonstrates document retrieval and optional local generation outside the roleplay. The [video test](https://caresim-ai-gilt.vercel.app/stream.html) transmits a canvas track between two WebRTC peers on the same device. No external avatar provider, cloud LLM or remote peer is connected.

## 2 · Proposed production pipeline

```mermaid
flowchart TD
  U[Student browser] -->|Mic audio over WebRTC| Room[Media server and turn detection]
  Room --> STT[Streaming speech recognition]
  STT --> Gate{Safety and consent controller}
  Gate -->|Distress| Stop[Cancel outstanding work and pause]
  Gate -->|Allowed| Agent[Dialogue orchestrator and session state]
  Notes[Approved fictional documents] --> Split[Section chunks and embeddings]
  Split --> DB[(Scoped vector index)]
  Agent -->|Query embedding| DB
  DB -->|Top passages and source IDs| Agent
  Agent --> LLM[LLM with role, constraints and evidence]
  LLM -->|Requested action| Guard[Validate tool name, arguments and permissions]
  Guard --> Tool[Read-only scenario lookup]
  Tool --> Agent
  LLM --> Check{Consistent with policy and evidence?}
  Check -->|No| Fallback[Local safe response]
  Check -->|Yes| TTS[Streaming speech synthesis]
  Fallback --> TTS
  TTS -->|Audio and phoneme timing| Avatar[Visemes, expressions and rendered frames]
  TTS -->|Audio| Room
  Avatar -->|Video| Room
  Room -->|Synchronized tracks| U
```

**Example turn.** “Can we do this after breakfast?” The controller records a deferral. The orchestrator reads the fictional resident’s routine and passes the relevant passage to the model. A permitted tool could look up the time of breakfast. If that time is missing, the agent should ask rather than invent it. A reply that implies consent is discarded. Start playback only after checking the clause. If interrupted, cancel queued audio and video by turn ID.

| Stage | Main delay or failure | Cost driver and mitigation |
| --- | --- | --- |
| Mic and turn boundary | Permission blocked, noise, cutting off a pause | Device work and connection time. Allow typing, show listening state and test accents. |
| Recognition | Final transcript arrives late or changes a negation | Audio minutes. Act on final results and clarify ambiguous statements. |
| Retrieval | Unrelated or stale documents | Index updates, storage and searches. Restrict by client and revision, cite passages and abstain below threshold. |
| LLM | Slow first token, invented claims or unsafe agreement | Input and output tokens. Bound history, keep a local fallback and check policy before playback. |
| Tools | Wrong arguments, timeout, repeated action | Requests and server time. Allowlist read-only tools, validate schemas and limit retries. |
| Voice | Wrong accent, pauses, unavailable voice | Characters or audio duration. Select matching voices and retain text. |
| Face | Mouth drift or frozen frames | Render time or billed video minutes. Align audio timestamps with mouth shapes and drop late frames. |
| WebRTC | Slow connection, jitter or blocked peer routes | Room time, bandwidth and relay traffic. Monitor connection setup separately, use authenticated TURN where needed and degrade to audio or text. |

## Measurement plan

Record speech end, final transcript, retrieval completion, first approved text, first audio, first rendered frame and interruption stop time. Use one monotonic clock per client. Correlate server durations by turn ID. Parallel steps overlap, so the end-to-end number comes from the start and end events. Track median and p95 across equivalent devices, voices and networks. Count failures separately.

Cost per conversation = allocated subscription + overage + separately billed recognition, tokens, retrieval, voice, rendering, transport and infrastructure. Avoid adding components already bundled. Divide by completed conversations, including failed-session spend. Compare three-minute and ten-minute sessions with the same idle time. The current web app incurs no application API charge. Local compute, connectivity and hosting allowances still matter.
