# Founder brief · Which avatar should we pilot?

**Recommendation.** Keep the free browser simulation for this assessment. If realistic streamed video becomes a requirement, trial Anam first with fictional scripts and a hard stop before three minutes. It fits a short test without a card, and the published comparison favours its responsiveness. Confirm the free session cap is sufficient before promising an uninterrupted demonstration.

## Commercial comparison

Published USD plans, December 2026 research snapshot. Rates below divide plan price by all included conversation minutes. They assume full utilisation and are distinct from marginal overage. No account was opened or quota used.

| Provider and source | Free allowance | Entry paid plan and effective cost | Extra minute | Integration and languages |
| --- | --- | --- | --- | --- |
| [Anam](https://anam.ai/pricing) | 30 min/month, 3 min/session | Starter $12 / 50 min = $0.24/min | $0.16 | API and SDK, 70+ languages advertised. Test Hindi voice availability first. |
| [HeyGen LiveAvatar](https://www.liveavatar.com/pricing) | 5 FULL min, 2 min/session | Essential $99 / 550 FULL min = $0.18/min | $0.19 FULL | [FULL mode](https://docs.liveavatar.com/docs/full-mode/overview) manages speech and model. LITE permits a separate pipeline. Check locale and voice combinations in the chosen mode. |
| [Tavus developer CVI](https://www.tavus.io/pricing) | 25 conversation min | Starter $59 / 100 min = $0.59/min | $0.37 | API, stock replicas and 30+ languages advertised. Evaluate character configuration and consent controls. |

**Budget example.** At full utilisation, three paid minutes allocate $0.72, $0.54 and $1.77 respectively. Buying an entire plan for a single call would cost the full monthly fee. HeyGen’s free two-minute cap would interrupt the assignment demo. Prices and entitlements can change.

## Quality and speed

The following figures come from Anam’s [latency benchmark](https://anam.ai/tools/latency-benchmark) and [quality benchmark](https://anam.ai/tools/avatar-quality-benchmark), using the vendors’ full pipelines. A competitor ran the comparison. Treat it as evidence for choosing a trial, never as independent validation of these products or of CareSim.

| Full pipeline | Median speech end to reply | p95 | Positive ratings |
| --- | ---: | ---: | ---: |
| Anam Cara-4.1 Express | 1.24 s | 1.84 s | 72.9% |
| HeyGen default | 1.82 s | 2.52 s | 52.1% |
| Tavus Phoenix 4.5 | 1.86 s | 3.62 s | 54.1% |

Positive ratings combine experience dimensions. They do not measure consent accuracy, Hindi fluency or safety. The benchmark’s HeyGen default may differ from a specific LiveAvatar configuration.

**What to do next.** Replay identical fictional phrases on the same connection, randomise provider order and blind reviewers. Check interruptions, pauses, lip alignment, accent clarity, consent and distress. Record failed calls and billable duration. Reject any provider that overrides a refusal or continues roleplay during escalation. If the managed agent cannot enforce those controls, test external orchestration before committing.

**Build versus buy.** For a modular pilot, compare LiveKit or Pipecat for orchestration, Deepgram for recognition and ElevenLabs or Cartesia for synthesis. These are candidates for a later component test, not standalone substitutes for a complete video platform.
