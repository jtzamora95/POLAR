import { href, useRoute } from '../router';

const TABS = [
  { to: '/', label: 'Inicio', icon: '🏠', match: (p: string) => p === '/' },
  { to: '/modes', label: 'Jugar', icon: '🎮', match: (p: string) => p === '/modes' },
  { to: '/ranking', label: 'Ranking', icon: '🏆', match: (p: string) => p === '/ranking' },
  { to: '/stats', label: 'Stats', icon: '📊', match: (p: string) => p === '/stats' },
  { to: '/friends', label: 'Amigos', icon: '👥', match: (p: string) => p.startsWith('/friends') || p === '/party' || p === '/live' },
];

export function TabBar() {
  const { path } = useRoute();
  return (
    <nav className="safe-b fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ink/90 backdrop-blur-xl">
      <ul className="mx-auto flex max-w-md justify-between px-2 pt-2 md:max-w-3xl">
        {TABS.map((t) => {
          const active = t.match(path);
          return (
            <li key={t.to} className="flex-1">
              <a
                href={href(t.to)}
                className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-bold uppercase tracking-wide transition ${active ? 'text-white' : 'text-white/45'}`}
              >
                <span className={`text-xl transition ${active ? 'scale-110' : ''}`}>{t.icon}</span>
                {t.label}
                <span className={`h-1 w-5 rounded-full ${active ? 'bg-gradient-to-r from-a to-b' : 'bg-transparent'}`} />
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
