import type { Href } from 'expo-router';
import type { IconName } from '@/components/ui';
import type { GradientName } from '@/theme';

// ---------- Catalogue ----------
export const GAMES: {
  id: string;
  title: string;
  desc: string;
  age: string;
  players: string;
  duration: string;
  icon: IconName;
  gradient: GradientName;
  href: Href;
}[] = [
  {
    id: 'petit-bac',
    title: 'Petit bac',
    desc: 'Une lettre, des catégories : trouvez un mot pour chacune avant la fin du chrono.',
    age: 'Dès 7 ans',
    players: '2 joueurs et +',
    duration: '15 min',
    icon: 'pencil',
    gradient: 'petitBac',
    href: '/jeux/petit-bac',
  },
  {
    id: 'times-up',
    title: 'Trois manches',
    desc: 'Faites deviner les mêmes cartes en trois manches : décrire, un seul mot, mimer.',
    age: 'Dès 8 ans',
    players: '4 joueurs et +',
    duration: '30 min',
    icon: 'timer',
    gradient: 'timesUp',
    href: '/jeux/times-up',
  },
  {
    id: 'devine-qui',
    title: 'Devine qui',
    desc: 'Téléphone sur le front ou mimes : parfait pour les plus petits.',
    age: 'Dès 4 ans',
    players: '2 joueurs et +',
    duration: '5 min',
    icon: 'happy',
    gradient: 'devine',
    href: '/jeux/devine-qui',
  },
  {
    id: 'histoires',
    title: 'Histoires',
    desc: 'Tirez un héros, un lieu, un objet magique et un rebondissement, puis inventez l’histoire ensemble.',
    age: 'Dès 4 ans',
    players: '1 joueur et +',
    duration: '10 min',
    icon: 'book',
    gradient: 'histoires',
    href: '/jeux/histoires',
  },
  {
    id: 'voiture',
    title: 'En voiture',
    desc: 'Bingo de la route, devinettes, plaques et « ni oui ni non » pour les trajets.',
    age: 'Dès 4 ans',
    players: '2 joueurs et +',
    duration: 'Tout le trajet',
    icon: 'car',
    gradient: 'voiture',
    href: '/jeux/voiture',
  },
  {
    id: 'des',
    title: 'Dés & tirage',
    desc: 'Dés, « qui commence ? » avec les doigts, roue de la chance.',
    age: 'Tous âges',
    players: 'Pour tous vos jeux',
    duration: '—',
    icon: 'dice',
    gradient: 'des',
    href: '/jeux/des',
  },
];

// ---------- Petit bac ----------
export const BAC_CATEGORIES = [
  'Prénom', 'Animal', 'Pays', 'Ville', 'Fruit ou légume', 'Métier', 'Couleur',
  'Objet de la maison', 'Sport', 'Marque', 'Personnage célèbre', 'Plat ou dessert',
  'Instrument de musique', 'Moyen de transport', 'Vêtement', 'Fleur ou plante',
  'Dessin animé', 'Chose qui pique', 'Chose froide', 'Partie du corps',
];
export const BAC_DEFAULT = ['Prénom', 'Animal', 'Pays', 'Fruit ou légume', 'Métier', 'Objet de la maison'];
export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
export const HARD_LETTERS = ['K', 'Q', 'W', 'X', 'Y', 'Z'];

// ---------- Trois manches ----------
export const TIMESUP_WORDS = [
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
];

// ---------- Devine qui / mimes ----------
/** Une carte : le mot, et un dessin (emoji) pour les enfants qui ne lisent pas encore. */
export type GuessCard = { word: string; emoji: string };

