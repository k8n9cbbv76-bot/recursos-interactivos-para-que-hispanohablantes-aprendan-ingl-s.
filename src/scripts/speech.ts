/**
 * Pronunciación con la voz del propio navegador (Web Speech API).
 * No descarga nada ni envía datos: usa las voces instaladas en el dispositivo.
 */

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function pickVoice(lang: string): SpeechSynthesisVoice | undefined {
  const voices = speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang === lang) ??
    voices.find((v) => v.lang.replace('_', '-').startsWith(lang.slice(0, 2)))
  );
}

export function speak(text: string, lang = 'en-GB', rate = 0.9): void {
  if (!canSpeak()) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = rate;
  const voice = pickVoice(lang);
  if (voice) utterance.voice = voice;
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
}

/**
 * Activa todos los botones con `data-speak="texto"` dentro de `root`.
 * Sin soporte de voz, los botones se quedan ocultos.
 */
export function enableSpeakButtons(root: ParentNode = document): void {
  if (!canSpeak()) return;
  for (const btn of root.querySelectorAll<HTMLButtonElement>('button[data-speak]')) {
    btn.hidden = false;
  }
  root.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-speak]');
    if (btn?.dataset.speak) speak(btn.dataset.speak);
  });
}
