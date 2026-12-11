/**
 * Barrière parentale : une multiplication que les petits ne savent pas encore faire, à passer
 * avant un achat ou une sortie de l'app (navigateur, e-mail, Google Play).
 * Règle Google Play pour les apps utilisées par des enfants. L'affichage est confirmParent()
 * dans src/components/Dialog.tsx.
 */
export type ParentQuestion = { a: number; b: number; choices: number[]; answer: number };

/** Tables de 6 à 9, trois réponses proches dans le désordre. `rand` renvoie un nombre dans [0, 1[. */
export function makeParentQuestion(rand: () => number = Math.random): ParentQuestion {
  const pick = (min: number, max: number) => min + Math.floor(rand() * (max - min + 1));
  const a = pick(6, 9);
  const b = pick(6, 9);
  const answer = a * b;
  // leurres plausibles : une table à côté
  const wrong = new Set<number>();
  for (const d of [a, b, -a, -b, 10, -10]) {
    if (wrong.size === 2) break;
    const n = answer + d;
    if (n > 0 && n !== answer) wrong.add(n);
  }
  const choices = [answer, ...wrong];
  // mélange de Fisher-Yates
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  return { a, b, choices, answer };
}
