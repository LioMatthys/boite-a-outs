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
  { id: 'balloon', icon: 'balloon', color: '#EF5350' },
  { id: 'music', icon: 'musical-notes', color: '#7E57C2' },
  { id: 'football', icon: 'football', color: '#43A047' },
  { id: 'trophy', icon: 'trophy', color: '#E6A100' },
  { id: 'fish', icon: 'fish', color: '#26A0DA' },
  { id: 'pizza', icon: 'pizza', color: '#F08A24' },
  { id: 'airplane', icon: 'airplane', color: '#3D7BF7' },
  { id: 'gift', icon: 'gift', color: '#D6457E' },
  { id: 'moon', icon: 'moon', color: '#5E5CE6' },
  { id: 'bicycle', icon: 'bicycle', color: '#00897B' },
];
export const stickerOf = (id: string) => STICKERS.find((s) => s.id === id) ?? STICKERS[0];

export const GOAL_MIN = 3;
/** Ne pas dépasser le nombre de gommettes : un tableau ne montre jamais deux fois la même. */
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

/** Colle une gommette (tirée par `pick` d'après celles déjà collées) ; sans effet si le tableau est déjà complet. */
export function withSticker(b: Board, pick: (used: string[]) => string): Board {
  return isComplete(b) ? b : { ...b, stickers: [...b.stickers, pick(b.stickers)] };
}

/** Gommette au hasard parmi celles qui ne sont pas encore sur le tableau (parmi toutes, si elles y sont déjà toutes). */
export function pickSticker(used: readonly string[], random: () => number = Math.random): string {
  const fresh = STICKERS.filter((s) => !used.includes(s.id));
  const pool = fresh.length > 0 ? fresh : STICKERS;
  return pool[Math.floor(random() * pool.length)].id;
}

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
    /** colle une gommette au hasard, différente de celles déjà sur le tableau ; sans effet s'il est complet */
    addSticker: (id: string) => update(id, (b) => withSticker(b, (used) => pickSticker(used))),
    removeSticker: (id: string) => update(id, (b) => ({ ...b, stickers: b.stickers.slice(0, -1) })),
    setGoal: (id: string, goal: number) => update(id, (b) => ({ ...b, goal })),
    setReward: (id: string, reward: string) => update(id, (b) => ({ ...b, reward })),
    /** récompense donnée : on vide le tableau */
    claim: (id: string) => update(id, (b) => ({ ...b, stickers: [], earned: b.earned + 1 })),
  };
}
