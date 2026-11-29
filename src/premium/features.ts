/**
 * Ce qui est gratuit et ce que débloque « Tribukit Famille » (achat unique, sans abonnement ni pub).
 * Seule source de vérité : les écrans n'utilisent que ces constantes et ces fonctions.
 * Voir docs/PRODUCTISATION.md pour le raisonnement.
 */
import type { IconName } from '@/components/ui';

/** Produit Google Play (achat intégré « non consommable »), à créer dans la Play Console. */
export const PRODUCT_ID = 'tribukit_famille';
/** Prix affiché tant que le prix réel n'est pas lu depuis le store. */
export const DISPLAY_PRICE = '4,99 €';

/**
 * Tant que la facturation Google Play n'est pas branchée (voir src/premium/billing.ts),
 * le paywall propose un bouton « mode test » qui débloque tout sur l'appareil.
 * À passer à true dans le même commit que l'intégration de la facturation.
 */
export const BILLING_READY = false;

/** Limites de la version gratuite. */
export const FREE_LIMITS = {
  /** routines (les deux proposées au départ : matin et soir) */
  routines: 2,
  /** tableaux de gommettes (un par enfant) */
  boards: 2,
  /** berceuses de la veilleuse (les premières de la liste) */
  songs: 2,
} as const;

/** Jeux réservés à Tribukit Famille (identifiants de src/data/games.ts). */
export const PREMIUM_GAMES: readonly string[] = ['times-up', 'histoires', 'voiture'];

export type PremiumFeature = 'game' | 'routines' | 'boards' | 'songs' | 'wake';

/** Ce que l'on gagne, affiché sur l'écran Tribukit Famille. */
export const PERKS: { icon: IconName; title: string; desc: string }[] = [
  { icon: 'game-controller', title: 'Tous les jeux', desc: 'Trois manches, Histoires du soir et En voiture.' },
  { icon: 'moon', title: 'Toute la veilleuse', desc: 'Toutes les berceuses et le feu vert du réveil.' },
  { icon: 'checkmark-done', title: 'Routines illimitées', desc: 'Matin, soir, bain, devoirs… autant que vous voulez.' },
  { icon: 'star', title: 'Gommettes pour toute la tribu', desc: 'Un tableau pour chaque enfant, sans limite.' },
  { icon: 'heart', title: 'Un seul paiement', desc: 'Pas d’abonnement, pas de publicité, vos données restent sur le téléphone.' },
];

/** Message d'accroche quand on touche une fonction verrouillée. */
export const FEATURE_PITCH: Record<PremiumFeature, string> = {
  game: 'Ce jeu fait partie de Tribukit Famille.',
  routines: `La version gratuite garde ${FREE_LIMITS.routines} routines. Créez-en autant que vous voulez avec Tribukit Famille.`,
  boards: `La version gratuite propose ${FREE_LIMITS.boards} tableaux de gommettes. Un tableau pour chaque enfant avec Tribukit Famille.`,
  songs: 'Cette berceuse fait partie de Tribukit Famille.',
  wake: 'Le feu vert du réveil fait partie de Tribukit Famille.',
};

// ---------- règles (fonctions pures, testées) ----------
export const isGameLocked = (gameId: string, premium: boolean) => !premium && PREMIUM_GAMES.includes(gameId);
export const canAddRoutine = (count: number, premium: boolean) => premium || count < FREE_LIMITS.routines;
/** Le tableau n° `index` (0 = premier enfant) est-il verrouillé ? */
export const isBoardLocked = (index: number, premium: boolean) => !premium && index >= FREE_LIMITS.boards;
export const isSongLocked = (index: number, premium: boolean) => !premium && index >= FREE_LIMITS.songs;
export const isWakeLocked = (premium: boolean) => !premium;
