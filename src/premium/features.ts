/**
 * Ce qui est gratuit et ce que débloque « Tribukit Famille » (achat unique, sans abonnement ni pub).
 * Seule source de vérité : les écrans n'utilisent que ces constantes et ces fonctions.
 * Voir docs/PRODUCTISATION.md pour le raisonnement.
 */
import Constants from 'expo-constants';
import * as Updates from 'expo-updates';
import type { IconName } from '@/components/ui';
import type { L } from '@/i18n';

/** Produit Google Play (achat intégré « non consommable »), à créer dans la Play Console. */
export const PRODUCT_ID = 'tribukit_famille';
/** Prix affiché tant que le prix réel n'est pas lu depuis le store. */
export const DISPLAY_PRICE = '4,99 €';

/** La facturation Google Play est branchée (src/premium/billing.ts, expo-iap). */
export const BILLING_READY = true;

/**
 * APK preview (installé à la main, jamais publié) : le seul build sur le canal EAS Update
 * « preview » (eas.json). Le canal est lu à l'exécution : il reste vrai après une mise à jour
 * OTA, compilée hors du profil de build. Le build Google Play n'a pas de canal.
 */
const PREVIEW_BUILD = Updates.channel === 'preview';

/**
 * AAB du test fermé (profil EAS « closed-test », drapeau posé par app.config.ts) : envoyé aux
 * testeurs sur Google Play tant que l'achat n'existe pas encore, pour qu'ils essaient Tribukit
 * Famille. Ne doit jamais partir en production, où tout deviendrait gratuit : la production
 * repart d'un nouveau build du profil « production » (docs/play-store.md, section 8 bis).
 */
export const CLOSED_TEST_BUILD = Constants.expoConfig?.extra?.closedTest === true;

/**
 * Bouton « mode test » du paywall, qui débloque tout sur l'appareil sans payer : seulement en
 * développement, dans les APK preview, dans le build de test fermé, ou si la facturation est
 * débranchée. Dans un build de production, un déblocage de test est retiré au lancement
 * (usePremiumSync).
 */
export const TEST_UNLOCK = !BILLING_READY || __DEV__ || PREVIEW_BUILD || CLOSED_TEST_BUILD;

/** Limites de la version gratuite. */
export const FREE_LIMITS = {
  /** enfants dont les routines et le tableau de gommettes sont gratuits (les premiers de la famille) */
  children: 2,
  /** routines par enfant (les premières de sa liste) ; les suivantes restent visibles, grisées */
  routinesPerChild: 2,
  /** berceuses de la veilleuse (les premières de la liste) */
  songs: 2,
} as const;

/** Jeux réservés à Tribukit Famille (identifiants de src/data/games.ts). */
export const PREMIUM_GAMES: readonly string[] = ['times-up', 'histoires', 'voiture'];

export type PremiumFeature = 'game' | 'routines' | 'boards' | 'songs' | 'wake';

/** Ce que l'on gagne, affiché sur l'écran Tribukit Famille. */
export const PERKS: { icon: IconName; title: L; desc: L }[] = [
  {
    icon: 'game-controller',
    title: { fr: 'Tous les jeux', es: 'Todos los juegos' },
    desc: { fr: 'Trois manches, Histoires du soir et En voiture.', es: 'Tres rondas, Cuentos y En el coche.' },
  },
  {
    icon: 'moon',
    title: { fr: 'Toute la veilleuse', es: 'Toda la luz quitamiedos' },
    desc: { fr: 'Toutes les berceuses et le feu vert du réveil.', es: 'Todas las nanas y la luz verde del despertar.' },
  },
  {
    icon: 'checkmark-done',
    title: { fr: 'Routines illimitées', es: 'Rutinas ilimitadas' },
    desc: {
      fr: 'Pour chaque enfant : matin, soir, bain, devoirs… autant que vous voulez.',
      es: 'Para cada peque: mañana, noche, baño, deberes… todas las que quieras.',
    },
  },
  {
    icon: 'star',
    title: { fr: 'Gommettes pour toute la tribu', es: 'Pegatinas para toda la tribu' },
    desc: { fr: 'Un tableau pour chaque enfant, sans limite.', es: 'Una tabla para cada peque, sin límite.' },
  },
  {
    icon: 'heart',
    title: { fr: 'Un seul paiement', es: 'Un solo pago' },
    desc: {
      fr: 'Pas d’abonnement, pas de publicité, vos données restent sur le téléphone.',
      es: 'Sin suscripción ni publicidad, y tus datos se quedan en el teléfono.',
    },
  },
];

/** Message d'accroche quand on touche une fonction verrouillée : `t(FEATURE_PITCH.boards)`. */
export const FEATURE_PITCH: Record<PremiumFeature, L> = {
  game: { fr: 'Ce jeu fait partie de Tribukit Famille.', es: 'Este juego forma parte de Tribukit Familia.' },
  routines: {
    fr: `La version gratuite comprend les routines de ${FREE_LIMITS.children} enfants (${FREE_LIMITS.routinesPerChild} par enfant). Des routines pour toute la tribu, sans limite, avec Tribukit Famille.`,
    es: `La versión gratuita incluye las rutinas de ${FREE_LIMITS.children} niños (${FREE_LIMITS.routinesPerChild} por niño). Rutinas para toda la tribu, sin límite, con Tribukit Familia.`,
  },
  boards: {
    fr: `La version gratuite propose ${FREE_LIMITS.children} tableaux de gommettes. Un tableau pour chaque enfant avec Tribukit Famille.`,
    es: `La versión gratuita ofrece ${FREE_LIMITS.children} tablas de pegatinas. Una tabla para cada peque con Tribukit Familia.`,
  },
  songs: { fr: 'Cette berceuse fait partie de Tribukit Famille.', es: 'Esta nana forma parte de Tribukit Familia.' },
  wake: { fr: 'Le feu vert du réveil fait partie de Tribukit Famille.', es: 'La luz verde del despertar forma parte de Tribukit Familia.' },
};

// ---------- règles (fonctions pures, testées) ----------
export const isGameLocked = (gameId: string, premium: boolean) => !premium && PREMIUM_GAMES.includes(gameId);
/** Routines et gommettes de l'enfant n° `index` (0 = premier de la famille) : verrouillées ? L'agenda et la roue, jamais. */
export const isChildLocked = (index: number, premium: boolean) => !premium && index >= FREE_LIMITS.children;
/** La routine n° `index` de l'enfant n° `child` est-elle verrouillée ? */
export const isRoutineLocked = (child: number, index: number, premium: boolean) =>
  isChildLocked(child, premium) || (!premium && index >= FREE_LIMITS.routinesPerChild);
export const isSongLocked = (index: number, premium: boolean) => !premium && index >= FREE_LIMITS.songs;
export const isWakeLocked = (premium: boolean) => !premium;
