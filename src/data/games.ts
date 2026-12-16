import type { Href } from 'expo-router';
import type { IconName } from '@/components/ui';
import type { L, Lang } from '@/i18n';
import type { GradientName } from '@/theme';
import { adventDay } from './avent';

// ---------- Catalogue ----------
export const GAMES: {
  id: string;
  title: L;
  /** nom court, pour l'accueil quand le titre est trop long */
  short?: L;
  desc: L;
  age: L;
  players: L;
  duration: L;
  icon: IconName;
  gradient: GradientName;
  href: Href;
}[] = [
  {
    id: 'avent',
    title: { fr: 'Calendrier de l’Avent', es: 'Calendario de Adviento' },
    short: { fr: 'Avent', es: 'Adviento' },
    desc: {
      fr: 'Une case à ouvrir chaque jour jusqu’à Noël, avec un objet de Noël caché derrière.',
      es: 'Una casilla que abrir cada día hasta Navidad, con un objeto navideño escondido detrás.',
    },
    age: { fr: 'Tous âges', es: 'Todas las edades' },
    players: { fr: 'Toute la famille', es: 'Toda la familia' },
    duration: { fr: '1 min par jour', es: '1 min al día' },
    icon: 'gift',
    gradient: 'avent',
    href: '/jeux/avent',
  },
  {
    id: 'petit-bac',
    title: { fr: 'Petit bac', es: 'Stop' },
    desc: {
      fr: 'Une lettre, des catégories : trouvez un mot pour chacune avant la fin du chrono.',
      es: 'Una letra y varias categorías: busca una palabra para cada una antes de que acabe el tiempo.',
    },
    age: { fr: 'Dès 7 ans', es: 'Desde 7 años' },
    players: { fr: '2 joueurs et +', es: '2 jugadores o más' },
    duration: { fr: '15 min', es: '15 min' },
    icon: 'pencil',
    gradient: 'petitBac',
    href: '/jeux/petit-bac',
  },
  {
    id: 'times-up',
    title: { fr: 'Trois manches', es: 'Tres rondas' },
    desc: {
      fr: 'Faites deviner les mêmes cartes en trois manches : décrire, un seul mot, mimer.',
      es: 'Hacer adivinar las mismas cartas en tres rondas: describir, una sola palabra y mímica.',
    },
    age: { fr: 'Dès 8 ans', es: 'Desde 8 años' },
    players: { fr: '4 joueurs et +', es: '4 jugadores o más' },
    duration: { fr: '30 min', es: '30 min' },
    icon: 'timer',
    gradient: 'timesUp',
    href: '/jeux/times-up',
  },
  {
    id: 'devine-qui',
    title: { fr: 'Devine qui', es: 'Adivina' },
    desc: {
      fr: 'Téléphone sur le front ou mimes : parfait pour les plus petits.',
      es: 'Móvil en la frente o mímica: perfecto para los más pequeños.',
    },
    age: { fr: 'Dès 4 ans', es: 'Desde 4 años' },
    players: { fr: '2 joueurs et +', es: '2 jugadores o más' },
    duration: { fr: '5 min', es: '5 min' },
    icon: 'happy',
    gradient: 'devine',
    href: '/jeux/devine-qui',
  },
  {
    id: 'histoires',
    title: { fr: 'Histoires', es: 'Cuentos' },
    desc: {
      fr: 'Tirez un héros, un lieu, un objet magique et un rebondissement, puis inventez l’histoire ensemble.',
      es: 'Saca un héroe, un lugar, un objeto mágico y una sorpresa, y luego inventa la historia en familia.',
    },
    age: { fr: 'Dès 4 ans', es: 'Desde 4 años' },
    players: { fr: '1 joueur et +', es: '1 jugador o más' },
    duration: { fr: '10 min', es: '10 min' },
    icon: 'book',
    gradient: 'histoires',
    href: '/jeux/histoires',
  },
  {
    id: 'voiture',
    title: { fr: 'En voiture', es: 'En el coche' },
    desc: {
      fr: 'Bingo de la route, devinettes et plaques pour les trajets.',
      es: 'Bingo de carretera, adivinanzas y matrículas para los viajes.',
    },
    age: { fr: 'Dès 4 ans', es: 'Desde 4 años' },
    players: { fr: '2 joueurs et +', es: '2 jugadores o más' },
    duration: { fr: 'Tout le trajet', es: 'Todo el viaje' },
    icon: 'car',
    gradient: 'voiture',
    href: '/jeux/voiture',
  },
  {
    id: 'des',
    title: { fr: 'Dés & tirage', es: 'Dados y sorteo' },
    desc: {
      fr: 'Dés, « qui commence ? » avec les doigts, roue de la chance.',
      es: 'Dados, «¿quién empieza?» con los dedos y ruleta de la suerte.',
    },
    age: { fr: 'Tous âges', es: 'Todas las edades' },
    players: { fr: 'Pour tous vos jeux', es: 'Para todos tus juegos' },
    duration: { fr: '—', es: '—' },
    icon: 'dice',
    gradient: 'des',
    href: '/jeux/des',
  },
];

