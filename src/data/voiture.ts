/** Jeux sans écran pour les trajets en voiture. */

// ---------- Bingo de la route ----------
export const BINGO: { id: string; emoji: string; label: string }[] = [
  { id: 'vache', emoji: '🐄', label: 'Vache' },
  { id: 'cheval', emoji: '🐴', label: 'Cheval' },
  { id: 'mouton', emoji: '🐑', label: 'Mouton' },
  { id: 'chien', emoji: '🐕', label: 'Chien' },
  { id: 'oiseau', emoji: '🐦', label: 'Oiseau' },
  { id: 'tracteur', emoji: '🚜', label: 'Tracteur' },
  { id: 'camion', emoji: '🚛', label: 'Camion' },
  { id: 'moto', emoji: '🏍️', label: 'Moto' },
  { id: 'velo', emoji: '🚲', label: 'Vélo' },
  { id: 'bus', emoji: '🚌', label: 'Bus' },
  { id: 'pompiers', emoji: '🚒', label: 'Pompiers' },
  { id: 'ambulance', emoji: '🚑', label: 'Ambulance' },
  { id: 'police', emoji: '🚓', label: 'Police' },
  { id: 'campingcar', emoji: '🚐', label: 'Camping-car' },
  { id: 'rouge', emoji: '🚗', label: 'Voiture rouge' },
  { id: 'train', emoji: '🚆', label: 'Train' },
  { id: 'avion', emoji: '✈️', label: 'Avion' },
  { id: 'helico', emoji: '🚁', label: 'Hélicoptère' },
  { id: 'pont', emoji: '🌉', label: 'Pont' },
  { id: 'eglise', emoji: '⛪', label: 'Clocher' },
  { id: 'chateau', emoji: '🏰', label: 'Château' },
  { id: 'stop', emoji: '🛑', label: 'Stop' },
  { id: 'essence', emoji: '⛽', label: 'Station-service' },
  { id: 'travaux', emoji: '🚧', label: 'Travaux' },
  { id: 'tournesol', emoji: '🌻', label: 'Tournesols' },
  { id: 'eolienne', emoji: '💨', label: 'Éolienne' },
  { id: 'riviere', emoji: '🌊', label: 'Rivière' },
  { id: 'montagne', emoji: '⛰️', label: 'Montagne' },
  { id: 'foret', emoji: '🌲', label: 'Forêt' },
  { id: 'ballon', emoji: '🎈', label: 'Ballon' },
  { id: 'rondpoint', emoji: '🔄', label: 'Rond-point' },
  { id: 'bateau', emoji: '⛵', label: 'Bateau' },
];

/** Index des lignes, colonnes et diagonales d'une grille n × n. */
export function bingoLines(n: number) {
  const lines: number[][] = [];
  for (let i = 0; i < n; i++) {
    lines.push(Array.from({ length: n }, (_, j) => i * n + j));
    lines.push(Array.from({ length: n }, (_, j) => j * n + i));
  }
  lines.push(Array.from({ length: n }, (_, j) => j * n + j));
  lines.push(Array.from({ length: n }, (_, j) => j * n + (n - 1 - j)));
  return lines;
}