export const GUESS_THEMES: { id: string; label: string; emoji: string; cards: GuessCard[] }[] = [
  {
    id: 'animaux',
    label: 'Animaux',
    emoji: '🐘',
    cards: [
      { word: 'Chat', emoji: '🐱' }, { word: 'Chien', emoji: '🐶' }, { word: 'Lion', emoji: '🦁' },
      { word: 'Éléphant', emoji: '🐘' }, { word: 'Singe', emoji: '🐵' }, { word: 'Serpent', emoji: '🐍' },
      { word: 'Grenouille', emoji: '🐸' }, { word: 'Lapin', emoji: '🐰' }, { word: 'Poule', emoji: '🐔' },
      { word: 'Vache', emoji: '🐮' }, { word: 'Cochon', emoji: '🐷' }, { word: 'Cheval', emoji: '🐴' },
      { word: 'Canard', emoji: '🦆' }, { word: 'Ours', emoji: '🐻' }, { word: 'Tigre', emoji: '🐯' },
      { word: 'Girafe', emoji: '🦒' }, { word: 'Kangourou', emoji: '🦘' }, { word: 'Pingouin', emoji: '🐧' },
      { word: 'Requin', emoji: '🦈' }, { word: 'Dauphin', emoji: '🐬' }, { word: 'Papillon', emoji: '🦋' },
      { word: 'Abeille', emoji: '🐝' }, { word: 'Araignée', emoji: '🕷️' }, { word: 'Hibou', emoji: '🦉' },
      { word: 'Souris', emoji: '🐭' }, { word: 'Tortue', emoji: '🐢' }, { word: 'Crabe', emoji: '🦀' },
      { word: 'Gorille', emoji: '🦍' }, { word: 'Zèbre', emoji: '🦓' }, { word: 'Mouton', emoji: '🐑' },
      { word: 'Escargot', emoji: '🐌' }, { word: 'Crocodile', emoji: '🐊' }, { word: 'Hérisson', emoji: '🦔' },
      { word: 'Panda', emoji: '🐼' }, { word: 'Renard', emoji: '🦊' }, { word: 'Baleine', emoji: '🐳' },
      { word: 'Pieuvre', emoji: '🐙' }, { word: 'Coccinelle', emoji: '🐞' }, { word: 'Chauve-souris', emoji: '🦇' },
      { word: 'Koala', emoji: '🐨' }, { word: 'Hippopotame', emoji: '🦛' }, { word: 'Flamant rose', emoji: '🦩' },
      { word: 'Perroquet', emoji: '🦜' }, { word: 'Écureuil', emoji: '🐿️' }, { word: 'Chameau', emoji: '🐫' },
      { word: 'Paresseux', emoji: '🦥' },
    ],
  },
  {
    id: 'metiers',
    label: 'Métiers',
    emoji: '👩‍🚒',
    cards: [
      { word: 'Pompier', emoji: '👨‍🚒' }, { word: 'Médecin', emoji: '🩺' }, { word: 'Boulanger', emoji: '👨‍🍳🥖' },
      { word: 'Maîtresse', emoji: '👩‍🏫' }, { word: 'Policier', emoji: '👮' }, { word: 'Facteur', emoji: '📬' },
      { word: 'Coiffeur', emoji: '💈✂️' }, { word: 'Cuisinier', emoji: '👨‍🍳' }, { word: 'Pilote', emoji: '👨‍✈️' },
      { word: 'Astronaute', emoji: '👨‍🚀' }, { word: 'Jardinier', emoji: '👩‍🌾🌷' }, { word: 'Peintre', emoji: '👨‍🎨' },
      { word: 'Musicien', emoji: '🎷🎶' }, { word: 'Dentiste', emoji: '🦷' }, { word: 'Vétérinaire', emoji: '🐶🩺' },
      { word: 'Plombier', emoji: '🔧🪠' }, { word: 'Chauffeur de bus', emoji: '🚍' }, { word: 'Agriculteur', emoji: '👨‍🌾🚜' },
      { word: 'Footballeur', emoji: '🏃⚽' }, { word: 'Danseuse', emoji: '💃' }, { word: 'Photographe', emoji: '📸' },
      { word: 'Serveur', emoji: '🤵🍽️' }, { word: 'Magicien', emoji: '🎩🐇' }, { word: 'Clown', emoji: '🤡' },
      { word: 'Maçon', emoji: '👷🧱' }, { word: 'Pêcheur', emoji: '🎣🐟' }, { word: 'Infirmière', emoji: '👩‍⚕️' },
      { word: 'Chanteur', emoji: '👨‍🎤' }, { word: 'Mécanicien', emoji: '👨‍🔧' }, { word: 'Scientifique', emoji: '👩‍🔬' },
      { word: 'Informaticienne', emoji: '👩‍💻' }, { word: 'Détective', emoji: '🕵️' }, { word: 'Caissière', emoji: '🧾💶' },
      { word: 'Marchand de glaces', emoji: '🍦' }, { word: 'Pâtissier', emoji: '👨‍🍳🧁' }, { word: 'Fleuriste', emoji: '💐' },
      { word: 'Chauffeur de taxi', emoji: '🚖' }, { word: 'Marin', emoji: '⚓' }, { word: 'Explorateur', emoji: '🧭' },
      { word: 'Éboueur', emoji: '🗑️🚛' }, { word: 'Livreur', emoji: '🛵📦' }, { word: 'Couturière', emoji: '🧵🪡' },
    ],
  },
  {
    id: 'actions',
    label: 'Actions à mimer',
    emoji: '🤸',
    cards: [
      { word: 'Nager', emoji: '🏊' }, { word: 'Dormir', emoji: '😴' }, { word: 'Manger une glace', emoji: '😋🍦' },
      { word: 'Se brosser les dents', emoji: '🪥' }, { word: 'Faire du vélo', emoji: '🚴' },
      { word: 'Jouer de la guitare', emoji: '🎸' }, { word: 'Pleurer', emoji: '😭' }, { word: 'Rire', emoji: '😂' },
      { word: 'Éternuer', emoji: '🤧' }, { word: 'Danser', emoji: '🕺' }, { word: 'Courir', emoji: '🏃' },
      { word: 'Sauter à la corde', emoji: '🪢' }, { word: 'Pêcher', emoji: '🎣' }, { word: 'Conduire', emoji: '🚗💨' },
      { word: 'Lire un livre', emoji: '📖' }, { word: 'Téléphoner', emoji: '📞' }, { word: 'Prendre une douche', emoji: '🚿' },
      { word: 'Faire du ski', emoji: '⛷️' }, { word: 'Jouer au foot', emoji: '⚽🥅' }, { word: 'Peindre', emoji: '🖌️' },
      { word: 'Cuisiner', emoji: '🍳' }, { word: 'Se coiffer', emoji: '👧🪞' }, { word: 'Avoir froid', emoji: '🥶' },
      { word: 'Avoir peur', emoji: '😱' }, { word: 'Faire du yoga', emoji: '🧘' }, { word: 'Promener le chien', emoji: '🚶🐕' },
      { word: 'Souffler les bougies', emoji: '🎂' }, { word: 'Faire un bonhomme de neige', emoji: '⛄' },
      { word: 'Bâiller', emoji: '🥱' }, { word: 'Applaudir', emoji: '👏' }, { word: 'Faire la vaisselle', emoji: '🍽️🧽' },
      { word: 'Se laver les mains', emoji: '🧼👐' }, { word: 'Faire un câlin', emoji: '🤗' }, { word: 'Jongler', emoji: '🤹' },
      { word: 'Faire la roue', emoji: '🤸' }, { word: 'Escalader', emoji: '🧗' }, { word: 'Ramer', emoji: '🚣' },
      { word: 'Faire un bisou', emoji: '😘' }, { word: 'Chuchoter', emoji: '🤫' }, { word: 'Avoir chaud', emoji: '🥵' },
      { word: 'Être en colère', emoji: '😡' }, { word: 'Tricoter', emoji: '🧶' }, { word: 'Dire au revoir', emoji: '👋' },
      { word: 'Bricoler', emoji: '🧰' },
    ],
  },
  {
    id: 'objets',
    label: 'Objets',
    emoji: '🧸',
    cards: [
      { word: 'Parapluie', emoji: '☂️' }, { word: 'Ballon', emoji: '🎈' }, { word: 'Téléphone', emoji: '📱' },
      { word: 'Lunettes', emoji: '👓' }, { word: 'Chaussette', emoji: '🧦' }, { word: 'Brosse à dents', emoji: '🪥' },
      { word: 'Clé', emoji: '🔑' }, { word: 'Lampe', emoji: '💡' }, { word: 'Ciseaux', emoji: '✂️' },
      { word: 'Fourchette', emoji: '🍴' }, { word: 'Livre', emoji: '📕' }, { word: 'Chaise', emoji: '🪑' },
      { word: 'Vélo', emoji: '🚲' }, { word: 'Montre', emoji: '⌚' }, { word: 'Chapeau', emoji: '👒' },
      { word: 'Peigne', emoji: '💇‍♀️' }, { word: 'Bougie', emoji: '🕯️' }, { word: 'Tambour', emoji: '🥁' },
      { word: 'Guitare', emoji: '🎸' }, { word: 'Doudou', emoji: '🧸' }, { word: 'Cartable', emoji: '🎒' },
      { word: 'Oreiller', emoji: '🛏️' }, { word: 'Réveil', emoji: '⏰' }, { word: 'Arrosoir', emoji: '🌱💧' },
      { word: 'Casserole', emoji: '🥘' }, { word: 'Trottinette', emoji: '🛴' }, { word: 'Appareil photo', emoji: '📷' },
      { word: 'Balai', emoji: '🧹' }, { word: 'Ordinateur', emoji: '💻' }, { word: 'Crayon', emoji: '✏️' },
      { word: 'Cadeau', emoji: '🎁' }, { word: 'Seau', emoji: '🪣' }, { word: 'Échelle', emoji: '🪜' },
      { word: 'Marteau', emoji: '🔨' }, { word: 'Loupe', emoji: '🔍' }, { word: 'Aimant', emoji: '🧲' },
      { word: 'Cuillère', emoji: '🥄' }, { word: 'Biberon', emoji: '🍼' }, { word: 'Cerf-volant', emoji: '🪁' },
      { word: 'Puzzle', emoji: '🧩' }, { word: 'Valise', emoji: '🧳' }, { word: 'Écharpe', emoji: '🧣' },
      { word: 'Trompette', emoji: '🎺' }, { word: 'Piano', emoji: '🎹' },
    ],
  },
  {
    id: 'contes',
    label: 'Contes & personnages',
    emoji: '🧚',
    cards: [
      { word: 'Le Petit Chaperon rouge', emoji: '👧🐺' }, { word: 'Le loup', emoji: '🐺' },
      { word: 'Cendrillon', emoji: '👠🎃' }, { word: 'Blanche-Neige', emoji: '👸🍎' }, { word: 'Pinocchio', emoji: '🤥' },
      { word: 'Peter Pan', emoji: '🧚‍♂️' }, { word: 'Un pirate', emoji: '🏴‍☠️' }, { word: 'Une sorcière', emoji: '🧙‍♀️🧹' },
      { word: 'Un roi', emoji: '👑' }, { word: 'Une princesse', emoji: '👸' }, { word: 'Un chevalier', emoji: '🛡️⚔️' },
      { word: 'Un dragon', emoji: '🐉' }, { word: 'Une fée', emoji: '🧚‍♀️' }, { word: 'Un ogre', emoji: '👹' },
      { word: 'Le Père Noël', emoji: '🎅' }, { word: 'Un fantôme', emoji: '👻' }, { word: 'Un robot', emoji: '🤖' },
      { word: 'Un super-héros', emoji: '🦸' }, { word: 'Un dinosaure', emoji: '🦖' }, { word: 'Une licorne', emoji: '🦄' },
      { word: 'Un magicien', emoji: '🧙‍♂️🪄' }, { word: 'Une sirène', emoji: '🧜‍♀️' }, { word: 'Le Chat botté', emoji: '🐱👢' },
      { word: 'Les trois petits cochons', emoji: '🐷🏠' }, { word: 'Boucle d’or', emoji: '👱‍♀️🐻' },
      { word: 'Un extraterrestre', emoji: '👽' }, { word: 'Un vampire', emoji: '🧛' }, { word: 'Un génie', emoji: '🧞' },
      { word: 'Un elfe', emoji: '🧝' }, { word: 'Un cow-boy', emoji: '🤠' }, { word: 'Un ninja', emoji: '🥷' },
      { word: 'Un squelette', emoji: '💀' }, { word: 'Un prince', emoji: '🤴' }, { word: 'Le lapin de Pâques', emoji: '🐰🥚' },
      { word: 'La petite souris', emoji: '🐭🦷' }, { word: 'Hansel et Gretel', emoji: '🍭🏠' }, { word: 'Aladdin', emoji: '🪔' },
      { word: 'Robin des Bois', emoji: '🏹🌳' }, { word: 'Un loup-garou', emoji: '🐺🌕' }, { word: 'Un monstre', emoji: '👾' },
      { word: 'La Mère Noël', emoji: '🤶' }, { word: 'Le Petit Poucet', emoji: '👦🪨' },
      { word: 'La Belle au bois dormant', emoji: '👸😴' }, { word: 'Jack et le haricot magique', emoji: '🌱☁️' },
    ],
  },
  {
    id: 'manger',
    label: 'À table',
    emoji: '🍕',
    cards: [
      { word: 'Pizza', emoji: '🍕' }, { word: 'Frites', emoji: '🍟' }, { word: 'Hamburger', emoji: '🍔' },
      { word: 'Hot-dog', emoji: '🌭' }, { word: 'Spaghettis', emoji: '🍝' }, { word: 'Croissant', emoji: '🥐' },
      { word: 'Baguette', emoji: '🥖' }, { word: 'Fromage', emoji: '🧀' }, { word: 'Œuf', emoji: '🥚' },
      { word: 'Crêpe', emoji: '🥞' }, { word: 'Gâteau', emoji: '🍰' }, { word: 'Bonbon', emoji: '🍬' },
      { word: 'Sucette', emoji: '🍭' }, { word: 'Chocolat', emoji: '🍫' }, { word: 'Popcorn', emoji: '🍿' },
      { word: 'Banane', emoji: '🍌' }, { word: 'Pomme', emoji: '🍎' }, { word: 'Fraise', emoji: '🍓' },
      { word: 'Cerise', emoji: '🍒' }, { word: 'Raisin', emoji: '🍇' }, { word: 'Pastèque', emoji: '🍉' },
      { word: 'Ananas', emoji: '🍍' }, { word: 'Citron', emoji: '🍋' }, { word: 'Orange', emoji: '🍊' },
      { word: 'Poire', emoji: '🍐' }, { word: 'Noix de coco', emoji: '🥥' }, { word: 'Carotte', emoji: '🥕' },
      { word: 'Tomate', emoji: '🍅' }, { word: 'Brocoli', emoji: '🥦' }, { word: 'Maïs', emoji: '🌽' },
      { word: 'Champignon', emoji: '🍄' }, { word: 'Pomme de terre', emoji: '🥔' }, { word: 'Lait', emoji: '🥛' },
      { word: 'Jus de fruits', emoji: '🧃' }, { word: 'Biscuit', emoji: '🍪' }, { word: 'Donut', emoji: '🍩' },
      { word: 'Miel', emoji: '🍯' }, { word: 'Pain', emoji: '🍞' }, { word: 'Sandwich', emoji: '🥪' },
      { word: 'Soupe', emoji: '🍲' }, { word: 'Riz', emoji: '🍚' }, { word: 'Gaufre', emoji: '🧇' },
      { word: 'Poulet', emoji: '🍗' }, { word: 'Salade', emoji: '🥗' }, { word: 'Céréales', emoji: '🥣' },
      { word: 'Cacahuète', emoji: '🥜' }, { word: 'Fondue', emoji: '🫕' }, { word: 'Kiwi', emoji: '🥝' },
    ],
  },
  {
    id: 'sports',
    label: 'Sports',
    emoji: '⚽',
    cards: [
      { word: 'Tennis', emoji: '🎾' }, { word: 'Basket', emoji: '🏀' }, { word: 'Rugby', emoji: '🏉' },
      { word: 'Volley', emoji: '🏐' }, { word: 'Handball', emoji: '🤾' }, { word: 'Ping-pong', emoji: '🏓' },
      { word: 'Badminton', emoji: '🏸' }, { word: 'Golf', emoji: '⛳' }, { word: 'Plongée', emoji: '🤿' },
      { word: 'Surf', emoji: '🏄' }, { word: 'Snowboard', emoji: '🏂' }, { word: 'Patin à glace', emoji: '⛸️' },
      { word: 'Hockey', emoji: '🏒' }, { word: 'Boxe', emoji: '🥊' }, { word: 'Judo', emoji: '🥋' },
      { word: 'Karaté', emoji: '🥋🦵' }, { word: 'Escrime', emoji: '🤺' }, { word: 'Tir à l’arc', emoji: '🏹' },
      { word: 'Équitation', emoji: '🏇' }, { word: 'Gymnastique', emoji: '🤸‍♀️' }, { word: 'Musculation', emoji: '🏋️' },
      { word: 'Lutte', emoji: '🤼' }, { word: 'Water-polo', emoji: '🤽' }, { word: 'Baseball', emoji: '⚾' },
      { word: 'Bowling', emoji: '🎳' }, { word: 'Billard', emoji: '🎱' }, { word: 'Fléchettes', emoji: '🎯' },
      { word: 'Roller', emoji: '🛼' }, { word: 'Skateboard', emoji: '🛹' }, { word: 'Luge', emoji: '🛷' },
      { word: 'Canoë', emoji: '🛶' }, { word: 'Parachute', emoji: '🪂' }, { word: 'Frisbee', emoji: '🥏' },
      { word: 'Football américain', emoji: '🏈' }, { word: 'Randonnée', emoji: '🥾' }, { word: 'Danse classique', emoji: '🩰' },
      { word: 'Médaille d’or', emoji: '🥇' }, { word: 'Coupe', emoji: '🏆' }, { word: 'Échecs', emoji: '♟️' },
      { word: 'Carton jaune', emoji: '🟨' }, { word: 'Marathon', emoji: '🏃🏅' },
    ],
  },
  {
    id: 'vehicules',
    label: 'Véhicules',
    emoji: '🚗',
    cards: [
      { word: 'Voiture', emoji: '🚗' }, { word: 'Bus', emoji: '🚌' }, { word: 'Camion', emoji: '🚚' },
      { word: 'Tracteur', emoji: '🚜' }, { word: 'Moto', emoji: '🏍️' }, { word: 'Avion', emoji: '✈️' },
      { word: 'Hélicoptère', emoji: '🚁' }, { word: 'Fusée', emoji: '🚀' }, { word: 'Train', emoji: '🚆' },
      { word: 'Train à vapeur', emoji: '🚂' }, { word: 'TGV', emoji: '🚄' }, { word: 'Métro', emoji: '🚇' },
      { word: 'Tramway', emoji: '🚊' }, { word: 'Téléphérique', emoji: '🚠' }, { word: 'Bateau', emoji: '🚢' },
      { word: 'Voilier', emoji: '⛵' }, { word: 'Bateau à moteur', emoji: '🚤' }, { word: 'Camion de pompiers', emoji: '🚒' },
      { word: 'Ambulance', emoji: '🚑' }, { word: 'Voiture de police', emoji: '🚓' }, { word: 'Voiture de course', emoji: '🏎️' },
      { word: 'Soucoupe volante', emoji: '🛸' }, { word: 'Grue', emoji: '🏗️' }, { word: 'Camionnette', emoji: '🚐' },
      { word: 'Scooter', emoji: '🛵' }, { word: 'Traîneau du Père Noël', emoji: '🛷🎅' }, { word: 'Quatre-quatre', emoji: '🚙' },
      { word: 'Taxi', emoji: '🚕' }, { word: 'Chariot de courses', emoji: '🛒' }, { word: 'Paquebot', emoji: '🛳️' },
      { word: 'Pick-up', emoji: '🛻' }, { word: 'Semi-remorque', emoji: '🚛' }, { word: 'Petit avion', emoji: '🛩️' },
      { word: 'Fauteuil roulant', emoji: '🦽' }, { word: 'Ferry', emoji: '⛴️' }, { word: 'Satellite', emoji: '🛰️' },
      { word: 'Wagon', emoji: '🚃' }, { word: 'Montagnes russes', emoji: '🎢' }, { word: 'Manège', emoji: '🎠' },
      { word: 'Grande roue', emoji: '🎡' }, { word: 'Ascenseur', emoji: '🛗' },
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
