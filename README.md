# CareSim AI

**Elderly-care communication training** · [Launch the live demo ↗](https://caresim-ai-gilt.vercel.app/) · [Watch the 3-minute demo](docs/CareSim-demo.mp4) · [Run locally](#run-locally) · [Read the test report](TEST_REPORT.md)

Margaret is 82. She’s unsure about her morning shower, and you’re the care worker on duty. Can you find out what’s worrying her, offer a choice and respect her answer?

[![CareSim AI dashboard showing Margaret, the conversation transcript, microphone controls and live assessment](docs/session.jpg)](https://caresim-ai-gilt.vercel.app/)

**A respectful “no” can be a successful outcome.** CareSim scores how you communicate. Margaret agreeing to a shower earns no extra points.

## Explore the prototype

| Try it | What it demonstrates |
| --- | --- |
| [Live conversation](https://caresim-ai-gilt.vercel.app/) | English (India, UK, US) and guided Hindi practice. Choose before the first turn. End the session to see median reply times. |
| [WebRTC test](https://caresim-ai-gilt.vercel.app/stream.html) | Start and stop a real video track between two peers in the same tab. |
| [Python assistant](lab/README.md) | Search fictional training notes and optionally generate a cited answer with local Llama 3. |
| [100-prompt evaluation](lab/review.csv) | Inspect synthetic inputs, assertions, replies, timings and space for human review. |
| [Architecture diagrams](docs/architecture.md) | Follow the working browser pipeline and a proposed production version. |
| [Provider brief](docs/providers.md) | Compare three avatar services on cost, response speed and reported quality. |

## Microphone demonstration

[Open the microphone-only view](https://caresim-ai-gilt.vercel.app/?voice=only) · [Follow the timed script](DEMO_SCRIPT.md) · [Run local Whisper](lab/README.md#5--optional-local-microphone-mode)

The three-minute recording uses a virtual microphone with fictional speech and local Whisper. The student turns are transcribed from audio. The public microphone view uses browser speech recognition.

## Try a one-minute session

Open the [live simulator](https://caresim-ai-gilt.vercel.app/) in desktop Chrome. Type a message or select **Start microphone** and speak one sentence. Recognised speech is sent automatically.

| Step | Try saying | Watch for |
| --- | --- | --- |
| Introduce yourself | “Good morning, Margaret. My name is Alex.” | Margaret uses your name and shares a concern. |
| Respond to her concern | “Would you prefer a warm towel?” | In the first scenario, Margaret feels cold. She can accept the towel without agreeing to a shower. |
| Offer a choice | “How about after breakfast?” | Consent changes to **Deferred**. |
| Check the plan | “What did we agree?” | Margaret recalls the timing and the towel. |

Select **End session** to review your scores, examples from the transcript and a suggested alternative phrase. **Restart** cycles through seven concerns, including fear of slipping, privacy and wanting to wash independently.

> **Try the support feature**
> Type “I feel really stressed.” The roleplay stops and the timer pauses. You can stay paused, resume when ready or end the session. The prompt recommends speaking with a trainer or supervisor. It does not contact anyone automatically.

### Practise in Hindi

Choose **हिन्दी · भारत** before sending a message. Try “नमस्ते, मेरा नाम रीना है”, “कोई जल्दी नहीं है”, “क्या मैं गरम तौलिया लाऊँ?” and “क्या आप नहाना चाहेंगी?” in a fresh session. Use “मुझे बहुत तनाव है” to check the support interruption. Hindi dialogue uses a limited phrase set. Navigation and scoring labels remain English. Speech depends on device support. Open **Voice settings** and select **Test voice**. **Hindi · Built-in** plays pre-generated Hindi speech, including when the device has no Hindi speech engine. Dynamic names appear in the transcript and are omitted from the clips. Select a device or online voice for live synthesis. Online voices may send the text to the browser provider.

Hindi audio credits: [Piper Priyamvada medium](https://huggingface.co/rhasspy/piper-voices/blob/main/hi/hi_IN/priyamvada/medium/MODEL_CARD), trained by PravalX using AI4Bharat data. The fictional training lines were synthesised locally, punctuation normalised and encoded to MP3. The bundled clips are provided for noncommercial practice under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Review or replace these clips before commercial use.

## How Margaret responds

CareSim uses a **rule-based dialogue engine** written in TypeScript. It runs in the browser without an LLM, backend, database or API key.

1. **Check for distress and pressure.** Distress interrupts roleplay. A detected command or threat takes priority over polite wording in the same message.
2. **Update session memory.** The engine tracks the learner’s name, Margaret’s concern, offers of help, timing, trust and consent.
3. **Choose a response.** Margaret reacts to the current message and earlier turns. Repeated requests can lead to refusal. An apology can help repair trust while a firm refusal stays in place.
4. **Show and speak the reply.** React updates the transcript and animated portrait. Browser speech events start and stop the mouth animation. The speaker beside a reply replays it.

## How scoring works

| Category | What the rules look for |
| --- | --- |
| **Communication** | Greeting, listening, empathy, patience, reassurance and kind wording |
| **Consent** | Permission, explanation, choice, acceptance of refusal and absence of pressure |
| **Dignity** | Privacy, independence, respect, adult language and emotional safety |

Each category starts with the percentage of distinct criteria observed. Repeating a phrase earns no extra credit. When the engine detects positive evidence and no pressure, it credits the three absence-of-harm criteria. Each pressure incident deducts 25 points from every category, up to an 80-point deduction. Scores have a floor of zero. The overall score is the rounded mean of the three categories.

Use the tagged transcript to discuss the result with a trainer. Pattern matching can miss nuance, negation or distress. The assessment is an educational exercise and has not been clinically validated.

## Run locally

Use **Node.js 24** and npm. No environment variables are required.

```sh
git clone https://github.com/Hardik21806/caresim-ai.git
cd caresim-ai
npm ci
npm run dev
```

Open the local URL printed by Vite. Keep the terminal running while you practise.

| Command | Purpose |
| --- | --- |
| `npm test` | Run the dialogue, consent, memory and safety tests with Node’s test runner |
| `npm run build` | Type-check the project and build the production site in `dist/` |
| `npx vite preview` | Preview the production build locally |

**Deploy on Vercel** by importing the repository, selecting Vite and using the repository root, `npm run build` and `dist` as the output directory.

## Voice, privacy and limitations

- **Voice input** requires a supported browser, microphone permission and HTTPS or localhost. If recognition is unavailable, type and press Enter. **Stop listening** discards pending audio.
- **Voice output** uses available system voices. Accent and age vary by device. The sliders adjust speed and volume for the next reply. The portrait uses layered frames with approximate mouth movement.
- **Session storage** restores the conversation after a refresh in the same tab. Restart clears the current transcript. Browser session recovery may retain tab data.
- **Use fictional details only.** The dialogue engine runs locally, but browser speech services may process audio or text online. For text-only practice, turn off automatic voice, leave the microphone off and skip replay.

## Explore the project

| Source | Responsibility |
| --- | --- |
| [engine.ts](engine.ts) | Scenario definitions, language patterns, memory, consent and scoring |
| [main.tsx](main.tsx) | React dashboard, speech controls, timer, persistence and feedback |
| [style.css](style.css) | Responsive layout, portrait masks and animation |
| [tests.mjs](tests.mjs) | Automated behavioural tests |

[Design notes](DESIGN_NOTES.md) · [Test report](TEST_REPORT.md) · [Three-minute demo script](DEMO_SCRIPT.md)

<details>
<summary>Optional future Gemini integration</summary>

The separate Python lab can use a local model. The web app has no Gemini endpoint. A future integration could use a server-side function to vary Margaret’s phrasing. Keep the key in a server-only environment variable, never in a browser bundle or a `VITE_` variable. Obtain opt-in before forwarding minimal, redacted fictional context. Keep safety, consent and scoring local, validate responses and fall back to the existing engine on failure.

</details>
