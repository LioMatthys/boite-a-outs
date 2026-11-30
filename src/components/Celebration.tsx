import { useSyncExternalStore } from 'react';
import { StyleSheet, View } from 'react-native';
import { AnimalDance } from './AnimalDance';
import { Confetti } from './Confetti';

/**
 * Fêtes des gommettes, ouvertes depuis n'importe quel écran (tableau de gommettes, fin de routine) :
 *  - `celebrateSticker()` : pluie de confettis, au-dessus de tout l'écran ;
 *  - `celebrateBoard()` : tableau rempli, la danse des animaux en musique.
 * <CelebrationHost /> est monté une fois dans le layout racine.
 */
type Burst = { id: number; origin?: { x: number; y: number } };
export type BoardParty = { name?: string; series: number; goal: number; reward?: string };
type State = { bursts: Burst[]; party: BoardParty | null };

let state: State = { bursts: [], party: null };
let nextId = 1;
const listeners = new Set<() => void>();
const set = (next: State) => {
  state = next;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

/** Confettis ; `origin` = point de l'écran d'où ils partent (par ex. la gommette touchée). */
export function celebrateSticker(origin?: { x: number; y: number }) {
  // au plus 3 gerbes en même temps : des touchers rapides ne surchargent pas l'écran
  set({ ...state, bursts: [...state.bursts.slice(-2), { id: nextId++, origin }] });
}

/** Tableau rempli : la danse des animaux (un animal de plus à chaque série). */
export function celebrateBoard(party: BoardParty) {
  set({ ...state, party });
}

export function CelebrationHost() {
  const s = useSyncExternalStore(subscribe, () => state);
  return (
    <>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {s.bursts.map((b) => (
          <Confetti
            key={b.id}
            origin={b.origin}
            onDone={() => set({ ...state, bursts: state.bursts.filter((x) => x.id !== b.id) })}
          />
        ))}
      </View>
      {s.party && <AnimalDance {...s.party} onClose={() => set({ ...state, party: null })} />}
    </>
  );
}
