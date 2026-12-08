export const speechSupported =
  typeof window !== "undefined" && "speechSynthesis" in window;

export function speak(text, { rate = 1, lang = "en-US" } = {}) {
  if (!speechSupported || !text) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = rate;
  utterance.lang = lang;
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if (speechSupported) window.speechSynthesis.cancel();
}