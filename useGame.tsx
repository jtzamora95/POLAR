/**
 * Lógica de partida: construye la cola de preguntas según el modo, registra el voto,
 * calcula mayoría/minoría y actualiza racha, sala y pregunta del día.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { dayKey, yesterdayKey } from '../lib/dates';
import { shuffle } from '../lib/rng';
import { hashString } from '../lib/rng';
import { roomQuestionIds, ROOM_SIZE } from '../lib/rooms';
import { store } from '../lib/store';
import { navigate } from '../router';
import { services } from '../services';
import type { Choice, Question, SessionConfig, VoteTally } from '../types';

export interface Reveal {
  questionId: string;
  choice: Choice;
  tally: VoteTally;
  pctChosen: number;
  majority: boolean;
}

export interface Session {
  key: string;
  config: SessionConfig;
  ids: string[];
  index: number;
  phase: 'question' | 'revealed';
  history: Reveal[];
}

interface GameCtx {
  questions: Question[];
  byId: Record<string, Question>;
  tallies: Record<string, VoteTally>;
  session: Session | null;
  ensureSession: (config: SessionConfig, key: string) => void;
  answer: (choice: Choice) => Promise<void>;
  next: () => void;
  dailyQuestion: Question;
}

const Ctx = createContext<GameCtx | null>(null);
export const useGame = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useGame fuera de GameProvider');
  return c;
};

export const SESSION_SIZE = 10;

export function dailyQuestionOf(questions: Question[], day = dayKey()): Question {
  return questions[hashString(`daily:${day}`) % questions.length];
}

/** Sin responder primero (mezcladas), luego las ya respondidas. */
function prioritize(pool: Question[]): string[] {
  const answered = store.get().answers;
  const fresh = shuffle(pool.filter((q) => !answered[q.id]));
  const seen = shuffle(pool.filter((q) => answered[q.id]));
  return [...fresh, ...seen].map((q) => q.id);
}

function buildQueue(config: SessionConfig, questions: Question[]): string[] {
  switch (config.mode) {
    case 'nofilter':
      return prioritize(questions.filter((q) => q.level >= 4)).slice(0, SESSION_SIZE);
    case 'theme': {
      const cats = config.categories?.length ? config.categories : null;
      return prioritize(questions.filter((q) => !cats || cats.includes(q.category))).slice(0, SESSION_SIZE);
    }
    case 'daily':
      return [dailyQuestionOf(questions).id];
    case 'room':
      return roomQuestionIds(config.roomCode ?? '', questions).slice(0, ROOM_SIZE);
    case 'single':
      return questions.some((q) => q.id === config.questionId) ? [config.questionId!] : prioritize(questions).slice(0, 1);
    default:
      return prioritize(questions).slice(0, SESSION_SIZE);
  }
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [tallies, setTallies] = useState<Record<string, VoteTally> | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const sessionRef = useRef<Session | null>(null);
  const locked = useRef(false);

  useEffect(() => {
    Promise.all([services.questions.getAll(), services.votes.getTallies()]).then(([q, t]) => {
      setQuestions(q);
      setTallies(t);
    });
  }, []);

  const commit = useCallback((s: Session | null) => {
    sessionRef.current = s;
    setSession(s);
  }, []);

  const byId = useMemo(
    () => Object.fromEntries((questions ?? []).map((q) => [q.id, q])) as Record<string, Question>,
    [questions],
  );

  const ensureSession = useCallback((config: SessionConfig, key: string) => {
    if (!questions || !tallies) return;
    if (sessionRef.current?.key === key) return;
    const ids = buildQueue(config, questions);
    const base: Session = { key, config, ids, index: 0, phase: 'question', history: [] };
    locked.current = false;

    // Preguntas sueltas / del día ya respondidas: mostrar el resultado directamente.
    if (config.mode === 'single' || config.mode === 'daily') {
      const st = store.get();
      const rec = st.answers[ids[0]];
      const dailyChoice = config.mode === 'daily' ? st.daily[dayKey()] : undefined;
      const choice = dailyChoice ?? rec?.choice;
      if (choice && tallies[ids[0]]) {
        const t = tallies[ids[0]];
        const pct = choice === 'A' ? t.pctA : t.pctB;
        base.phase = 'revealed';
        base.history = [{ questionId: ids[0], choice, tally: t, pctChosen: pct, majority: pct >= 50 }];
        locked.current = true;
      }
    }
    commit(base);
  }, [questions, tallies, commit]);

  const answer = useCallback(async (choice: Choice) => {
    const s = sessionRef.current;
    if (!s || s.phase !== 'question' || locked.current || !tallies) return;
    locked.current = true;
    const qid = s.ids[s.index];
    const q = byId[qid];
    const first = !store.get().answers[qid];
    const tally = first ? await services.votes.castVote(qid, choice) : tallies[qid];
    const pctChosen = choice === 'A' ? tally.pctA : tally.pctB;
    const majority = pctChosen >= 50;
    const today = dayKey();

    store.set((st) => {
      const streak = { ...st.streak };
      if (streak.lastDay !== today) {
        streak.count = streak.lastDay === yesterdayKey() ? streak.count + 1 : 1;
        streak.best = Math.max(streak.best, streak.count);
        streak.lastDay = today;
      }
      const next = {
        ...st,
        streak,
        answers: { ...st.answers, [qid]: { choice, pctChosen, majority, category: q.category, level: q.level, at: Date.now() } },
        daily: s.config.mode === 'daily' ? { ...st.daily, [today]: choice } : st.daily,
      };
      if (s.config.mode === 'room' && s.config.roomCode) {
        const code = s.config.roomCode;
        const room = st.rooms[code] ?? { code, hostName: '', createdAt: Date.now(), answers: '-'.repeat(ROOM_SIZE), comparisons: [] };
        const chars = room.answers.split('');
        chars[s.index] = choice;
        next.rooms = { ...st.rooms, [code]: { ...room, answers: chars.join('') } };
      }
      return next;
    });

    setTallies((prev) => ({ ...(prev ?? {}), [qid]: tally }));
    if (navigator.vibrate) navigator.vibrate(15);
    const reveal: Reveal = { questionId: qid, choice, tally, pctChosen, majority };
    commit({ ...s, phase: 'revealed', history: [...s.history, reveal] });
  }, [tallies, byId, commit]);

  const next = useCallback(() => {
    const s = sessionRef.current;
    if (!s || s.phase !== 'revealed') return;
    if (s.index + 1 < s.ids.length) {
      locked.current = false;
      commit({ ...s, index: s.index + 1, phase: 'question' });
    } else if (s.ids.length === 1) {
      navigate(`/play?mode=classic&n=${Date.now()}`);
    } else {
      store.set((st) => ({ ...st, sessionsPlayed: st.sessionsPlayed + 1 }));
      navigate('/summary');
    }
  }, [commit]);

  const dq = useMemo(() => (questions ? dailyQuestionOf(questions) : null), [questions]);

  if (!questions || !tallies || !dq) {
    return <div className="grid min-h-dvh place-items-center font-display text-3xl text-white/60">POLAR…</div>;
  }
  return (
    <Ctx.Provider value={{ questions, byId, tallies, session, ensureSession, answer, next, dailyQuestion: dq }}>
      {children}
    </Ctx.Provider>
  );
}