/** Jeux de saison : le calendrier de l'Avent n'existe que du 1er au 25 décembre. */
export const isGameInSeason = (id: string, today: Date) => id !== 'avent' || adventDay(today) !== null;

// ---------- roue du tirage (Dés & tirage) ----------

export const WHEEL_KEY = 'roue.entries';
/** Cases enregistrées par défaut, avec des prénoms d'exemple : la roue n'a jamais été modifiée. */
export const WHEEL_SAMPLE: L<string[]> = { fr: ['Papa', 'Maman', 'Léa', 'Tom'], es: ['Papá', 'Mamá', 'Lucía', 'Hugo'] };
const PARENTS: L<string[]> = { fr: ['Papa', 'Maman'], es: ['Papá', 'Mamá'] };

/** Cases choisies par l'utilisateur, ou `null` si la roue n'a jamais été modifiée (ou est illisible). */
function customWheel(stored: unknown): string[] | null {
  const list = Array.isArray(stored) && stored.every((e) => typeof e === 'string') ? (stored as string[]) : null;
  const untouched =
    !list || Object.values(WHEEL_SAMPLE).some((d) => d.length === list.length && d.every((e, i) => e === list[i]));
  return untouched ? null : list;
}

/**
 * Cases affichées sur la roue. Tant qu'elle n'a pas été modifiée, elle suit la famille : Papa, Maman
 * et les enfants enregistrés, dans la langue courante. Une roue modifiée s'affiche telle quelle
 * (elle suit les enfants ajoutés ou retirés par `wheelAfterFamilyChange`).
 */
export const wheelEntries = (stored: unknown, lang: Lang, kids: string[]): string[] =>
  customWheel(stored) ?? [...PARENTS[lang], ...kids];

const sameName = (a: string, b: string) => a.trim().toLocaleLowerCase('fr') === b.trim().toLocaleLowerCase('fr');
const hasName = (list: readonly string[], name: string) => list.some((n) => sameName(n, name));

/**
 * Roue à enregistrer quand la famille change (prénoms avant, puis après) : un enfant ajouté y entre, un enfant
 * retiré en sort. Les autres cases ne bougent pas : un prénom enlevé de la roue à la main n'y revient pas.
 * Une roue sans aucun prénom de la famille (desserts, gages…) n'est pas touchée.
 */
export function wheelAfterFamilyChange(stored: unknown, before: string[], after: string[]): unknown {
  const list = customWheel(stored);
  // jamais modifiée : elle suit déjà la famille à l'affichage
  if (!list) return stored;
  const family = [...PARENTS.fr, ...PARENTS.es, ...before];
  if (!list.some((e) => hasName(family, e))) return stored;
  const gone = before.filter((n) => !hasName(after, n));
  const kept = list.filter((e) => !hasName(gone, e));
  const added = after.filter((n) => !hasName(before, n) && !hasName(kept, n));
  const next = [...kept, ...added];
  // moins de deux cases : la roue ne tourne plus, elle repart de la famille
  return next.length < 2 ? WHEEL_SAMPLE.fr : next;
}

// ---------- Petit bac ----------
/**
 * Catégories intégrées. Les catégories choisies ('bac.categories') et ajoutées ('bac.extra') sont enregistrées
 * par leur nom : le nom français sert d'identifiant d'une catégorie intégrée, quelle que soit la langue affichée.
 */
export const BAC_CATEGORIES: L[] = [
  { fr: 'Prénom', es: 'Nombre' },
  { fr: 'Animal', es: 'Animal' },
  { fr: 'Pays', es: 'País' },
  { fr: 'Ville', es: 'Ciudad' },
  { fr: 'Fruit ou légume', es: 'Fruta o verdura' },
  { fr: 'Métier', es: 'Profesión' },
  { fr: 'Couleur', es: 'Color' },
  { fr: 'Objet de la maison', es: 'Cosa de casa' },
  { fr: 'Sport', es: 'Deporte' },
  { fr: 'Marque', es: 'Marca' },
  { fr: 'Personnage célèbre', es: 'Famoso o famosa' },
  { fr: 'Plat ou dessert', es: 'Comida o postre' },
  { fr: 'Instrument de musique', es: 'Instrumento musical' },
  { fr: 'Moyen de transport', es: 'Medio de transporte' },
  { fr: 'Vêtement', es: 'Prenda de ropa' },
  { fr: 'Fleur ou plante', es: 'Flor o planta' },
  { fr: 'Dessin animé', es: 'Dibujos animados' },
  // « pica » : ce qui pique, gratte ou est épicé, comme en français
  { fr: 'Chose qui pique', es: 'Algo que pica' },
  { fr: 'Chose froide', es: 'Algo frío' },
  { fr: 'Partie du corps', es: 'Parte del cuerpo' },
];
/** Catégories cochées au premier lancement (identifiants : noms français). */
export const BAC_DEFAULT = ['Prénom', 'Animal', 'Pays', 'Fruit ou légume', 'Métier', 'Objet de la maison'];

