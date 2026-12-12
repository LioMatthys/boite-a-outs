/**
 * Règles pures de l'achat « Tribukit Famille », sans dépendance au store : testées dans __tests__.
 * Le branchement à Google Play (expo-iap) est dans billing.ts.
 */
import { PRODUCT_ID } from './features';

/** Déblocage stocké sur l'appareil (clé `premium`). Ce n'est qu'un cache : Google Play fait foi. */
export type PremiumState = { unlocked: boolean; source: 'store' | 'test' | null; at: string | null };
export const LOCKED: PremiumState = { unlocked: false, source: null, at: null };

export const unlockedBy = (source: 'store' | 'test', now = new Date()): PremiumState => ({
  unlocked: true,
  source,
  at: now.toISOString(),
});

/** Ce qu'il faut savoir d'un achat renvoyé par Google Play. */
export type PurchaseLike = {
  productId: string;
  purchaseState: string;
  isAcknowledgedAndroid?: boolean | null;
};

/** L'achat de Tribukit Famille parmi ceux du compte, s'il est payé (pas « en attente »). */
export function findFamilyPurchase<P extends PurchaseLike>(purchases: readonly P[] | null | undefined): P | undefined {
  if (!Array.isArray(purchases)) return undefined;
  return purchases.find((p) => p?.productId === PRODUCT_ID && p.purchaseState === 'purchased');
}

/** Google rembourse un achat non confirmé sous 3 jours : il faut le confirmer une fois. */
export const needsAcknowledge = (p: PurchaseLike) => p.isAcknowledgedAndroid !== true;

/** Ce qu'il faut savoir d'un produit renvoyé par Google Play. */
export type ProductLike = { id: string; displayPrice?: string | null; productStatusAndroid?: string | null };

/**
 * Prix de Tribukit Famille à afficher, ou null s'il n'est pas achetable. Depuis la Billing
 * Library 8, un produit introuvable (pas encore créé, ou inactif dans la Play Console) revient
 * quand même dans la liste, avec le statut « not-found » et un prix vide : sans ce contrôle, le
 * bouton affichait « Débloquer pour » sans prix.
 */
export function familyPrice(products: readonly ProductLike[] | null | undefined): string | null {
  const p = (products ?? []).find((x) => x.id === PRODUCT_ID);
  if (!p || (p.productStatusAndroid != null && p.productStatusAndroid !== 'ok')) return null;
  return p.displayPrice?.trim() || null;
}

/** Famille d'erreur, à partir du code d'erreur d'expo-iap (ErrorCode). */
export type ErrorKind = 'cancelled' | 'owned' | 'pending' | 'network' | 'unavailable' | 'error';

export function errorKind(code: string | null | undefined): ErrorKind {
  switch (code) {
    case 'user-cancelled':
      return 'cancelled';
    case 'already-owned':
      return 'owned';
    case 'pending':
    case 'deferred-payment':
      return 'pending';
    case 'network-error':
    case 'service-timeout':
    case 'service-disconnected':
    case 'connection-closed':
      return 'network';
    case 'billing-unavailable':
    case 'item-unavailable':
    case 'sku-not-found':
    case 'feature-not-supported':
    case 'init-connection':
    case 'not-prepared':
    case 'iap-not-available':
      return 'unavailable';
    default:
      return 'error';
  }
}

/**
 * État après la vérification auprès de Google Play au lancement.
 * - `owned` null : store injoignable, on garde le cache tel quel ;
 * - acheté : débloqué (source `store`) ;
 * - pas acheté : on retire un déblocage `store` (achat remboursé, autre compte Google) et un
 *   déblocage `test` quand le mode test n'est plus proposé.
 * Renvoie `prev` lui-même quand rien ne change.
 */
export function syncPremium(prev: PremiumState, owned: boolean | null, testAllowed: boolean, now = new Date()): PremiumState {
  if (owned === null) return prev;
  if (owned) return prev.unlocked === true && prev.source === 'store' ? prev : unlockedBy('store', now);
  if (prev.source === 'store') return LOCKED;
  if (prev.source === 'test' && !testAllowed) return LOCKED;
  return prev;
}
