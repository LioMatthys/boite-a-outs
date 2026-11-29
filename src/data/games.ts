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
export const GUESS_THEMES: { id: string; label: string; emoji: string; cards: string[] }[] = [
  {
    id: 'animaux',
    label: 'Animaux',
    emoji: '🐘',
    cards: [
      'Chat', 'Chien', 'Lion', 'Éléphant', 'Singe', 'Serpent', 'Grenouille', 'Lapin', 'Poule',
      'Vache', 'Cochon', 'Cheval', 'Canard', 'Ours', 'Tigre', 'Girafe', 'Kangourou', 'Pingouin',
      'Requin', 'Dauphin', 'Papillon', 'Abeille', 'Araignée', 'Hibou', 'Souris', 'Tortue',
      'Crabe', 'Gorille', 'Zèbre', 'Mouton', 'Escargot', 'Crocodile', 'Hérisson', 'Panda',
    ],
  },
  {
    id: 'metiers',
    label: 'Métiers',
    emoji: '👩‍🚒',
    cards: [
      'Pompier', 'Médecin', 'Boulanger', 'Maîtresse', 'Policier', 'Facteur', 'Coiffeur',
      'Cuisinier', 'Pilote', 'Astronaute', 'Jardinier', 'Peintre', 'Musicien', 'Dentiste',
      'Vétérinaire', 'Plombier', 'Chauffeur de bus', 'Agriculteur', 'Footballeur', 'Danseuse',
      'Photographe', 'Serveur', 'Magicien', 'Clown', 'Maçon', 'Pêcheur', 'Infirmière', 'Chanteur',
    ],
  },
  {
    id: 'actions',
    label: 'Actions à mimer',
    emoji: '🤸',
    cards: [
      'Nager', 'Dormir', 'Manger une glace', 'Se brosser les dents', 'Faire du vélo',
      'Jouer de la guitare', 'Pleurer', 'Rire', 'Éternuer', 'Danser', 'Courir', 'Sauter à la corde',
      'Pêcher', 'Conduire', 'Lire un livre', 'Téléphoner', 'Prendre une douche', 'Faire du ski',
      'Jouer au foot', 'Peindre', 'Cuisiner', 'Se coiffer', 'Avoir froid', 'Avoir peur',
      'Faire du yoga', 'Promener le chien', 'Souffler les bougies', 'Faire un bonhomme de neige',
    ],
  },
  {
    id: 'objets',
    label: 'Objets',
    emoji: '🧸',
    cards: [
      'Parapluie', 'Ballon', 'Téléphone', 'Lunettes', 'Chaussette', 'Brosse à dents', 'Clé',
      'Lampe', 'Ciseaux', 'Fourchette', 'Livre', 'Chaise', 'Vélo', 'Montre', 'Chapeau',
      'Peigne', 'Bougie', 'Tambour', 'Guitare', 'Doudou', 'Cartable', 'Oreiller', 'Réveil',
      'Arrosoir', 'Casserole', 'Trottinette', 'Appareil photo', 'Balai',
    ],
  },
  {
    id: 'contes',
    label: 'Contes & personnages',
    emoji: '🧚',
    cards: [
      'Le Petit Chaperon rouge', 'Le loup', 'Cendrillon', 'Blanche-Neige', 'Pinocchio',
      'Peter Pan', 'Un pirate', 'Une sorcière', 'Un roi', 'Une princesse', 'Un chevalier',
      'Un dragon', 'Une fée', 'Un ogre', 'Le Père Noël', 'Un fantôme', 'Un robot',
      'Un super-héros', 'Un dinosaure', 'Une licorne', 'Un magicien', 'Une sirène',
      'Le Chat botté', 'Les trois petits cochons', 'Boucle d’or', 'Un extraterrestre',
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
