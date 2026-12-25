type VoiceInfo = Pick<
  SpeechSynthesisVoice,
  "lang" | "name" | "localService" | "voiceURI"
>;
export function voiceId(v: VoiceInfo) {
  return JSON.stringify([v.voiceURI, v.lang, v.name, v.localService]);
}
export function hindiVoices<T extends VoiceInfo>(voices: T[]) {
  const quality = (v: T) =>
    Number(v.localService) * 8 +
    Number(/lekha|swara|neerja|kalpana|female|heera/i.test(v.name)) * 4 +
    Number(/^hi[-_]in$/i.test(v.lang)) * 2 +
    Number(/enhanced|premium|natural/i.test(v.name));
  return voices
    .filter((v) => /^hi(?:[-_]|$)/i.test(v.lang))
    .sort((a, b) => quality(b) - quality(a));
}
// Some engines populate the voice list asynchronously, sometimes without an event.
export function loadHindi(
  synth: SpeechSynthesis,
  signal: AbortSignal,
): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    const poll = window.setInterval(check, 150);
    const limit = window.setTimeout(finish, 2400);
    function finish() {
      window.clearInterval(poll);
      window.clearTimeout(limit);
      synth.removeEventListener("voiceschanged", check);
      signal.removeEventListener("abort", finish);
      resolve(signal.aborted ? [] : hindiVoices(synth.getVoices()));
    }
    function check() {
      if (
        signal.aborted ||
        hindiVoices(synth.getVoices()).some((v) => v.localService)
      )
        finish();
    }
    signal.addEventListener("abort", finish, { once: true });
    synth.addEventListener("voiceschanged", check);
    check();
  });
}
