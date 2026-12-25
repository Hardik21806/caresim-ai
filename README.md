# CareSim AI — Elderly Care Communication Training

Practise a morning care conversation with Margaret, a fictional 82-year-old resident. Start by introducing yourself. Ask what worries her, respond to the concern and check what she wants to do. A respectful decision to stop can be a successful outcome.

## Run on a laptop

Use Node.js 24 and npm (tested with Node 24.14.1). From the extracted CareSim directory run

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite in desktop Chrome. Keep the terminal open. Stop with Ctrl+C. The initial install needs internet. The local text simulation and bundled portrait need no external service. Use a local server instead of opening index.html as a file.

- Run `npm test` for the deterministic engine suite.
- Run `npm run build` to type-check and create dist. Preview with `npx vite preview`.
- React, TypeScript, Vite, Lucide icons and custom CSS power the client. No accounts, billing, model downloads or API keys are required.

## Practice controls

- Use Start microphone on localhost or HTTPS, allow the browser prompt and speak one sentence. A final result is sent automatically. Stop listening discards pending audio. If access is blocked, change site permissions or type and press Enter.
- Use the speaker beside a reply to replay it. The header speaker toggles automatic responses. Sliders change the next utterance. Stop speaking interrupts playback. Available English voices depend on the device. Gender, age and accent are not guaranteed.
- Pause freezes the timer. A first-person distress cue also stops dialogue until explicit resume. No trainer is contacted automatically.
- End session opens marked examples and practice suggestions. Restart clears the conversation and advances to another concern. The first case is cold, followed by slipping, privacy, tea, independence, an unfamiliar worker and uncertainty about the routine.
- Refresh restores completed turns and status in the same tab. Drafts, speech and playback preferences reset. Use Restart or clear site storage to remove prior turns. Browser session restore may retain tab data.

## Privacy and limits

Use fictional information only. The application stores the session in browser sessionStorage and sends no transcript to an AI service. Browser speech recognition may send audio to a vendor. Synthesis prefers local voices but the system default may be online. For text-only use, disable automatic voice before sending, avoid replay and leave the mic off.

Margaret is an original generated portrait animated with layered frames. Blink and mouth motion are approximate. This is neither live video nor phoneme tracking. English patterns can miss indirect language, sarcasm, negation or distress and can flag benign phrases. Scores describe detected wording only. Review the transcript with a trainer. Educational simulation only.

## Optional Gemini path (inactive)

The local engine is sufficient for the scripted exercise. A future model could vary phrasing and interpret paraphrases. No model client or live endpoint is installed. After explicit approval, add a separate server route with a server-only GEMINI_API_KEY in the host environment. Never use a VITE_ variable, paste a secret in chat or ship it with the app. Keep local safety and consent decisions authoritative. Send only an opt-in, redacted fictional turn and minimal state to the server, which would forward them to Google. Validate output against the local decision, rate-limit requests and return the local reply on timeout, quota exhaustion or disagreement. Keep tests offline. No key is needed for this submission.
