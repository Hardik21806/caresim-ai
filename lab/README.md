# CareSim engineering lab

All examples are fictional. The app and the lab are independent. Run these commands from the repository root.

## 1 · Find evidence with Python

```sh
python3 lab/coach.py 'What can help when Margaret feels cold?'
python3 lab/coach.py 'What if she refuses?'
python3 lab/coach.py 'What is the cricket score?'
python3 -m unittest discover -s lab
```

Python 3.10+ and the standard library are sufficient. Omit the question for an interactive prompt. To index another **fictional** knowledge base, provide `--notes path/to/folder`. Use UTF-8 Markdown with a `## Heading` for each self-contained section. Keep private files out of this repository.

The index splits by section, removes common words, computes sparse TF-IDF vectors and ranks sections by cosine similarity. It returns up to two matches scoring at least 0.16. The threshold is a heuristic. An empty result skips generation. Exact word overlap can miss paraphrases or return unrelated context. These vectors are lexical, unlike neural embeddings.

## 2 · Generate an answer locally

On a machine already running Ollama on loopback with `llama3:latest` installed, run

```sh
python3 lab/coach.py --generate 'What can help when Margaret feels cold?'
```

The optional generator sends the question and retrieved excerpts to localhost only. It does not download a model or use cloud fallback. A 90-second timeout, unavailable model or invalid citation number leaves the retrieved excerpts visible. A valid citation number does not prove factual accuracy. Compare each answer to the excerpts. Each question stands alone. The training simulator never uses this model to decide consent.

## 3 · Evaluate changes every week

```sh
npm run evaluate -- /tmp/caresim-week-01.csv
```

The [100 cases](cases.json) contain 80 English and 20 Hindi synthetic prompts with setup turns. Each starts from a fresh cold scenario. The evaluator checks a specific rule outcome or response pattern, records the reply and processing time, and flags times over a provisional 50 ms local logic budget. A failing check returns a nonzero exit. The [baseline](review.csv) is a development regression suite, not a blind test of an LLM or a customer dataset.

1. Keep the previous CSV. Record the commit, device, browser, language and test date alongside each new run.
2. Inspect wrong answers first. Read the setup and reply together. A passing assertion can still hide an inappropriate reply.
3. Have a reviewer fill the blank **unnatural** column with true or false after reading or listening. Record examples of repetition, accent problems and abrupt changes. Report blanks as unreviewed.
4. Compare pass counts, missed distress or consent violations, and median and p95 times. Review the slowest cases. Keep separate device and network measurements for voice. Add a regression before fixing any safety failure.
5. For a future client, isolate each approved knowledge base and evaluation set. Never commit identifying questions, credentials or private transcripts.

## 4 · Check streaming and voice

Open [the WebRTC diagnostic](https://caresim-ai-gilt.vercel.app/stream.html) and start the stream. Two peer connections exchange a canvas video track in the same tab. Check advancing frame counters and connection time. Stop releases the track and both peers. No audio is sent. This tests video transport separately from the portrait UI.

For a voice comparison, choose a locale before the first turn. Try “Good morning, my name is Alex” and “Would you prefer a warm towel?” or “नमस्ते, मेरा नाम रीना है” and “क्या मैं गरम तौलिया लाऊँ?” Check the transcript, name, pause length and pronunciation. Use the same scenario in fresh tabs. Compare the performance panel after ending each session. A browser voice event confirms playback started, not that a listener found the pronunciation natural.

## 5 · Optional local microphone mode

The [hosted microphone-only view](https://caresim-ai-gilt.vercel.app/?voice=only) uses browser recognition. For the recorded demo, local Whisper handled speech recognition on the same computer as Chrome. No microphone audio was sent to a cloud model.

The optional local server needs Python, NumPy, faster-whisper and a local CTranslate2 Whisper model folder. The recording used multilingual Base, Python 3.13, faster-whisper 1.2.1 and a CPU. Model weights are separate from the source archive. In a Python virtual environment, run from the project root with a local model directory as the final argument.

```sh
npm ci
npm run build
python3 -m pip install faster-whisper==1.2.1 numpy
python3 lab/voice_server.py /path/to/faster-whisper-base
```

Open http://127.0.0.1:5216/?voice=offline in Chrome. Allow microphone access and use headphones. A short silence ends each turn. The browser resamples speech to 16 kHz mono and sends it to the loopback server. The server returns text without saving the recording. A 25-second timeout covers capture and transcription. A noisy room can delay silence detection. Close the terminal process after practice. The local recogniser does not control system speech output, which may still depend on browser services.
