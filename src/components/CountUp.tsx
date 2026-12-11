import { useEffect, useState } from 'react';

export function useCountUp(target: number, duration = 900, delay = 0): number {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0;
    let start = 0;
    const timer = setTimeout(() => {
      const tick = (t: number) => {
        if (!start) start = t;
        const p = Math.min(1, (t - start) / duration);
        setV(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, delay);
    return () => { clearTimeout(timer); cancelAnimationFrame(raf); };
  }, [target, duration, delay]);
  return v;
}

export function CountUp({ value, suffix = '', duration, delay, className }: { value: number; suffix?: string; duration?: number; delay?: number; className?: string }) {
  const v = useCountUp(value, duration, delay);
  return <span className={className}>{v.toLocaleString('es-CL')}{suffix}</span>;
}
