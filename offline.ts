// Optional localhost-only mode. Never upload microphone samples to the public site.
export const offline =
  location.origin === "http://127.0.0.1:5216" &&
  new URLSearchParams(location.search).get("voice") === "offline";
export const micOnly =
  offline || new URLSearchParams(location.search).get("voice") === "only";

export async function capture(
  signal: AbortSignal,
  hi: boolean,
  transcribing: () => void,
) {
  if (!offline) throw Error("Offline server required");
  const ctx = new AudioContext();
  let stream: MediaStream | undefined;
  const release = () => {
    stream?.getTracks().forEach((t) => t.stop());
    if (ctx.state !== "closed") void ctx.close();
  };
  signal.addEventListener("abort", release, { once: true });
  try {
    await ctx.resume();
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { noiseSuppression: true, echoCancellation: true },
    });
    signal.throwIfAborted();
    const source = ctx.createMediaStreamSource(stream);
    const recorder = new MediaRecorder(stream);
    const pieces: Blob[] = [];
    recorder.ondataavailable = (e) => pieces.push(e.data);
    const stopped = new Promise<void>((resolve, reject) => {
      recorder.onstop = () => resolve();
      recorder.onerror = reject;
    });
    const meter = ctx.createAnalyser();
    source.connect(meter);
    const frame = new Float32Array(meter.fftSize);
    recorder.start();
    let last = 0;
    while (!signal.aborted) {
      await new Promise((r) => setTimeout(r, 40));
      meter.getFloatTimeDomainData(frame);
      const rms = Math.sqrt(
        frame.reduce((sum, x) => sum + x * x, 0) / frame.length,
      );
      if (rms > 0.014) last = performance.now();
      if (last && performance.now() - last > 850) break;
    }
    signal.throwIfAborted();
    transcribing();
    recorder.stop();
    await stopped;
    stream.getTracks().forEach((t) => t.stop());
    const decoded = await ctx.decodeAudioData(
      await new Blob(pieces).arrayBuffer(),
    );
    const resampler = new OfflineAudioContext(
      1,
      Math.ceil(decoded.duration * 16000),
      16000,
    );
    const input = resampler.createBufferSource();
    input.buffer = decoded;
    input.connect(resampler.destination);
    input.start();
    const mono = await resampler.startRendering();
    const result = await fetch("/recognise", {
      method: "POST",
      headers: {
        "Content-Type": "application/octet-stream",
        Language: hi ? "hi" : "en",
      },
      body: mono.getChannelData(0).slice().buffer,
      signal,
    });
    if (!result.ok) throw Error("Local recognition failed");
    return (await result.text()).trim();
  } finally {
    signal.removeEventListener("abort", release);
    release();
  }
}
