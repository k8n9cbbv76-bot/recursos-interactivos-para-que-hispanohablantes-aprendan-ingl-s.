/**
 * Microanimaciones al acertar o fallar. Si la persona tiene activada la reducción
 * de movimiento, la regla global de CSS las anula automáticamente.
 */
export function animate(el: Element | null, result: 'correct' | 'wrong'): void {
  if (!el) return;
  const cls = result === 'correct' ? 'anim-correct' : 'anim-wrong';
  el.classList.remove('anim-correct', 'anim-wrong');
  // Forzamos un «reflow» para poder repetir la animación seguida.
  void (el as HTMLElement).offsetWidth;
  el.classList.add(cls);
  el.addEventListener('animationend', () => el.classList.remove(cls), { once: true });
}

/**
 * Avisa al resto de la web de que se ha respondido una pregunta.
 * Lo usará el sistema de puntos y rachas (fase 5).
 */
export function emitAnswer(tool: string, correct: boolean): void {
  document.dispatchEvent(new CustomEvent('ic:answer', { detail: { tool, correct } }));
}
