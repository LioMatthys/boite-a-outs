/** Jeux sans écran pour les trajets en voiture. */
import type { L, Lang } from '@/i18n';

// ---------- Bingo de la route ----------
/** Les `id` sont enregistrés dans la grille en cours (`voiture.bingo`) : ne jamais les changer. */
export const BINGO: { id: string; emoji: string; label: L }[] = [
  { id: 'vache', emoji: '🐄', label: { fr: 'Vache', es: 'Vaca' } },
  { id: 'cheval', emoji: '🐴', label: { fr: 'Cheval', es: 'Caballo' } },
  { id: 'mouton', emoji: '🐑', label: { fr: 'Mouton', es: 'Oveja' } },
  { id: 'chien', emoji: '🐕', label: { fr: 'Chien', es: 'Perro' } },
  { id: 'oiseau', emoji: '🐦', label: { fr: 'Oiseau', es: 'Pájaro' } },
  { id: 'tracteur', emoji: '🚜', label: { fr: 'Tracteur', es: 'Tractor' } },
  { id: 'camion', emoji: '🚛', label: { fr: 'Camion', es: 'Camión' } },
  { id: 'moto', emoji: '🏍️', label: { fr: 'Moto', es: 'Moto' } },
  { id: 'velo', emoji: '🚲', label: { fr: 'Vélo', es: 'Bici' } },
  { id: 'bus', emoji: '🚌', label: { fr: 'Bus', es: 'Autobús' } },
  { id: 'pompiers', emoji: '🚒', label: { fr: 'Pompiers', es: 'Bomberos' } },
  { id: 'ambulance', emoji: '🚑', label: { fr: 'Ambulance', es: 'Ambulancia' } },
  { id: 'police', emoji: '🚓', label: { fr: 'Police', es: 'Policía' } },
  { id: 'campingcar', emoji: '🚐', label: { fr: 'Camping-car', es: 'Autocaravana' } },
  { id: 'rouge', emoji: '🚗', label: { fr: 'Voiture rouge', es: 'Coche rojo' } },
  { id: 'train', emoji: '🚆', label: { fr: 'Train', es: 'Tren' } },
  { id: 'avion', emoji: '✈️', label: { fr: 'Avion', es: 'Avión' } },
  { id: 'helico', emoji: '🚁', label: { fr: 'Hélicoptère', es: 'Helicóptero' } },
  { id: 'pont', emoji: '🌉', label: { fr: 'Pont', es: 'Puente' } },
  { id: 'eglise', emoji: '⛪', label: { fr: 'Clocher', es: 'Campanario' } },
  { id: 'chateau', emoji: '🏰', label: { fr: 'Château', es: 'Castillo' } },
  { id: 'stop', emoji: '🛑', label: { fr: 'Stop', es: 'Stop' } },
  { id: 'essence', emoji: '⛽', label: { fr: 'Station-service', es: 'Gasolinera' } },
  { id: 'travaux', emoji: '🚧', label: { fr: 'Travaux', es: 'Obras' } },
  { id: 'tournesol', emoji: '🌻', label: { fr: 'Tournesols', es: 'Girasoles' } },
  // en Espagne, les enfants appellent les éoliennes des « molinos »
  { id: 'eolienne', emoji: '💨', label: { fr: 'Éolienne', es: 'Molino de viento' } },
  { id: 'riviere', emoji: '🌊', label: { fr: 'Rivière', es: 'Río' } },
  { id: 'montagne', emoji: '⛰️', label: { fr: 'Montagne', es: 'Montaña' } },
  { id: 'foret', emoji: '🌲', label: { fr: 'Forêt', es: 'Bosque' } },
  { id: 'ballon', emoji: '🎈', label: { fr: 'Ballon', es: 'Globo' } },
  { id: 'rondpoint', emoji: '🔄', label: { fr: 'Rond-point', es: 'Rotonda' } },
  { id: 'bateau', emoji: '⛵', label: { fr: 'Bateau', es: 'Barco' } },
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
/** En espagnol : de vraies « adivinanzas » traditionnelles, pas les devinettes françaises traduites. */
export const RIDDLES: L<{ q: string; a: string }[]> = {
  fr: [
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
  ],
  es: [
    { q: 'Oro parece, plata no es. ¿Qué es?', a: 'El plátano' },
    { q: 'Blanco por dentro, verde por fuera. Si quieres que te lo diga, espera.', a: 'La pera' },
    { q: 'Tiene dientes y no come, tiene barba y no es hombre. ¿Qué es?', a: 'El ajo' },
    { q: 'Agua pasa por mi casa, cate de mi corazón. ¿Qué es?', a: 'El aguacate' },
    { q: 'Te la digo y no me entiendes, te la repito y no me comprendes.', a: 'La tela' },
    { q: 'Redondo, redondo, barril sin fondo. ¿Qué es?', a: 'El anillo' },
    { q: 'Vuela sin alas, silba sin boca y nadie lo puede ver. ¿Qué es?', a: 'El viento' },
    { q: 'Tengo agujas y no sé coser, tengo números y no sé leer. ¿Quién soy?', a: 'El reloj' },
    { q: 'Soy ave y soy llana, pero no tengo pico ni alas. ¿Quién soy?', a: 'La avellana' },
    { q: 'En el campo me crié, atada con verdes lazos; el que llora por mí me está partiendo en pedazos.', a: 'La cebolla' },
    { q: 'Sale de la sala, entra en la cocina, meneando la cola como una gallina.', a: 'La escoba' },
    { q: 'Una vieja con un diente que llama a toda la gente. ¿Qué es?', a: 'La campana' },
    { q: 'Una cajita chiquita, blanca como la cal: todos la saben abrir, nadie la sabe cerrar.', a: 'El huevo' },
    { q: 'Dos niñas asomaditas, cada una a su ventana; lo ven y lo cuentan todo sin decir una palabra.', a: 'Los ojos' },
    { q: '¿Qué es lo que, cuanto más le quitas, más grande se hace?', a: 'Un agujero' },
    { q: 'Tiene hojas y no es árbol, tiene lomo y no es caballo. ¿Qué es?', a: 'El libro' },
    { q: 'Pequeña como un ratón, y guarda la casa como un león. ¿Qué es?', a: 'La llave' },
    { q: 'Muchas lamparitas muy bien colgaditas, siempre encendidas y nadie las atiza.', a: 'Las estrellas' },
    { q: 'Lleva su casa a cuestas, camina sin tener patas y deja su huella con un hilito de plata.', a: 'El caracol' },
    { q: 'Zumba que te zumba, van y vienen sin descanso, de flor en flor trajinando y nuestra vida endulzando.', a: 'Las abejas' },
    { q: 'Es la reina de los mares, su dentadura es muy buena, y por no ir nunca vacía, siempre dicen que va llena.', a: 'La ballena' },
    { q: 'Tiene cuello y no tiene cabeza, tiene brazos y no tiene manos. ¿Qué es?', a: 'La camisa' },
    { q: 'Salgo por las noches, tengo grandes ojos, cara seria y mucho saber. ¿Quién soy?', a: 'El búho' },
    { q: 'Tiene corona y no es rey, tiene escamas y no es pez. ¿Qué es?', a: 'La piña' },
    { q: 'En lo alto vive, en lo alto mora, en lo alto teje la tejedora.', a: 'La araña' },
    { q: 'Cuatro patas tiene y no puede andar; tiene cabecera y no sabe hablar.', a: 'La cama' },
    { q: 'Un señor gordito, muy coloradito, no toma café, siempre toma té.', a: 'El tomate' },
    { q: 'Sube llena y baja vacía; si no se da prisa, la sopa se enfría.', a: 'La cuchara' },
    { q: 'Salta y salta, y la colita le falta. ¿Quién es?', a: 'La rana' },
    { q: 'Orejas largas, rabo cortito, corro y salto muy ligerito. ¿Quién soy?', a: 'El conejo' },
    { q: 'Cien amigos tengo, todos en una tabla; si no los tocas, no te dicen nada.', a: 'El piano' },
  ],
};

// ---------- Ni oui ni non ----------
/** En espagnol, le jeu devient « Ni sí ni no » : des questions qui poussent à répondre « sí » ou « no ». */
export const TRAP_QUESTIONS: L<string[]> = {
  fr: [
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
  ],
  // tournures sans accord masculin/féminin (« ¿Seguro? », « ¿Tienes sueño? »), et le « ¿A que…? » qui appelle un « sí »
  es: [
    '¿Te gustan las patatas fritas?',
    '¿Seguro?',
    '¿Te has comido tú la última galleta?',
    '¿Has visto alguna vez un elefante?',
    '¿Hace bueno hoy?',
    '¿Sabes nadar?',
    '¿Te gusta el cole?',
    '¿Falta poco para tu cumpleaños?',
    '¿Tienes hambre?',
    '¿Duermes con un peluche?',
    '¿El cielo es azul?',
    '¿Has entendido bien las reglas?',
    '¿Has dicho «no» hace un momento?',
    '¿Te has lavado los dientes esta mañana?',
    '¿Queda mucho para llegar?',
    '¿Quieres un helado?',
    '¿Dos más dos son cuatro?',
    '¿Tienes sueño?',
    '¿Me oyes bien?',
    '¿Sabes montar en bici?',
    '¿Pasamos a la siguiente pregunta?',
    '¿Prefieres el chocolate?',
    '¿Tienes una mascota en casa?',
    '¿A que este juego es fácil?',
    '¿Quieres dejarlo ya?',
    '¿Te gusta la tortilla de patatas?',
  ],
};

// ---------- Plaques ----------
export type Plate = { letters: string[]; digits: number[] };

/**
 * Plaques du pays de la langue : en France AA-123-AA (4 lettres, 3 chiffres),
 * en Espagne 1234 BCD (4 chiffres, puis 3 consonnes : les plaques espagnoles n'ont pas de voyelles).
 * Lettres faciles pour commencer un mot : on évite W, X, Y, Z, K, Q.
 */
export const PLATES: L<{ letters: string[]; nLetters: number; nDigits: number; country: string }> = {
  fr: { letters: 'ABCDEFGHJLMNPRST'.split(''), nLetters: 4, nDigits: 3, country: 'F' },
  es: { letters: 'BCDFGHJLMNPRSTV'.split(''), nLetters: 3, nDigits: 4, country: 'E' },
};

/** Nouvelle plaque au format du pays ; chiffres de 1 à 9 (pas de 0, pour le calcul de la somme). */
export function newPlate(lang: Lang, random: () => number = Math.random): Plate {
  const p = PLATES[lang];
  return {
    letters: Array.from({ length: p.nLetters }, () => p.letters[Math.floor(random() * p.letters.length)]),
    digits: Array.from({ length: p.nDigits }, () => 1 + Math.floor(random() * 9)),
  };
}

/** Texte de la plaque : « AB-123-CD » en France, « 1234 BCD » en Espagne. */
export function plateText(lang: Lang, plate: Plate) {
  const digits = plate.digits.join('');
  const letters = plate.letters.join('');
  return lang === 'es' ? `${digits} ${letters}` : `${letters.slice(0, 2)}-${digits}-${letters.slice(2)}`;
}