/** Catégorie intégrée qui correspond à un nom enregistré, reconnu en français ou en espagnol. */
export const bacCategory = (name: string): L | undefined => BAC_CATEGORIES.find((c) => c.fr === name || c.es === name);
/** Nom à enregistrer : le nom français d'une catégorie intégrée, sinon le nom saisi tel quel. */
export const bacKey = (name: string) => bacCategory(name)?.fr ?? name;
/** Nom affiché dans la langue choisie ; une catégorie ajoutée par l'utilisateur reste telle quelle. */
export const bacLabel = (name: string, lang: Lang) => bacCategory(name)?.[lang] ?? name;

/**
 * Lettres tirées au sort. En espagnol, le Ñ est exclu du tirage (presque aucun mot ne commence par Ñ) ;
 * le Z y est facile (zorro, Zaragoza, zanahoria…), mais le Q reste difficile.
 */
export const LETTERS: L<string[]> = {
  fr: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  es: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
};
/** Lettres écartées avec l'option « Lettres faciles ». */
export const HARD_LETTERS: L<string[]> = {
  fr: ['K', 'Q', 'W', 'X', 'Y', 'Z'],
  es: ['K', 'Q', 'W', 'X', 'Y'],
};

// ---------- Trois manches ----------
/** En espagnol : personnages et références connus des familles en Espagne, pas la liste française traduite. */
export const TIMESUP_WORDS: L<string[]> = {
  fr: [
    // personnages et célébrités connus des familles
    'Astérix', 'Obélix', 'Tintin', 'Milou', 'Le Petit Prince', 'Père Noël', 'Cendrillon',
    'Blanche-Neige', 'Pinocchio', 'Le Chat botté', 'Barbe-Bleue', 'Robin des Bois',
    'Napoléon', 'Louis XIV', 'Jeanne d’Arc', 'Albert Einstein', 'Mozart', 'Picasso',
    'Léonard de Vinci', 'Victor Hugo', 'Jules Verne', 'Molière', 'Cléopâtre', 'Toutânkhamon',
    'Christophe Colomb', 'Marie Curie', 'Charlie Chaplin', 'Le Petit Chaperon rouge',
    'Le grand méchant loup', 'Les trois petits cochons', 'Hansel et Gretel', 'Boucle d’or',
    'Aladdin', 'Peter Pan', 'Capitaine Crochet', 'Alice au pays des merveilles',
    'Sherlock Holmes', 'Zorro', 'Tarzan', 'Dracula', 'Frankenstein', 'Le roi Arthur',
    'Merlin l’enchanteur', 'La fée Clochette', 'Le lapin de Pâques', 'La petite souris',
    'Un pirate', 'Un chevalier', 'Une sorcière', 'Un dragon', 'Une licorne', 'Un fantôme',
    'Un robot', 'Un extraterrestre', 'Un astronaute', 'Un clown', 'Un magicien',
    'Une sirène', 'Un vampire', 'Un dinosaure', 'Un cow-boy', 'Un ninja', 'Un viking',
    'Un pharaon', 'Un super-héros', 'Un mime', 'Un pompier', 'Un boulanger', 'Un dentiste',
    'Un chef cuisinier', 'Un facteur', 'Un policier', 'Un vétérinaire', 'Un jardinier',
    // objets / lieux / actions
    'La tour Eiffel', 'Le Mont-Saint-Michel', 'La Joconde', 'Les pyramides', 'La Lune',
    'Un arc-en-ciel', 'Un volcan', 'Une montgolfière', 'Un sous-marin', 'Une fusée',
    'Un trampoline', 'Un toboggan', 'Une cabane', 'Un château fort', 'Un igloo',
    'Une brosse à dents', 'Un parapluie', 'Un aspirateur', 'Une machine à laver',
    'Un sèche-cheveux', 'Une trottinette', 'Un bonhomme de neige', 'Une boule de neige',
    'Un gâteau d’anniversaire', 'Une crêpe', 'Une raclette', 'Un croissant', 'Une pizza',
    'Un pique-nique', 'Le loup-garou', 'Cache-cache', 'Un câlin', 'Un éternuement',
    'Le hoquet', 'Une bataille d’oreillers', 'Faire la vaisselle', 'Ranger sa chambre',
    'Se brosser les dents', 'Le réveil qui sonne', 'Un embouteillage', 'Une panne d’électricité',
    'Les montagnes russes', 'La plage', 'Le cirque', 'Le zoo', 'Une colonie de vacances',
    'Un kangourou', 'Une girafe', 'Un pingouin', 'Un paresseux', 'Une pieuvre',
    'Un hérisson', 'Un perroquet', 'Un crocodile', 'Un escargot', 'Une méduse',
    'Un caméléon', 'Une coccinelle', 'Un flamant rose', 'Un panda', 'Un chameau',
  ],
  es: [
    // personnages et célébrités connus des familles en Espagne
    'Mortadelo', 'Filemón', 'Zipi y Zape', 'Don Quijote', 'Sancho Panza', 'Pocoyó', 'Heidi',
    'Bob Esponja', 'Papá Noel', 'Los Reyes Magos', 'El Ratoncito Pérez', 'Cenicienta',
    'Blancanieves', 'Pinocho', 'El Gato con Botas', 'Caperucita Roja', 'El lobo feroz',
    'Los tres cerditos', 'Ricitos de Oro', 'Hansel y Gretel', 'Aladino', 'Peter Pan',
    'El capitán Garfio', 'Alicia en el País de las Maravillas', 'El Principito', 'Robin Hood',
    'El Zorro', 'Tarzán', 'Drácula', 'Frankenstein', 'El rey Arturo', 'El mago Merlín',
    'Campanilla', 'Sherlock Holmes', 'Cristóbal Colón', 'El Cid', 'Cervantes', 'Picasso',
    'Dalí', 'Velázquez', 'Gaudí', 'Albert Einstein', 'Mozart', 'Leonardo da Vinci',
    'Cleopatra', 'Tutankamón', 'Napoleón', 'Marie Curie', 'Charlie Chaplin', 'Julio Verne',
    'Rafa Nadal', 'Fernando Alonso',
    'Un pirata', 'Un caballero', 'Una bruja', 'Un dragón', 'Un unicornio', 'Un fantasma',
    'Un robot', 'Un extraterrestre', 'Un astronauta', 'Un payaso', 'Un mago',
    'Una sirena', 'Un vampiro', 'Un dinosaurio', 'Un vaquero', 'Un ninja', 'Un vikingo',
    'Un faraón', 'Un superhéroe', 'Un mimo', 'Un bombero', 'Un panadero', 'Un dentista',
    'Un cocinero', 'Un cartero', 'Un policía', 'Un veterinario', 'Un socorrista',
    // objets / lieux / fêtes / actions
    'La Sagrada Familia', 'La Alhambra', 'La Gioconda', 'Las pirámides', 'La Luna',
    'Un arcoíris', 'Un volcán', 'Un globo aerostático', 'Un submarino', 'Un cohete',
    'Una cama elástica', 'Un tobogán', 'Una cabaña', 'Un castillo', 'Un iglú',
    'Un cepillo de dientes', 'Un paraguas', 'Una aspiradora', 'Una lavadora',
    'Un secador de pelo', 'Un patinete', 'Un muñeco de nieve', 'Una tarta de cumpleaños',
    'Una tortilla de patatas', 'Una paella', 'Churros con chocolate', 'El roscón de Reyes',
    'Una pizza', 'Un bocadillo', 'El hombre lobo', 'El escondite', 'Un abrazo', 'Un estornudo',
    'El hipo', 'Una guerra de almohadas', 'Fregar los platos', 'Ordenar la habitación',
    'Lavarse los dientes', 'El despertador que suena', 'Un atasco', 'Un apagón',
    'La montaña rusa', 'La playa', 'El circo', 'El zoo', 'Un campamento de verano',
    'Las uvas de Nochevieja', 'La siesta', 'Bailar sevillanas', 'La cabalgata de Reyes', 'La Tomatina',
    'Un canguro', 'Una jirafa', 'Un pingüino', 'Un perezoso', 'Un pulpo',
    'Un erizo', 'Un loro', 'Un cocodrilo', 'Un caracol', 'Una medusa',
    'Un camaleón', 'Una mariquita', 'Un flamenco', 'Un panda', 'Un camello',
  ],
};

