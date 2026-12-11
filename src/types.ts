export type Choice = 'A' | 'B';

export type CategoryId =
  | 'relaciones' | 'dinero' | 'belleza' | 'sexo' | 'trabajo'
  | 'inteligencia' | 'familia' | 'moral' | 'sociedad' | 'absurdo';

export interface Category {
  id: CategoryId;
  label: string;
  emoji: string;
  hue: string;
}

export type Level = 1 | 2 | 3 | 4 | 5;

export interface Question {
  id: string;
  text: string;
  optionA: string;
  optionB: string;
  /** "Ilustración": emojis grandes asociados a cada alternativa. */
  emojiA: string;
  emojiB: string;
  category: CategoryId;
  /** Nivel de polémica 1–5. */
  level: Level;
}

export interface VoteTally {
  questionId: string;
  votesA: number;
  votesB: number;
  total: number;
  pctA: number;
  pctB: number;
}

export interface AnswerRecord {
  choice: Choice;
  /** % de la comunidad que eligió lo mismo que el usuario (al momento de votar). */
  pctChosen: number;
  majority: boolean;
  category: CategoryId;
  level: Level;
  at: number;
}

export type GameMode = 'classic' | 'nofilter' | 'theme' | 'daily' | 'room' | 'single';

export interface SessionConfig {
  mode: GameMode;
  categories?: CategoryId[];
  roomCode?: string;
  questionId?: string;
}
