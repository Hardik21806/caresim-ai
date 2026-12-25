import files from "./hindi-clips.json" with { type: "json" };
export function hindiClip(message: string) {
  // Personal names are only shown in the transcript. Never send them to a voice service.
  const spoken = /^आपका नाम .+ है, है ना\?$/.test(message)
    ? "हाँ, मुझे आपका नाम याद है।"
    : message.replace(/^(नमस्ते|धन्यवाद|हाँ), [\p{L}\p{M}]+।/u, "$1।");
  const key = (files as Record<string, string>)[spoken];
  return key ? "/hindi/" + key : null;
}