// ---------- Devinettes ----------
export const RIDDLES: { q: string; a: string }[] = [
  { q: 'Qu’est-ce qui a des dents mais ne mange jamais ?', a: 'Un peigne' },
  { q: 'Qu’est-ce qui monte et ne redescend jamais ?', a: 'L’âge' },
  { q: 'J’ai des piquants sur le dos et je me roule en boule. Qui suis-je ?', a: 'Le hérisson' },
  { q: 'Plus on m’enlève de terre, plus je deviens grand. Qui suis-je ?', a: 'Un trou' },
  { q: 'Je tombe sans jamais me faire mal. Qui suis-je ?', a: 'La pluie' },
  { q: 'J’ai un lit mais je ne dors jamais. Qui suis-je ?', a: 'Une rivière' },
  { q: 'Qu’est-ce qui a des feuilles mais n’est pas un arbre ?', a: 'Un livre' },
  { q: 'Qu’est-ce qui est à toi, mais que les autres utilisent plus que toi ?', a: 'Ton prénom' },
  { q: 'Je suis blanche, je tombe l’hiver et je fonds au soleil. Qui suis-je ?', a: 'La neige' },
  { q: 'Qu’est-ce qui a un cou mais pas de tête ?', a: 'Une bouteille' },
  { q: 'Qu’est-ce qui a des yeux mais ne voit rien ?', a: 'Une pomme de terre' },
  { q: 'Je suis pleine de trous et pourtant je retiens l’eau. Qui suis-je ?', a: 'Une éponge' },
  { q: 'Qu’est-ce qui se casse dès qu’on dit son nom ?', a: 'Le silence' },
  { q: 'J’avance tout doucement avec ma maison sur le dos. Qui suis-je ?', a: 'L’escargot' },
  { q: 'Je vole de fleur en fleur et je fabrique du miel. Qui suis-je ?', a: 'L’abeille' },
  { q: 'Je suis jaune, je brille le jour et je me couche le soir. Qui suis-je ?', a: 'Le Soleil' },
  { q: 'Je suis pleine le jour et vide la nuit. Qui suis-je ?', a: 'Une chaussure' },
  { q: 'Plus elle sèche, plus elle est mouillée. Qui est-ce ?', a: 'Une serviette' },
  { q: 'Je commence la nuit et je termine le matin. Qui suis-je ?', a: 'La lettre N' },
  { q: 'Je fais le tour du monde en restant dans mon coin. Qui suis-je ?', a: 'Un timbre' },
  { q: 'Qu’est-ce qui porte des lunettes sans avoir d’yeux ?', a: 'Le nez' },
  { q: 'Je suis orange et les lapins m’adorent. Qui suis-je ?', a: 'La carotte' },
  { q: 'J’ai un très long cou et je mange les feuilles en haut des arbres. Qui suis-je ?', a: 'La girafe' },
  { q: 'Qu’est-ce qui a des aiguilles mais ne coud jamais ?', a: 'Une horloge (ou un sapin !)' },
  { q: 'Qu’est-ce qui s’ouvre quand la pluie tombe ?', a: 'Le parapluie' },
  { q: 'Je ne parle pas, mais je réponds quand on me parle. Qui suis-je ?', a: 'L’écho' },
  { q: 'J’ai quatre pieds mais je ne marche jamais. Qui suis-je ?', a: 'Une table (ou une chaise)' },
  { q: 'Qu’est-ce qui court sans jamais avoir de jambes ?', a: 'L’eau du robinet' },
  { q: 'Je brille la nuit et je change de forme tous les soirs. Qui suis-je ?', a: 'La Lune' },
  { q: 'Qu’est-ce qui est plein de lettres mais n’a jamais rien lu ?', a: 'Une boîte aux lettres' },
];

// ---------- Ni oui ni non ----------
export const TRAP_QUESTIONS = [
  'Tu aimes les frites ?',
  'Tu es sûr ?',
  'C’est toi qui as mangé le dernier gâteau ?',
  'Tu as déjà vu un éléphant ?',
  'Il fait beau aujourd’hui ?',
  'Tu sais nager ?',
  'Tu aimes l’école ?',
  'C’est bientôt ton anniversaire ?',
  'Tu as faim ?',
  'Tu dors avec un doudou ?',
  'Le ciel est bleu ?',
  'Tu as bien compris la règle ?',
  'Tu as dit « non » tout à l’heure ?',
  'Tu t’es brossé les dents ce matin ?',
  'On est bientôt arrivés ?',
  'Tu veux une glace ?',
  'Deux plus deux, ça fait quatre ?',
  'Tu es fatigué ?',
  'Tu m’entends bien ?',
  'Tu as déjà fait du vélo ?',
  'Tu es prêt pour la question suivante ?',
  'Tu préfères le chocolat ?',
  'Tu as un animal à la maison ?',
  'C’est facile, ce jeu ?',
  'Tu veux arrêter ?',
];

// ---------- Plaques ----------
/** Lettres faciles pour commencer un mot (on évite W, X, Y, Z, K, Q). */
export const EASY_PLATE_LETTERS = 'ABCDEFGHJLMNPRST'.split('');
