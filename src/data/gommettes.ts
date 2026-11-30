import type { IconName } from '@/components/ui';
import { useStoredState } from '@/storage/useStoredState';

export type Board = {
  goal: number;
  reward: string;
  /** identifiants de STICKERS, dans l'ordre où ils ont été collés */
  stickers: string[];
  /** nombre de récompenses déjà obtenues */
  earned: number;
};

export const STICKERS: { id: string; icon: IconName; color: string }[] = [
  { id: 'star', icon: 'star', color: '#F5B83D' },
  { id: 'heart', icon: 'heart', color: '#FF6A88' },
  { id: 'happy', icon: 'happy', color: '#FF8A5C' },
  { id: 'rocket', icon: 'rocket', color: '#7C8CF8' },
  { id: 'flower', icon: 'flower', color: '#DF5AB6' },
  { id: 'paw', icon: 'paw', color: '#B57CF0' },
  { id: 'sunny', icon: 'sunny', color: '#F5A524' },
  { id: 'leaf', icon: 'leaf', color: '#2FBF9B' },
  { id: 'planet', icon: 'planet', color: '#4FB3E8' },
  { id: 'ice-cream', icon: 'ice-cream', color: '#FF8FC0' },
];
export const stickerOf = (id: string) => STICKERS.find((s) => s.id === id) ?? STICKERS[0];

export const GOAL_MIN = 3;
export const GOAL_MAX = 20;
const DEFAULT_BOARD: Board = { goal: 10, reward: '', stickers: [], earned: 0 };

export const isComplete = (b: Board) => b.stickers.length >= b.goal;

/** Danseurs de la fête « tableau rempli » : un animal de plus à chaque tableau complété. */
export const DANCERS = [
  '🐻', '🐰', '🦊', '🐼', '🐸', '🐧', '🦁', '🐨', '🐷', '🐵',
  '🐯', '🐮', '🦄', '🐔', '🐙', '🦒', '🐘', '🦓', '🐹', '🐶',
];
/** Les animaux qui dansent pour la `series`-ième fois que le tableau est rempli (1 = la première). */
export function dancersFor(series: number) {
  const n = Number.isFinite(series) ? Math.floor(series) : 1;
  return DANCERS.slice(0, Math.min(DANCERS.length, Math.max(1, n)));
}
/** Numéro de la série en cours : le tableau rempli maintenant est le (earned + 1)-ième. */
export const seriesOf = (b: Board) => (Number.isFinite(b.earned) ? b.earned : 0) + 1;

const asBoards = (v: unknown): Record<string, Board> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, Board>) : {});

/** Colle une gommette (tirée par `pick`) ; sans effet si le tableau est déjà complet. */
export function withSticker(b: Board, pick: () => string): Board {
  return isComplete(b) ? b : { ...b, stickers: [...b.stickers, pick()] };
}
const randomSticker = () => STICKERS[Math.floor(Math.random() * STICKERS.length)].id;

export function useBoards() {
  const [raw, setBoards, loaded] = useStoredState<Record<string, Board>>('gommettes.boards', {});
  const boards = asBoards(raw);
  const update = (id: string, fn: (b: Board) => Board) =>
    setBoards((all) => {
      const safe = asBoards(all);
      return { ...safe, [id]: fn({ ...DEFAULT_BOARD, ...safe[id] }) };
    });
  return {
    loaded,
    board: (id: string): Board => ({ ...DEFAULT_BOARD, ...boards[id] }),
    /** colle une gommette au hasard ; sans effet si le tableau est déjà complet */
    addSticker: (id: string) => update(id, (b) => withSticker(b, randomSticker)),
    removeSticker: (id: string) => update(id, (b) => ({ ...b, stickers: b.stickers.slice(0, -1) })),
    setGoal: (id: string, goal: number) => update(id, (b) => ({ ...b, goal })),
    setReward: (id: string, reward: string) => update(id, (b) => ({ ...b, reward })),
    /** récompense donnée : on vide le tableau */
    claim: (id: string) => update(id, (b) => ({ ...b, stickers: [], earned: b.earned + 1 })),
  };
}
