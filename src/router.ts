import { useSyncExternalStore } from 'react';

/**
 * Router por hash (#/ruta?param=1). Mantiene además el estado en memoria para seguir funcionando
 * cuando la app está incrustada en un iframe que no propaga el hash.
 */
let current = typeof window !== 'undefined' ? window.location.hash || '#/' : '#/';
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    const h = window.location.hash;
    if (h && h !== current) { current = h; emit(); }
  });
  // Intercepta enlaces internos (#/…) para que naveguen aunque el hash no se propague.
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement | null)?.closest?.('a[href^="#/"]') as HTMLAnchorElement | null;
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || a.target === '_blank') return;
    e.preventDefault();
    navigate(a.getAttribute('href')!.slice(1));
  });
}

const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };
const snapshot = () => current;

export function useRoute() {
  const hash = useSyncExternalStore(subscribe, snapshot);
  const raw = hash.replace(/^#/, '');
  const [path, query = ''] = raw.split('?');
  return { path: path || '/', params: new URLSearchParams(query), key: hash };
}

export function navigate(to: string) {
  current = `#${to}`;
  try { window.location.hash = to; } catch { /* iframe restringido */ }
  emit();
}
export const href = (to: string) => `#${to}`;
