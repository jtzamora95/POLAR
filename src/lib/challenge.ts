/**
 * Reto «¿Me conoces?»: el enlace lleva los IDs de las preguntas y las respuestas de quien reta.
 * Formato: #/guess?i=12,45,7&a=ABB&n=Nombre  (sin backend, funciona por WhatsApp).
 */
import type { Reveal } from '../hooks/useGame';

export interface Challenge { ids: string[]; answers: string; name: string }

export function encodeChallenge(history: Reveal[], name: string): string {
  const ids = history.map((h) => parseInt(h.questionId.slice(1), 10)).join(',');
  const a = history.map((h) => h.choice).join('');
  return `/guess?i=${ids}&a=${a}&n=${encodeURIComponent(name || 'Un amigo')}`;
}

export function decodeChallenge(p: URLSearchParams): Challenge | null {
  const nums = (p.get('i') ?? '').split(',').map((x) => parseInt(x, 10)).filter((n) => n > 0);
  const answers = (p.get('a') ?? '').toUpperCase();
  if (!nums.length || nums.length !== answers.length || !/^[AB]+$/.test(answers)) return null;
  return { ids: nums.map((n) => `q${String(n).padStart(3, '0')}`), answers, name: p.get('n') || 'Un amigo' };
}

/** Grilla tipo Wordle: 🟩 con la mayoría · 🟥 en minoría. */
export const resultGrid = (history: Reveal[]) => history.map((h) => (h.majority ? '🟩' : '🟥')).join('');

export function reactionFor(pct: number): { emoji: string; line: string } {
  if (pct >= 85) return { emoji: '🐑', line: 'Piensas igual que casi todos' };
  if (pct >= 65) return { emoji: '🤝', line: 'Estás con la mayoría' };
  if (pct >= 50) return { emoji: '😅', line: 'Ganaste por poquito' };
  if (pct >= 35) return { emoji: '🔥', line: 'Opinión dividida: eres minoría' };
  if (pct >= 15) return { emoji: '😳', line: 'Opinión rara. Muy rara' };
  return { emoji: '🐺', line: 'Lobo solitario: casi nadie piensa como tú' };
}
