import { useState } from 'react';
import { Button } from '../components/Button';
import { Screen } from '../components/Screen';
import { useStore } from '../hooks/useStore';
import { isValidCode, newRoomCode, parseShare, ROOM_SIZE } from '../lib/rooms';
import { store } from '../lib/store';
import { href, navigate } from '../router';

export function ensureRoom(code: string, hostName = '') {
  store.set((s) => s.rooms[code] ? s : {
    ...s, rooms: { ...s.rooms, [code]: { code, hostName, createdAt: Date.now(), answers: '-'.repeat(ROOM_SIZE), comparisons: [] } },
  });
}

export function addComparison(code: string, name: string, answers: string) {
  ensureRoom(code);
  store.set((s) => {
    const room = s.rooms[code];
    if (room.comparisons.some((c) => c.answers === answers && c.name === name)) return s;
    return { ...s, rooms: { ...s.rooms, [code]: { ...room, comparisons: [...room.comparisons, { name, answers, importedAt: Date.now() }] } } };
  });
}

export default function Friends() {
  const st = useStore();
  const [name, setName] = useState(st.playerName);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const rooms = Object.values(st.rooms).sort((a, b) => b.createdAt - a.createdAt);

  const saveName = () => store.set((s) => ({ ...s, playerName: name.trim() }));

  const create = () => {
    saveName();
    const code = newRoomCode();
    ensureRoom(code, name.trim());
    navigate(`/friends/${code}`);
  };

  const join = () => {
    const p = parseShare(input);
    if (!p.code || !isValidCode(p.code)) { setError('No reconozco ese código o enlace. Debe tener 6 letras/números.'); return; }
    saveName();
    ensureRoom(p.code);
    if (p.answers) addComparison(p.code, p.name || 'Amigo', p.answers);
    navigate(`/friends/${p.code}`);
  };

  return (
    <Screen title="Amigos">
      <a href={href('/party')} className="mb-4 block rounded-3xl bg-gradient-to-br from-a via-[#8A2BE2] to-b p-5 transition active:scale-[0.98]">
        <div className="font-display text-2xl uppercase">🎉 Modo Fiesta</div>
        <p className="mt-1 text-sm font-semibold text-white/90">Dilemas con los nombres de tu grupo. Un celular, voto secreto y premios al final. Con nivel «Sin filtro» 🔞.</p>
      </a>
      <section className="rounded-3xl bg-gradient-to-br from-[#16C784] to-[#2D6BFF] p-5">
        <h2 className="font-display text-2xl uppercase">Crear partida</h2>
        <p className="mt-1 text-sm font-semibold text-white/90">Generas un código, tus amigos responden los mismos 10 dilemas y luego comparan.</p>
        <label className="mt-4 block text-xs font-black uppercase text-white/80" htmlFor="pname">Tu nombre (se muestra a tus amigos)</label>
        <input id="pname" value={name} onChange={(e) => setName(e.target.value)} maxLength={20} placeholder="Ej: Jocho"
          className="mt-1 w-full rounded-2xl border-0 bg-black/30 px-4 py-3 font-bold text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-white" />
        <Button big className="mt-3 w-full" onClick={create}>Crear partida →</Button>
      </section>

      <section className="mt-4 rounded-3xl border border-line bg-panel p-5">
        <h2 className="font-display text-xl uppercase">Unirme o comparar</h2>
        <p className="mt-1 text-sm text-white/60">Pega un código de sala, el enlace de tu amigo o su código de resultados (ej. <span className="font-mono">K7P2QX-ABBABAABBA</span>).</p>
        <input value={input} onChange={(e) => { setInput(e.target.value); setError(''); }} placeholder="Código o enlace" aria-label="Código o enlace"
          className="mt-3 w-full rounded-2xl bg-white/10 px-4 py-3 font-bold text-white placeholder-white/35 outline-none focus:ring-2 focus:ring-b" />
        {error && <p role="alert" className="mt-2 text-sm font-bold text-a">{error}</p>}
        <Button variant="b" className="mt-3 w-full" disabled={!input.trim()} onClick={join}>Entrar →</Button>
      </section>

      {rooms.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 text-xs font-black uppercase text-white/50">Mis partidas</h2>
          <div className="space-y-2">
            {rooms.map((r) => {
              const done = r.answers.split('').filter((c) => c !== '-').length;
              return (
                <a key={r.code} href={href(`/friends/${r.code}`)} className="flex items-center justify-between rounded-2xl border border-line bg-panel p-4 transition active:scale-[0.98]">
                  <div>
                    <div className="font-mono text-xl font-black tracking-widest">{r.code}</div>
                    <div className="text-xs font-bold text-white/50">{done}/{ROOM_SIZE} respondidas · {r.comparisons.length} comparación{r.comparisons.length === 1 ? '' : 'es'}</div>
                  </div>
                  <span className="text-xl">→</span>
                </a>
              );
            })}
          </div>
        </section>
      )}
    </Screen>
  );
}
