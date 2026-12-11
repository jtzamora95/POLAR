import type { Category, CategoryId } from '../types';

export const CATEGORIES: Category[] = [
  { id: 'relaciones', label: 'Relaciones', emoji: '💘', hue: '#FF3D6E' },
  { id: 'dinero', label: 'Dinero', emoji: '💸', hue: '#3DDC84' },
  { id: 'belleza', label: 'Belleza', emoji: '✨', hue: '#C77DFF' },
  { id: 'sexo', label: 'Sexo y citas', emoji: '🔥', hue: '#FF7A2D' },
  { id: 'trabajo', label: 'Trabajo', emoji: '💼', hue: '#4DA3FF' },
  { id: 'inteligencia', label: 'Inteligencia', emoji: '🧠', hue: '#2DE2E6' },
  { id: 'familia', label: 'Familia', emoji: '👨‍👩‍👧', hue: '#FFD23D' },
  { id: 'moral', label: 'Moral', emoji: '⚖️', hue: '#E4E4F0' },
  { id: 'sociedad', label: 'Sociedad', emoji: '🌎', hue: '#7C8CFF' },
  { id: 'absurdo', label: 'Situaciones absurdas', emoji: '🤪', hue: '#FF5DCB' },
];

export const CATEGORY_BY_ID = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c]),
) as Record<CategoryId, Category>;
