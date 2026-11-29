import type { IconName } from '@/components/ui';
import type { GradientName } from '@/theme';

export type StoryPart = 'heros' | 'lieu' | 'objet' | 'soudain';

/** Les quatre cartes à tirer pour inventer une histoire ensemble. */
export const STORY_PARTS: { key: StoryPart; label: string; icon: IconName; gradient: GradientName; cards: string[] }[] = [
  {
    key: 'heros',
    label: 'Le héros',
    icon: 'person',
    gradient: 'histoires',
    cards: [
      'un petit dragon qui a peur du noir', 'une princesse pirate', 'un robot jardinier', 'un lapin astronaute',
      'une sorcière qui rate tous ses sorts', 'un chevalier pas plus grand qu’un pouce', 'une licorne qui ne sait pas voler',
      'un ours qui ronfle très fort', 'une souris inventrice', 'un fantôme timide', 'un dinosaure gourmand',
      'une fée tête en l’air', 'un hérisson musicien', 'un chat détective', 'une baleine qui chante faux',
      'un géant très gentil', 'une mamie super-héroïne', 'un pingouin qui a toujours chaud', 'un loup végétarien',
      'une tortue toujours pressée', 'un extraterrestre perdu', 'un hibou qui n’arrive pas à dormir',
      'un ogre qui adore les légumes', 'un petit nuage curieux', 'une coccinelle courageuse', 'un pompier distrait',
    ],
  },
  {
    key: 'lieu',
    label: 'Le lieu',
    icon: 'map',
    gradient: 'devine',
    cards: [
      'au fond de la mer', 'sur la Lune', 'dans une forêt enchantée', 'dans une boulangerie', 'dans un château de sable',
      'au sommet d’une montagne', 'dans une cabane perchée dans un arbre', 'au pays des bonbons', 'dans un train de nuit',
      'sur une île déserte', 'dans une école de magie', 'au bord d’un volcan endormi', 'dans le jardin de la voisine',
      'dans une ville bâtie sur les nuages', 'dans un igloo', 'sous le grand chapiteau d’un cirque', 'sous le lit',
      'dans une bibliothèque géante', 'dans un vieux phare', 'au cœur de la jungle', 'dans un sous-marin jaune',
      'dans une fête foraine la nuit',
    ],
  },
  {
    key: 'objet',
    label: 'L’objet magique',
    icon: 'key',
    gradient: 'timesUp',
    cards: [
      'une clé dorée', 'un parapluie volant', 'une carte au trésor', 'une baguette magique qui éternue',
      'des bottes qui font des pas de géant', 'une boîte à musique', 'une lampe qui parle', 'un œuf mystérieux',
      'une longue-vue qui voit le futur', 'un chapeau qui exauce les vœux', 'un crayon qui dessine pour de vrai',
      'une graine géante', 'une étoile tombée du ciel', 'un tapis volant', 'une cape d’invisibilité',
      'une boussole qui montre les amis', 'une potion qui rend tout petit', 'un cerf-volant arc-en-ciel',
      'un sifflet qui appelle les animaux', 'un gâteau qui ne finit jamais', 'une plume qui fait rire',
    ],
  },
  {
    key: 'soudain',
    label: 'Et soudain…',
    icon: 'flash',
    gradient: 'petitBac',
    cards: [
      'il se met à neiger des bonbons', 'la Lune disparaît', 'tous les animaux se mettent à parler', 'un orage éclate',
      'on frappe trois coups à la porte', 'le héros devient minuscule', 'un dragon atterrit juste à côté',
      'la carte s’envole avec le vent', 'tout le monde s’endort d’un coup', 'un arc-en-ciel apparaît la nuit',
      'le sol se met à trembler', 'un oiseau apporte un message secret', 'les étoiles s’éteignent une à une',
      'quelqu’un a volé toutes les couleurs', 'la mer se met à monter', 'une porte secrète s’ouvre',
      'le héros perd sa voix', 'une fête surprise commence', 'il fait nuit en plein jour', 'une bulle géante emporte tout',
    ],
  },
];

export function drawCard(part: StoryPart, avoid?: string) {
  const cards = STORY_PARTS.find((p) => p.key === part)!.cards.filter((c) => c !== avoid);
  return cards[Math.floor(Math.random() * cards.length)];
}

export function drawStory(): Record<StoryPart, string> {
  return {
    heros: drawCard('heros'),
    lieu: drawCard('lieu'),
    objet: drawCard('objet'),
    soudain: drawCard('soudain'),
  };
}
