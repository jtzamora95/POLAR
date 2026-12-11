import { useCallback, useEffect, useRef, useState } from 'react';
import { partyService, type LiveSnapshot } from '../services/party';

/** Mantiene al día la foto de una sala: avisos en tiempo real + relectura de respaldo cada 3,5 s. */
export function useLiveRoom(code: string | null) {
  /** undefined = cargando · null = no existe */
  const [snap, setSnap] = useState<LiveSnapshot | null | undefined>(undefined);
  const [offline, setOffline] = useState(false);
  const seq = useRef(0);

  const refresh = useCallback(async () => {
    if (!code) return;
    const mine = ++seq.current;
    try {
      const s = await partyService.snapshot(code);
      if (mine === seq.current) { setSnap(s); setOffline(false); }
    } catch { if (mine === seq.current) setOffline(true); }
  }, [code]);

  useEffect(() => {
    setSnap(undefined);
    if (!code) return undefined;
    void refresh();
    const off = partyService.subscribe(code, () => void refresh());
    const timer = setInterval(() => void refresh(), 3500);
    const onVisible = () => { if (document.visibilityState === 'visible') void refresh(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { off(); clearInterval(timer); document.removeEventListener('visibilitychange', onVisible); };
  }, [code, refresh]);

  return { snap, offline, refresh };
}