// ---------- Devine qui / mimes ----------
/**
 * Une carte : le mot dans chaque langue, et un dessin (emoji) pour les enfants qui ne lisent pas encore.
 * Le mot français sert d'identifiant (cartes déjà vues, 'devine.seen') : changer de langue ne relance pas le tour.
 */
export type GuessCard = { word: L; emoji: string };

const card = (fr: string, es: string, emoji: string): GuessCard => ({ word: { fr, es }, emoji });

export const GUESS_THEMES: { id: string; label: L; emoji: string; cards: GuessCard[] }[] = [
  {
    id: 'animaux',
    label: { fr: 'Animaux', es: 'Animales' },
    emoji: '🐘',
    cards: [
      card('Chat', 'Gato', '🐱'), card('Chien', 'Perro', '🐶'), card('Lion', 'León', '🦁'),
      card('Éléphant', 'Elefante', '🐘'), card('Singe', 'Mono', '🐵'), card('Serpent', 'Serpiente', '🐍'),
      card('Grenouille', 'Rana', '🐸'), card('Lapin', 'Conejo', '🐰'), card('Poule', 'Gallina', '🐔'),
      card('Vache', 'Vaca', '🐮'), card('Cochon', 'Cerdo', '🐷'), card('Cheval', 'Caballo', '🐴'),
      card('Canard', 'Pato', '🦆'), card('Ours', 'Oso', '🐻'), card('Tigre', 'Tigre', '🐯'),
      card('Girafe', 'Jirafa', '🦒'), card('Kangourou', 'Canguro', '🦘'), card('Pingouin', 'Pingüino', '🐧'),
      card('Requin', 'Tiburón', '🦈'), card('Dauphin', 'Delfín', '🐬'), card('Papillon', 'Mariposa', '🦋'),
      card('Abeille', 'Abeja', '🐝'), card('Araignée', 'Araña', '🕷️'), card('Hibou', 'Búho', '🦉'),
      card('Souris', 'Ratón', '🐭'), card('Tortue', 'Tortuga', '🐢'), card('Crabe', 'Cangrejo', '🦀'),
      card('Gorille', 'Gorila', '🦍'), card('Zèbre', 'Cebra', '🦓'), card('Mouton', 'Oveja', '🐑'),
      card('Escargot', 'Caracol', '🐌'), card('Crocodile', 'Cocodrilo', '🐊'), card('Hérisson', 'Erizo', '🦔'),
      card('Panda', 'Panda', '🐼'), card('Renard', 'Zorro', '🦊'), card('Baleine', 'Ballena', '🐳'),
      card('Pieuvre', 'Pulpo', '🐙'), card('Coccinelle', 'Mariquita', '🐞'), card('Chauve-souris', 'Murciélago', '🦇'),
      card('Koala', 'Koala', '🐨'), card('Hippopotame', 'Hipopótamo', '🦛'), card('Flamant rose', 'Flamenco', '🦩'),
      card('Perroquet', 'Loro', '🦜'), card('Écureuil', 'Ardilla', '🐿️'), card('Chameau', 'Camello', '🐫'),
      card('Paresseux', 'Perezoso', '🦥'),
    ],
  },
  {
    id: 'metiers',
    label: { fr: 'Métiers', es: 'Profesiones' },
    emoji: '👩‍🚒',
    cards: [
      card('Pompier', 'Bombero', '👨‍🚒'), card('Médecin', 'Médico', '🩺'), card('Boulanger', 'Panadero', '👨‍🍳🥖'),
      card('Maîtresse', 'Maestra', '👩‍🏫'), card('Policier', 'Policía', '👮'), card('Facteur', 'Cartero', '📬'),
      card('Coiffeur', 'Peluquero', '💈✂️'), card('Cuisinier', 'Cocinero', '👨‍🍳'), card('Pilote', 'Piloto', '👨‍✈️'),
      card('Astronaute', 'Astronauta', '👨‍🚀'), card('Jardinier', 'Jardinera', '👩‍🌾🌷'), card('Peintre', 'Pintor', '👨‍🎨'),
      card('Musicien', 'Músico', '🎷🎶'), card('Dentiste', 'Dentista', '🦷'), card('Vétérinaire', 'Veterinario', '🐶🩺'),
      card('Plombier', 'Fontanero', '🔧🪠'), card('Chauffeur de bus', 'Conductor de autobús', '🚍'),
      card('Agriculteur', 'Agricultor', '👨‍🌾🚜'), card('Footballeur', 'Futbolista', '🏃⚽'), card('Danseuse', 'Bailarina', '💃'),
      card('Photographe', 'Fotógrafo', '📸'), card('Serveur', 'Camarero', '🤵🍽️'), card('Magicien', 'Mago', '🎩🐇'),
      card('Clown', 'Payaso', '🤡'), card('Maçon', 'Albañil', '👷🧱'), card('Pêcheur', 'Pescador', '🎣🐟'),
      card('Infirmière', 'Enfermera', '👩‍⚕️'), card('Chanteur', 'Cantante', '👨‍🎤'), card('Mécanicien', 'Mecánico', '👨‍🔧'),
      card('Scientifique', 'Científica', '👩‍🔬'), card('Informaticienne', 'Programadora', '👩‍💻'),
      card('Détective', 'Detective', '🕵️'), card('Caissière', 'Cajera', '🧾💶'), card('Marchand de glaces', 'Heladero', '🍦'),
      card('Pâtissier', 'Pastelero', '👨‍🍳🧁'), card('Fleuriste', 'Florista', '💐'), card('Chauffeur de taxi', 'Taxista', '🚖'),
      card('Marin', 'Marinero', '⚓'), card('Explorateur', 'Explorador', '🧭'), card('Éboueur', 'Basurero', '🗑️🚛'),
      card('Livreur', 'Repartidor', '🛵📦'), card('Couturière', 'Costurera', '🧵🪡'),
    ],
  },
  {
    id: 'actions',
    // « mimar » veut dire « câliner » en espagnol : on dit « imitar »
    label: { fr: 'Actions à mimer', es: 'Acciones para imitar' },
    emoji: '🤸',
    cards: [
      card('Nager', 'Nadar', '🏊'), card('Dormir', 'Dormir', '😴'), card('Manger une glace', 'Comer un helado', '😋🍦'),
      card('Se brosser les dents', 'Lavarse los dientes', '🪥'), card('Faire du vélo', 'Montar en bici', '🚴'),
      card('Jouer de la guitare', 'Tocar la guitarra', '🎸'), card('Pleurer', 'Llorar', '😭'), card('Rire', 'Reír', '😂'),
      card('Éternuer', 'Estornudar', '🤧'), card('Danser', 'Bailar', '🕺'), card('Courir', 'Correr', '🏃'),
      card('Sauter à la corde', 'Saltar a la comba', '🪢'), card('Pêcher', 'Pescar', '🎣'), card('Conduire', 'Conducir', '🚗💨'),
      card('Lire un livre', 'Leer un libro', '📖'), card('Téléphoner', 'Hablar por teléfono', '📞'),
      card('Prendre une douche', 'Ducharse', '🚿'), card('Faire du ski', 'Esquiar', '⛷️'),
      card('Jouer au foot', 'Jugar al fútbol', '⚽🥅'), card('Peindre', 'Pintar', '🖌️'), card('Cuisiner', 'Cocinar', '🍳'),
      card('Se coiffer', 'Peinarse', '👧🪞'), card('Avoir froid', 'Tener frío', '🥶'), card('Avoir peur', 'Tener miedo', '😱'),
      card('Faire du yoga', 'Hacer yoga', '🧘'), card('Promener le chien', 'Pasear al perro', '🚶🐕'),
      card('Souffler les bougies', 'Soplar las velas', '🎂'), card('Faire un bonhomme de neige', 'Hacer un muñeco de nieve', '⛄'),
      card('Bâiller', 'Bostezar', '🥱'), card('Applaudir', 'Aplaudir', '👏'), card('Faire la vaisselle', 'Fregar los platos', '🍽️🧽'),
      card('Se laver les mains', 'Lavarse las manos', '🧼👐'), card('Faire un câlin', 'Dar un abrazo', '🤗'),
      card('Jongler', 'Hacer malabares', '🤹'), card('Faire la roue', 'Hacer la rueda', '🤸'), card('Escalader', 'Escalar', '🧗'),
      card('Ramer', 'Remar', '🚣'), card('Faire un bisou', 'Dar un beso', '😘'), card('Chuchoter', 'Susurrar', '🤫'),
      card('Avoir chaud', 'Tener calor', '🥵'), card('Être en colère', 'Estar enfadado', '😡'), card('Tricoter', 'Tejer', '🧶'),
      card('Dire au revoir', 'Decir adiós', '👋'), card('Bricoler', 'Hacer bricolaje', '🧰'),
    ],
  },
  {
    id: 'objets',
    label: { fr: 'Objets', es: 'Objetos' },
    emoji: '🧸',
    cards: [
      card('Parapluie', 'Paraguas', '☂️'), card('Ballon', 'Globo', '🎈'), card('Téléphone', 'Móvil', '📱'),
      card('Lunettes', 'Gafas', '👓'), card('Chaussette', 'Calcetín', '🧦'), card('Brosse à dents', 'Cepillo de dientes', '🪥'),
      card('Clé', 'Llave', '🔑'), card('Lampe', 'Lámpara', '💡'), card('Ciseaux', 'Tijeras', '✂️'),
      card('Fourchette', 'Tenedor', '🍴'), card('Livre', 'Libro', '📕'), card('Chaise', 'Silla', '🪑'),
      card('Vélo', 'Bicicleta', '🚲'), card('Montre', 'Reloj', '⌚'), card('Chapeau', 'Sombrero', '👒'),
      card('Peigne', 'Peine', '💇‍♀️'), card('Bougie', 'Vela', '🕯️'), card('Tambour', 'Tambor', '🥁'),
      card('Guitare', 'Guitarra', '🎸'), card('Doudou', 'Peluche', '🧸'), card('Cartable', 'Mochila', '🎒'),
      card('Oreiller', 'Almohada', '🛏️'), card('Réveil', 'Despertador', '⏰'), card('Arrosoir', 'Regadera', '🌱💧'),
      // 🥘 : en Espagne, c'est la poêle à paella
      card('Casserole', 'Paellera', '🥘'), card('Trottinette', 'Patinete', '🛴'), card('Appareil photo', 'Cámara de fotos', '📷'),
      card('Balai', 'Escoba', '🧹'), card('Ordinateur', 'Ordenador', '💻'), card('Crayon', 'Lápiz', '✏️'),
      card('Cadeau', 'Regalo', '🎁'), card('Seau', 'Cubo', '🪣'), card('Échelle', 'Escalera', '🪜'),
      card('Marteau', 'Martillo', '🔨'), card('Loupe', 'Lupa', '🔍'), card('Aimant', 'Imán', '🧲'),
      card('Cuillère', 'Cuchara', '🥄'), card('Biberon', 'Biberón', '🍼'), card('Cerf-volant', 'Cometa', '🪁'),
      card('Puzzle', 'Puzle', '🧩'), card('Valise', 'Maleta', '🧳'), card('Écharpe', 'Bufanda', '🧣'),
      card('Trompette', 'Trompeta', '🎺'), card('Piano', 'Piano', '🎹'),
    ],
  },
  {
    id: 'contes',
    label: { fr: 'Contes & personnages', es: 'Cuentos y personajes' },
    emoji: '🧚',
    cards: [
      card('Le Petit Chaperon rouge', 'Caperucita Roja', '👧🐺'), card('Le loup', 'El lobo', '🐺'),
      card('Cendrillon', 'Cenicienta', '👠🎃'), card('Blanche-Neige', 'Blancanieves', '👸🍎'), card('Pinocchio', 'Pinocho', '🤥'),
      card('Peter Pan', 'Peter Pan', '🧚‍♂️'), card('Un pirate', 'Un pirata', '🏴‍☠️'), card('Une sorcière', 'Una bruja', '🧙‍♀️🧹'),
      card('Un roi', 'Un rey', '👑'), card('Une princesse', 'Una princesa', '👸'), card('Un chevalier', 'Un caballero', '🛡️⚔️'),
      card('Un dragon', 'Un dragón', '🐉'), card('Une fée', 'Un hada', '🧚‍♀️'), card('Un ogre', 'Un ogro', '👹'),
      card('Le Père Noël', 'Papá Noel', '🎅'), card('Un fantôme', 'Un fantasma', '👻'), card('Un robot', 'Un robot', '🤖'),
      card('Un super-héros', 'Un superhéroe', '🦸'), card('Un dinosaure', 'Un dinosaurio', '🦖'), card('Une licorne', 'Un unicornio', '🦄'),
      card('Un magicien', 'Un mago', '🧙‍♂️🪄'), card('Une sirène', 'Una sirena', '🧜‍♀️'), card('Le Chat botté', 'El Gato con Botas', '🐱👢'),
      card('Les trois petits cochons', 'Los tres cerditos', '🐷🏠'), card('Boucle d’or', 'Ricitos de Oro', '👱‍♀️🐻'),
      card('Un extraterrestre', 'Un extraterrestre', '👽'), card('Un vampire', 'Un vampiro', '🧛'), card('Un génie', 'Un genio', '🧞'),
      card('Un elfe', 'Un elfo', '🧝'), card('Un cow-boy', 'Un vaquero', '🤠'), card('Un ninja', 'Un ninja', '🥷'),
      card('Un squelette', 'Un esqueleto', '💀'), card('Un prince', 'Un príncipe', '🤴'), card('Le lapin de Pâques', 'El conejo de Pascua', '🐰🥚'),
      // en Espagne, c'est le Ratoncito Pérez qui passe chercher les dents de lait
      card('La petite souris', 'El Ratoncito Pérez', '🐭🦷'), card('Hansel et Gretel', 'Hansel y Gretel', '🍭🏠'),
      card('Aladdin', 'Aladino', '🪔'), card('Robin des Bois', 'Robin Hood', '🏹🌳'), card('Un loup-garou', 'Un hombre lobo', '🐺🌕'),
      card('Un monstre', 'Un monstruo', '👾'), card('La Mère Noël', 'Mamá Noel', '🤶'), card('Le Petit Poucet', 'Pulgarcito', '👦🪨'),
      card('La Belle au bois dormant', 'La Bella Durmiente', '👸😴'),
      card('Jack et le haricot magique', 'Jack y las habichuelas mágicas', '🌱☁️'),
    ],
  },
  {
    id: 'manger',
    label: { fr: 'À table', es: '¡A comer!' },
    emoji: '🍕',
    cards: [
      card('Pizza', 'Pizza', '🍕'), card('Frites', 'Patatas fritas', '🍟'), card('Hamburger', 'Hamburguesa', '🍔'),
      card('Hot-dog', 'Perrito caliente', '🌭'), card('Spaghettis', 'Espaguetis', '🍝'), card('Croissant', 'Cruasán', '🥐'),
      card('Baguette', 'Barra de pan', '🥖'), card('Fromage', 'Queso', '🧀'), card('Œuf', 'Huevo', '🥚'),
      card('Crêpe', 'Tortitas', '🥞'), card('Gâteau', 'Tarta', '🍰'), card('Bonbon', 'Caramelo', '🍬'),
      card('Sucette', 'Piruleta', '🍭'), card('Chocolat', 'Chocolate', '🍫'), card('Popcorn', 'Palomitas', '🍿'),
      card('Banane', 'Plátano', '🍌'), card('Pomme', 'Manzana', '🍎'), card('Fraise', 'Fresa', '🍓'),
      card('Cerise', 'Cereza', '🍒'), card('Raisin', 'Uvas', '🍇'), card('Pastèque', 'Sandía', '🍉'),
      card('Ananas', 'Piña', '🍍'), card('Citron', 'Limón', '🍋'), card('Orange', 'Naranja', '🍊'),
      card('Poire', 'Pera', '🍐'), card('Noix de coco', 'Coco', '🥥'), card('Carotte', 'Zanahoria', '🥕'),
      card('Tomate', 'Tomate', '🍅'), card('Brocoli', 'Brócoli', '🥦'), card('Maïs', 'Maíz', '🌽'),
      card('Champignon', 'Seta', '🍄'), card('Pomme de terre', 'Patata', '🥔'), card('Lait', 'Leche', '🥛'),
      card('Jus de fruits', 'Zumo', '🧃'), card('Biscuit', 'Galleta', '🍪'), card('Donut', 'Dónut', '🍩'),
      card('Miel', 'Miel', '🍯'), card('Pain', 'Pan', '🍞'), card('Sandwich', 'Sándwich', '🥪'),
      card('Soupe', 'Sopa', '🍲'), card('Riz', 'Arroz', '🍚'), card('Gaufre', 'Gofre', '🧇'),
      card('Poulet', 'Pollo', '🍗'), card('Salade', 'Ensalada', '🥗'), card('Céréales', 'Cereales', '🥣'),
      card('Cacahuète', 'Cacahuete', '🥜'), card('Fondue', 'Fondue', '🫕'), card('Kiwi', 'Kiwi', '🥝'),
    ],
  },
  {
    id: 'sports',
    label: { fr: 'Sports', es: 'Deportes' },
    emoji: '⚽',
    cards: [
      card('Tennis', 'Tenis', '🎾'), card('Basket', 'Baloncesto', '🏀'), card('Rugby', 'Rugby', '🏉'),
      card('Volley', 'Voleibol', '🏐'), card('Handball', 'Balonmano', '🤾'), card('Ping-pong', 'Ping-pong', '🏓'),
      card('Badminton', 'Bádminton', '🏸'), card('Golf', 'Golf', '⛳'), card('Plongée', 'Buceo', '🤿'),
      card('Surf', 'Surf', '🏄'), card('Snowboard', 'Snowboard', '🏂'), card('Patin à glace', 'Patinaje sobre hielo', '⛸️'),
      card('Hockey', 'Hockey', '🏒'), card('Boxe', 'Boxeo', '🥊'), card('Judo', 'Judo', '🥋'),
      card('Karaté', 'Kárate', '🥋🦵'), card('Escrime', 'Esgrima', '🤺'), card('Tir à l’arc', 'Tiro con arco', '🏹'),
      card('Équitation', 'Equitación', '🏇'), card('Gymnastique', 'Gimnasia', '🤸‍♀️'), card('Musculation', 'Pesas', '🏋️'),
      card('Lutte', 'Lucha libre', '🤼'), card('Water-polo', 'Waterpolo', '🤽'), card('Baseball', 'Béisbol', '⚾'),
      card('Bowling', 'Bolos', '🎳'), card('Billard', 'Billar', '🎱'), card('Fléchettes', 'Dardos', '🎯'),
      card('Roller', 'Patines', '🛼'), card('Skateboard', 'Monopatín', '🛹'), card('Luge', 'Trineo', '🛷'),
      card('Canoë', 'Piragüismo', '🛶'), card('Parachute', 'Paracaídas', '🪂'), card('Frisbee', 'Frisbi', '🥏'),
      card('Football américain', 'Fútbol americano', '🏈'), card('Randonnée', 'Senderismo', '🥾'),
      card('Danse classique', 'Ballet', '🩰'), card('Médaille d’or', 'Medalla de oro', '🥇'), card('Coupe', 'Copa', '🏆'),
      card('Échecs', 'Ajedrez', '♟️'), card('Carton jaune', 'Tarjeta amarilla', '🟨'), card('Marathon', 'Maratón', '🏃🏅'),
    ],
  },
  {
    id: 'vehicules',
    label: { fr: 'Véhicules', es: 'Vehículos' },
    emoji: '🚗',
    cards: [
      card('Voiture', 'Coche', '🚗'), card('Bus', 'Autobús', '🚌'), card('Camion', 'Camión', '🚚'),
      card('Tracteur', 'Tractor', '🚜'), card('Moto', 'Moto', '🏍️'), card('Avion', 'Avión', '✈️'),
      card('Hélicoptère', 'Helicóptero', '🚁'), card('Fusée', 'Cohete', '🚀'), card('Train', 'Tren', '🚆'),
      // le train à grande vitesse espagnol s'appelle l'AVE
      card('Train à vapeur', 'Tren de vapor', '🚂'), card('TGV', 'AVE', '🚄'), card('Métro', 'Metro', '🚇'),
      card('Tramway', 'Tranvía', '🚊'), card('Téléphérique', 'Teleférico', '🚠'), card('Bateau', 'Barco', '🚢'),
      card('Voilier', 'Velero', '⛵'), card('Bateau à moteur', 'Lancha', '🚤'), card('Camion de pompiers', 'Camión de bomberos', '🚒'),
      card('Ambulance', 'Ambulancia', '🚑'), card('Voiture de police', 'Coche de policía', '🚓'),
      card('Voiture de course', 'Coche de carreras', '🏎️'), card('Soucoupe volante', 'Platillo volante', '🛸'),
      card('Grue', 'Grúa', '🏗️'), card('Camionnette', 'Furgoneta', '🚐'), card('Scooter', 'Scooter', '🛵'),
      card('Traîneau du Père Noël', 'Trineo de Papá Noel', '🛷🎅'), card('Quatre-quatre', 'Todoterreno', '🚙'),
      card('Taxi', 'Taxi', '🚕'), card('Chariot de courses', 'Carro de la compra', '🛒'), card('Paquebot', 'Crucero', '🛳️'),
      card('Pick-up', 'Camioneta', '🛻'), card('Semi-remorque', 'Tráiler', '🚛'), card('Petit avion', 'Avioneta', '🛩️'),
      card('Fauteuil roulant', 'Silla de ruedas', '🦽'), card('Ferry', 'Ferri', '⛴️'), card('Satellite', 'Satélite', '🛰️'),
      card('Wagon', 'Vagón', '🚃'), card('Montagnes russes', 'Montaña rusa', '🎢'), card('Manège', 'Tiovivo', '🎠'),
      card('Grande roue', 'Noria', '🎡'), card('Ascenseur', 'Ascensor', '🛗'),
    ],
  },
];

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
