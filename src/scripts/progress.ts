/**
 * Puntos, rachas y medallas en el navegador: escucha el evento «ic:answer» que
 * emiten todas las herramientas, guarda el progreso en localStorage (clave
 * «ic-progress») y muestra los avisos. Después emite «ic:progress» con el estado nuevo.
 */
import { createStore } from '../lib/storage';
import { emptyProgress, recordAnswer, type ProgressState } from '../lib/gamification';

export const progressStore = createStore<ProgressState>('progress', emptyProgress);

export const PROGRESS_EVENT = 'ic:progress';

/** Pequeño «+20 XP» que se acumula si llegan varias respuestas seguidas. */
function xpPop(gained: number) {
  const el = document.getElementById('ic-xp');
  if (!el) return;
  const prev = Number(el.dataset.pending ?? 0) + gained;
  el.dataset.pending = String(prev);
  el.textContent = `+${prev} XP`;
  el.classList.remove('show');
  void el.offsetWidth;
  el.classList.add('show');
  window.clearTimeout(Number(el.dataset.timer));
  el.dataset.timer = String(
    window.setTimeout(() => {
      el.classList.remove('show');
      el.dataset.pending = '0';
    }, 1600),
  );
}

/** Aviso que se lee en voz alta con lector de pantalla y desaparece solo. */
function toast(title: string, text: string, icon = '★') {
  const box = document.getElementById('ic-toasts');
  if (!box) return;
  const item = document.createElement('div');
  item.className = 'ic-toast';
  const badge = Object.assign(document.createElement('span'), { className: 'ic-toast-icon' });
  badge.textContent = icon;
  badge.setAttribute('aria-hidden', 'true');
  const body = document.createElement('div');
  const strong = Object.assign(document.createElement('strong'), { textContent: title });
  const p = Object.assign(document.createElement('p'), { textContent: `${text} ` });
  if (location.pathname !== '/mi-progreso/') {
    p.append(
      Object.assign(document.createElement('a'), {
        href: '/mi-progreso/',
        textContent: 'Ver mi progreso',
      }),
    );
  }
  body.append(strong, p);
  const close = Object.assign(document.createElement('button'), {
    type: 'button',
    className: 'ic-toast-close',
    textContent: '×',
  });
  close.setAttribute('aria-label', 'Cerrar aviso');
  const remove = () => item.remove();
  close.addEventListener('click', remove);
  item.append(badge, body, close);
  box.append(item);
  // Como mucho 3 avisos a la vez: si llegan más, se quita el más antiguo.
  while (box.children.length > 3) box.firstElementChild?.remove();
  // Se queda más tiempo si el ratón o el foco están encima.
  let timer = window.setTimeout(remove, 7000);
  const pause = () => window.clearTimeout(timer);
  const resume = () => (timer = window.setTimeout(remove, 3000));
  item.addEventListener('mouseenter', pause);
  item.addEventListener('mouseleave', resume);
  item.addEventListener('focusin', pause);
  item.addEventListener('focusout', resume);
}

export function initProgress() {
  document.addEventListener('ic:answer', (event) => {
    const detail = (event as CustomEvent<{ tool: string; correct: boolean }>).detail;
    if (!detail?.tool) return;
    const result = recordAnswer(progressStore.load(), detail, new Date());
    progressStore.save(result.state);
    xpPop(result.xpGained);
    if (result.goalReached) {
      toast(
        '¡Objetivo de hoy cumplido!',
        `Has respondido ${result.state.dailyGoal} preguntas hoy.`,
        '◉',
      );
    }
    if (result.levelUp) {
      toast(
        `¡Nivel ${result.levelUp.level}: ${result.levelUp.name}!`,
        `Ya tienes ${result.state.xp} XP.`,
        '▲',
      );
    }
    for (const badge of result.newBadges) {
      toast(`Medalla: ${badge.name}`, badge.description, badge.icon);
    }
    document.dispatchEvent(new CustomEvent(PROGRESS_EVENT, { detail: result.state }));
  });
}
