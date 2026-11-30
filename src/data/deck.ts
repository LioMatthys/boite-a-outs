/**
 * Paquet de cartes « sans répétition » : toutes les cartes passent une fois, dans le désordre,
 * avant de remélanger. `seen` = cartes déjà montrées dans le tour en cours, mémorisées d'une partie à l'autre.
 */

function shuffled<T>(arr: readonly T[], random: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const unique = (pool: readonly string[]) => [...new Set(pool)];

/** Début de partie : les cartes pas encore vues, mélangées ; si tout a été vu, tout le paquet. */
export function drawOrder(pool: readonly string[], seen: readonly string[], random = Math.random): string[] {
  const all = unique(pool);
  const seenSet = new Set(seen);
  const fresh = all.filter((c) => !seenSet.has(c));
  return shuffled(fresh.length > 0 ? fresh : all, random);
}

/** Paquet épuisé en cours de partie : nouveau mélange, sans redonner tout de suite la dernière carte jouée. */
export function reshuffle(pool: readonly string[], last?: string, random = Math.random): string[] {
  const deck = shuffled(unique(pool), random);
  if (deck.length > 1 && deck[0] === last) [deck[0], deck[deck.length - 1]] = [deck[deck.length - 1], deck[0]];
  return deck;
}

/**
 * Note une carte comme vue. Quand toutes les cartes du paquet ont été vues, le tour est fini :
 * on les oublie (les cartes d'autres thèmes gardent leur propre tour en cours).
 */
export function markSeen(seen: readonly string[], card: string, pool: readonly string[]): string[] {
  const next = seen.includes(card) ? [...seen] : [...seen, card];
  const all = unique(pool);
  const nextSet = new Set(next);
  if (all.length > 0 && all.every((c) => nextSet.has(c))) {
    const poolSet = new Set(all);
    return next.filter((c) => !poolSet.has(c));
  }
  return next;
}
