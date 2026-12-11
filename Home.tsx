import { CategoryTag } from '../components/CategoryChip';
import { CATEGORIES } from '../data/categories';
import { useGame } from '../hooks/useGame';
import { useStore } from '../hooks/useStore';
import { Logo } from '../components/Logo';
import { QuestionCard } from '../components/QuestionCard';
import { controversyScore } from '../lib/controversy';
import { dayKey } from '../lib/dates';
import { href } from '../router';

export default function Home() {
  const { questions, tallies, dailyQuestion: dq } = useGame();
  const st = useStore();
  const totalVotes = Object.values(tallies).reduce((a, t) => a + t.total, 0);
  const top = [...questions].sort((a, b) => controversyScore(b, tallies[b.id]) - controversyScore(a, tallies[a.id])).slice(0, 6);
  const dqDone = st.daily[dayKey()];
  const dt = tallies[dq.id];

  return (
    <main className="mx-auto w-full max-w-md px-4 pb-32 pt-8 md:max-w-3xl">
      <div className="anim-rise text-center">
        <div className="flex justify-center"><Logo size="lg" /></div>
        <p className="mx-auto mt-5 max-w-xs font-display text-[1.7rem] uppercase leading-[1.02] sm:max-w-md sm:text-4xl">
          Todos tenemos una opinión. Veamos qué tan{' '}
          <span className="bg-gradient-to-r from-a to-b bg-clip-text text-transparent">polémica</span> es la tuya
        </p>
        <a
          href={href('/play?mode=classic')}
          className="mt-7 flex w-full items-center justify-center rounded-3xl bg-white py-5 font-display text-2xl uppercase text-ink shadow-[0_0_40px_rgba(255,255,255,.25)] transition active:scale-95"
        >
          Jugar ahora →
        </a>
        <p className="mt-3 text-xs font-bold uppercase tracking-wide text-white/50">
          Sin registro · {totalVotes.toLocaleString('es-CL')} votos en la comunidad
          {st.streak.count > 0 && <> · 🔥 racha {st.streak.count} {st.streak.count === 1 ? 'día' : 'días'}</>}
        </p>
      </div>

      <a href={href('/play?mode=classic&challenge=1')} className="mt-7 flex items-center gap-4 rounded-3xl border border-white/15 bg-gradient-to-r from-a/25 to-b/25 p-4 transition active:scale-[0.98]">
        <span className="text-4xl">🎯</span>
        <span><span className="block font-display text-lg uppercase leading-tight">¿Te conocen tus amigos?</span><span className="text-sm font-semibold text-white/70">Juega 10 dilemas y rétalos a adivinar tus respuestas.</span></span>
      </a>

      <a href={href('/party')} className="mt-3 flex items-center gap-4 rounded-3xl border border-white/15 bg-gradient-to-r from-[#8A2BE2]/30 to-a/25 p-4 transition active:scale-[0.98]">
        <span className="text-4xl">🎉</span>
        <span><span className="block font-display text-lg uppercase leading-tight">Modo Fiesta</span><span className="text-sm font-semibold text-white/70">Dilemas con los nombres de tus amigos. Pasen el celular o jueguen en vivo.</span></span>
      </a>

      {/* Pregunta del día */}
      <section className="mt-9">
        <h2 className="mb-3 font-display text-lg uppercase">📅 Pregunta del día</h2>
        <a href={href('/play?mode=daily')} className="block rounded-3xl border border-white/15 bg-gradient-to-br from-a/20 via-panel to-b/20 p-5 transition active:scale-[0.98]">
          <CategoryTag id={dq.category} />
          <p className="mt-3 font-display text-2xl leading-tight">{dq.text}</p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-sm font-bold">
            <div className={`rounded-2xl bg-a/20 p-3 ${dqDone === 'A' ? 'ring-2 ring-white' : ''}`}>{dq.emojiA} {dq.optionA}</div>
            <div className={`rounded-2xl bg-b/20 p-3 ${dqDone === 'B' ? 'ring-2 ring-white' : ''}`}>{dq.emojiB} {dq.optionB}</div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs font-bold uppercase text-white/60">
            <span>{dt.total.toLocaleString('es-CL')} respuestas hoy</span>
            <span className="rounded-full bg-white px-3 py-1.5 font-display text-ink">{dqDone ? 'Ver resultado' : 'Responder'}</span>
          </div>
        </a>
      </section>

      {/* Más polémicos */}
      <section className="mt-9">
        <div className="mb-3 flex items-end justify-between">
          <h2 className="font-display text-lg uppercase">🌶️ Dilemas más polémicos</h2>
          <a href={href('/ranking')} className="text-xs font-bold uppercase text-b">Ver ranking</a>
        </div>
        <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2">
          {top.map((q, i) => (
            <div key={q.id} className="w-[78%] shrink-0 snap-start sm:w-[44%]"><QuestionCard q={q} tally={tallies[q.id]} rank={i + 1} /></div>
          ))}
        </div>
      </section>

      {/* Categorías */}
      <section className="mt-9">
        <h2 className="mb-3 font-display text-lg uppercase">🗂️ Categorías</h2>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {CATEGORIES.map((c) => (
            <a key={c.id} href={href(`/play?mode=theme&cat=${c.id}`)} className="rounded-2xl border border-line bg-panel p-3.5 transition active:scale-95" style={{ boxShadow: `inset 0 -3px 0 ${c.hue}` }}>
              <div className="text-2xl">{c.emoji}</div>
              <div className="mt-1 text-sm font-black uppercase leading-tight">{c.label}</div>
              <div className="text-[11px] font-bold text-white/45">{questions.filter((q) => q.category === c.id).length} dilemas</div>
            </a>
          ))}
        </div>
      </section>

      <section className="mt-9 grid grid-cols-2 gap-3">
        <a href={href('/modes')} className="rounded-3xl bg-white/10 p-4 font-display text-lg uppercase transition active:scale-95">🎮 Todos los modos</a>
        <a href={href('/friends')} className="rounded-3xl bg-white/10 p-4 font-display text-lg uppercase transition active:scale-95">👥 Jugar con amigos</a>
      </section>

      <footer className="mt-10 text-center text-[11px] leading-relaxed text-white/35">
        POLAR es entretenimiento para mayores de 18. Los dilemas son ficticios y los perfiles no son evaluaciones psicológicas.
        <br />
        <a href={href('/admin')} className="underline">Panel admin (beta)</a>
      </footer>
    </main>
  );
}
