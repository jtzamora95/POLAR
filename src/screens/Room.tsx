import { useEffect, useMemo, useState } from 'react';
import { Button } from '../components/Button';
import { Screen } from '../components/Screen';
import { useGame } from '../hooks/useGame';
import { useStore } from '../hooks/useStore';
import { compareAnswers, isValidCode, roomQuestionIds, ROOM_SIZE } from '../lib/rooms';
import { appUrl, copyText, whatsappUrl } from '../lib/share';
import { navigate } from '../router';
import { addComparison, ensureRoom } from './Friends';

export default function Room({ code, params }: { code: string; params: URLSearchParams }) {
  const { questions, byId } = useGame();
  const st = useStore();
  const [copied, setCopied] = useState('');
  const [selected, setSelected] = useState(0);
  const valid = isValidCode(code);
  const incomingA = params.get('a');
  const incomingN = params.get('n') ?? '';

  useEffect(() => {
    if (!valid) return;
    ensureRoom(code);
    if (incomingA && /^[ABab-]{10}$/.test(incomingA)) addComparison(code, incomingN || 'Amigo', incomingA.toUpperCase());
  }, [code, valid, incomingA, incomingN]);

  const ids = useMemo(() => (valid ? roomQuestionIds(code, questions) : []), [code, valid, questions]);
  const room = st.rooms[code];

  if (!valid) {
    return <Screen title="Sala" back="/friends"><p className="rounded-3xl bg-panel p-6 text-center">Código inválido. Revisa que tenga 6 caracteres.</p></Screen>;
  }
  if (!room) return null;

  const mine = room.answers;
  const doneCount = mine.split('').filter((c) => c !== '-').length;
  const complete = doneCount === ROOM_SIZE;
  const me = st.playerName || room.hostName || 'Yo';
  const roomLink = appUrl(`/friends/${code}`);
  const resultsLink = appUrl(`/friends/${code}?a=${mine}&n=${encodeURIComponent(me)}`);
  const resultsCode = `${code}-${mine}`;
  const cmp = room.comparisons[Math.min(selected, room.comparisons.length - 1)];
  const result = cmp && doneCount > 0 ? compareAnswers(mine, cmp.answers, ids) : null;

  const copy = async (what: string, text: string) => { if (await copyText(text)) { setCopied(what); setTimeout(() => setCopied(''), 1500); } };

  return (
    <Screen title="Sala" back="/friends">
      <section className="rounded-3xl bg-gradient-to-br from-[#16C784] to-[#2D6BFF] p-5 text-center">
        <p className="text-xs font-black uppercase tracking-widest text-white/80">Código de partida</p>
        <p className="mt-1 font-mono text-5xl font-black tracking-[0.2em]">{code}</p>
        <p className="mt-1 text-sm font-semibold text-white/90">{ROOM_SIZE} dilemas · todos reciben las mismas preguntas</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <a href={whatsappUrl(`¡Te reto en POLAR! 😈 Responde los mismos ${ROOM_SIZE} dilemas que yo y comparamos.\nCódigo: ${code}\n${roomLink}`)} target="_blank" rel="noreferrer"
            className="rounded-2xl bg-[#25D366] py-3 font-display text-sm uppercase text-white transition active:scale-95">💬 Invitar</a>
          <Button variant="ghost" onClick={() => copy('link', roomLink)}>{copied === 'link' ? '¡Copiado!' : '🔗 Copiar enlace'}</Button>
        </div>
      </section>

      <Button big className="mt-4 w-full" onClick={() => navigate(`/play?mode=room&room=${code}&n=${Date.now()}`)}>
        {complete ? '🔁 Repetir mi ronda' : doneCount ? `Continuar (${doneCount}/${ROOM_SIZE})` : 'Jugar mi ronda →'}
      </Button>

      {complete && (
        <section className="mt-4 rounded-3xl border border-line bg-panel p-4">
          <h2 className="font-display text-lg uppercase">📤 Comparte tus respuestas</h2>
          <p className="mt-1 text-sm text-white/60">Tus amigos abren el enlace y ven en qué coinciden contigo (y tú con ellos si te envían el suyo).</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <a href={whatsappUrl(`Ya respondí en POLAR 😬 ¿Coincidimos? Mira mis respuestas y compáralas con las tuyas:\n${resultsLink}`)} target="_blank" rel="noreferrer"
              className="rounded-2xl bg-[#25D366] py-3 text-center font-display text-sm uppercase text-white transition active:scale-95">💬 WhatsApp</a>
            <Button variant="ghost" onClick={() => copy('code', resultsCode)}>{copied === 'code' ? '¡Copiado!' : `Copiar ${resultsCode.slice(0, 6)}…`}</Button>
          </div>
        </section>
      )}

      <section className="mt-6">
        <h2 className="mb-2 text-xs font-black uppercase text-white/50">Comparaciones ({room.comparisons.length})</h2>
        {room.comparisons.length === 0 && (
          <p className="rounded-2xl border border-dashed border-line p-4 text-sm text-white/55">Aún nadie ha compartido sus respuestas. Cuando tus amigos terminen, te enviarán un enlace o código que puedes pegar en «Unirme o comparar».</p>
        )}
        {room.comparisons.length > 0 && (
          <div className="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4">
            {room.comparisons.map((c, i) => (
              <button key={c.importedAt + c.name + i} type="button" onClick={() => setSelected(i)} aria-pressed={i === selected}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-black uppercase ${i === selected ? 'bg-white text-ink' : 'bg-white/10 text-white/70'}`}>{c.name}</button>
            ))}
          </div>
        )}
        {cmp && !result && <p className="rounded-2xl bg-panel p-4 text-sm text-white/70">Responde tu ronda para ver cuánto coinciden tú y {cmp.name}.</p>}
        {cmp && result && (
          <div className="anim-rise">
            <div className="rounded-3xl bg-gradient-to-br from-a to-b p-5 text-center">
              <p className="text-xs font-black uppercase text-white/80">Tú y {cmp.name}</p>
              <p className="font-display text-6xl">{result.pct}%</p>
              <p className="text-sm font-bold">coinciden en {result.same} de {result.total} dilemas {result.pct >= 70 ? '🤝' : result.pct >= 40 ? '😅' : '💥'}</p>
            </div>
            <ul className="mt-3 space-y-2">
              {result.rows.map((r, i) => {
                const q = byId[r.questionId];
                if (!q || r.mine === '-' || r.theirs === '-') return null;
                return (
                  <li key={r.questionId} className={`rounded-2xl border p-3 ${r.same ? 'border-line bg-panel' : 'border-a/50 bg-a/10'}`}>
                    <div className="flex justify-between text-xs font-black uppercase text-white/50"><span>{i + 1}. {q.text}</span><span>{r.same ? '✓ igual' : '✗ distinto'}</span></div>
                    <div className="mt-1 grid grid-cols-2 gap-2 text-sm font-bold">
                      <span>Tú: {r.mine === 'A' ? q.optionA : q.optionB}</span>
                      <span>{cmp.name}: {r.theirs === 'A' ? q.optionA : q.optionB}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>
    </Screen>
  );
}
