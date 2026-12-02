import type { IconName } from '@/components/ui';
import type { L, Lang } from '@/i18n';
import type { GradientName } from '@/theme';

export type StoryPart = 'heros' | 'lieu' | 'objet' | 'soudain';

/**
 * Les quatre cartes à tirer pour inventer une histoire ensemble.
 * Les cartes espagnoles sont adaptées, pas traduites : quelques personnages des contes connus en Espagne
 * (Garbancito, le Ratoncito Pérez, la Ratita Presumida…), les bottes de sept lieues, une churrería…
 */
export const STORY_PARTS: { key: StoryPart; label: L; icon: IconName; gradient: GradientName; cards: L<string[]> }[] = [
  {
    key: 'heros',
    label: { fr: 'Le héros', es: 'El personaje' },
    icon: 'person',
    gradient: 'histoires',
    cards: {
      fr: [
        'un petit dragon qui a peur du noir', 'une princesse pirate', 'un robot jardinier', 'un lapin astronaute',
        'une sorcière qui rate tous ses sorts', 'un chevalier pas plus grand qu’un pouce', 'une licorne qui ne sait pas voler',
        'un ours qui ronfle très fort', 'une souris inventrice', 'un fantôme timide', 'un dinosaure gourmand',
        'une fée tête en l’air', 'un hérisson musicien', 'un chat détective', 'une baleine qui chante faux',
        'un géant très gentil', 'une mamie super-héroïne', 'un pingouin qui a toujours chaud', 'un loup végétarien',
        'une tortue toujours pressée', 'un extraterrestre perdu', 'un hibou qui n’arrive pas à dormir',
        'un ogre qui adore les légumes', 'un petit nuage curieux', 'une coccinelle courageuse', 'un pompier distrait',
      ],
      es: [
        'un dragoncito que le tiene miedo a la oscuridad', 'una princesa pirata', 'un robot jardinero', 'un conejo astronauta',
        'una bruja a la que le salen mal los hechizos', 'Garbancito, tan pequeño como un garbanzo',
        'un unicornio que no sabe volar', 'un oso que ronca muy fuerte', 'el Ratoncito Pérez', 'un fantasma tímido',
        'un dinosaurio glotón', 'un hada olvidadiza', 'un erizo músico', 'un gato detective', 'una ballena que canta desafinando',
        'un gigante muy bueno', 'una abuela superheroína', 'un pingüino que siempre tiene calor', 'un lobo vegetariano',
        'una tortuga que siempre tiene prisa', 'un extraterrestre perdido', 'un búho que no consigue dormir',
        'un ogro al que le encantan las verduras', 'una nubecita curiosa', 'una mariquita valiente', 'un bombero despistado',
        'la Ratita Presumida', 'Caperucita Roja',
      ],
    },
  },
  {
    key: 'lieu',
    label: { fr: 'Le lieu', es: 'El lugar' },
    icon: 'map',
    gradient: 'devine',
    cards: {
      fr: [
        'au fond de la mer', 'sur la Lune', 'dans une forêt enchantée', 'dans une boulangerie', 'dans un château de sable',
        'au sommet d’une montagne', 'dans une cabane perchée dans un arbre', 'au pays des bonbons', 'dans un train de nuit',
        'sur une île déserte', 'dans une école de magie', 'au bord d’un volcan endormi', 'dans le jardin de la voisine',
        'dans une ville bâtie sur les nuages', 'dans un igloo', 'sous le grand chapiteau d’un cirque', 'sous le lit',
        'dans une bibliothèque géante', 'dans un vieux phare', 'au cœur de la jungle', 'dans un sous-marin jaune',
        'dans une fête foraine la nuit',
      ],
      es: [
        'en el fondo del mar', 'en la Luna', 'en un bosque encantado', 'en una churrería', 'en un castillo de arena',
        'en la cima de una montaña', 'en una cabaña en lo alto de un árbol', 'en el país de las golosinas',
        'en un tren nocturno', 'en una isla desierta', 'en una escuela de magia', 'junto a un volcán dormido',
        'en el jardín de la vecina', 'en una ciudad construida sobre las nubes', 'en un iglú',
        'bajo la gran carpa de un circo', 'debajo de la cama', 'en una biblioteca gigante', 'en un viejo faro',
        'en el corazón de la selva', 'en un submarino amarillo', 'en la feria, de noche', 'en un molino de viento',
      ],
    },
  },
  {
    key: 'objet',
    label: { fr: 'L’objet magique', es: 'El objeto mágico' },
    icon: 'key',
    gradient: 'timesUp',
    cards: {
      fr: [
        'une clé dorée', 'un parapluie volant', 'une carte au trésor', 'une baguette magique qui éternue',
        'des bottes qui font des pas de géant', 'une boîte à musique', 'une lampe qui parle', 'un œuf mystérieux',
        'une longue-vue qui voit le futur', 'un chapeau qui exauce les vœux', 'un crayon qui dessine pour de vrai',
        'une graine géante', 'une étoile tombée du ciel', 'un tapis volant', 'une cape d’invisibilité',
        'une boussole qui montre les amis', 'une potion qui rend tout petit', 'un cerf-volant arc-en-ciel',
        'un sifflet qui appelle les animaux', 'un gâteau qui ne finit jamais', 'une plume qui fait rire',
      ],
      es: [
        'una llave dorada', 'un paraguas volador', 'un mapa del tesoro', 'una varita mágica que estornuda',
        'unas botas de siete leguas', 'una caja de música', 'una lámpara que habla', 'un huevo misterioso',
        'un catalejo que ve el futuro', 'un sombrero que concede deseos', 'un lápiz que dibuja de verdad',
        'una semilla gigante', 'una estrella caída del cielo', 'una alfombra voladora', 'una capa de invisibilidad',
        'una brújula que señala a los amigos', 'una poción que lo encoge todo', 'una cometa arcoíris',
        'un silbato que llama a los animales', 'una tarta que nunca se acaba', 'una pluma que hace reír',
        'un abanico que levanta tormentas',
      ],
    },
  },
  {
    key: 'soudain',
    label: { fr: 'Et soudain…', es: 'Y de repente…' },
    icon: 'flash',
    gradient: 'petitBac',
    cards: {
      fr: [
        'il se met à neiger des bonbons', 'la Lune disparaît', 'tous les animaux se mettent à parler', 'un orage éclate',
        'on frappe trois coups à la porte', 'le héros devient minuscule', 'un dragon atterrit juste à côté',
        'la carte s’envole avec le vent', 'tout le monde s’endort d’un coup', 'un arc-en-ciel apparaît la nuit',
        'le sol se met à trembler', 'un oiseau apporte un message secret', 'les étoiles s’éteignent une à une',
        'quelqu’un a volé toutes les couleurs', 'la mer se met à monter', 'une porte secrète s’ouvre',
        'le héros perd sa voix', 'une fête surprise commence', 'il fait nuit en plein jour', 'une bulle géante emporte tout',
      ],
      es: [
        'empieza a nevar caramelos', 'la Luna desaparece', 'todos los animales se ponen a hablar', 'estalla una tormenta',
        'alguien llama tres veces a la puerta', 'el personaje se vuelve diminuto', 'un dragón aterriza justo al lado',
        'el mapa sale volando con el viento', 'todo el mundo se duerme de golpe', 'aparece un arcoíris por la noche',
        'el suelo empieza a temblar', 'un pájaro trae un mensaje secreto', 'las estrellas se apagan una a una',
        'alguien ha robado todos los colores', 'el mar empieza a subir', 'se abre una puerta secreta',
        'el personaje se queda sin voz', 'empieza una fiesta sorpresa', 'se hace de noche en pleno día',
        'una burbuja gigante se lo lleva todo', 'suenan doce campanadas a medianoche',
      ],
    },
  },
];

export function drawCard(part: StoryPart, lang: Lang, avoid?: string) {
  const cards = STORY_PARTS.find((p) => p.key === part)!.cards[lang].filter((c) => c !== avoid);
  return cards[Math.floor(Math.random() * cards.length)];
}

export function drawStory(lang: Lang): Record<StoryPart, string> {
  return {
    heros: drawCard('heros', lang),
    lieu: drawCard('lieu', lang),
    objet: drawCard('objet', lang),
    soudain: drawCard('soudain', lang),
  };
}
