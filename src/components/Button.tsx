import type { ButtonHTMLAttributes, ReactNode } from 'react';

const VARIANTS = {
  primary: 'bg-white text-ink hover:bg-white/90',
  ghost: 'bg-white/10 text-white hover:bg-white/15',
  a: 'bg-a text-white',
  b: 'bg-b text-ink',
  outline: 'border border-white/25 text-white hover:bg-white/10',
};
type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof VARIANTS;
  big?: boolean;
  children: ReactNode;
};

export function Button({ variant = 'primary', big, className = '', children, ...rest }: Props) {
  return (
    <button
      {...rest}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl font-display uppercase transition active:scale-95 disabled:opacity-40 ${big ? 'px-6 py-5 text-xl' : 'px-4 py-3 text-sm'} ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </button>
  );
}
