import type { ReactNode } from 'react';
import { href } from '../router';
import { Logo } from './Logo';

export function Screen({ children, title, back }: { children: ReactNode; title?: string; back?: string }) {
  return (
    <main className="mx-auto w-full max-w-md px-4 pb-32 pt-5 md:max-w-3xl">
      <header className="mb-5 flex items-center justify-between">
        {back ? (
          <a href={href(back)} className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-lg" aria-label="Volver">←</a>
        ) : (
          <a href={href('/')} aria-label="Inicio"><Logo size="sm" /></a>
        )}
        {title && <h1 className="font-display text-xl uppercase">{title}</h1>}
        <span className="w-10" />
      </header>
      {children}
    </main>
  );
}
