/**
 * Facturation Google Play : point d'entrée unique pour acheter et restaurer « Tribukit Famille ».
 *
 * Pas encore branchée (BILLING_READY = false). Pour la brancher (voir docs/PRODUCTISATION.md, étape « Facturation ») :
 *  1. créer le produit non consommable PRODUCT_ID dans la Play Console ;
 *  2. `npx expo install expo-iap` (bibliothèque recommandée par la doc Expo, sans serveur tiers),
 *     puis refaire un build de développement (code natif) ;
 *  3. implémenter purchase() / restore() ci-dessous avec expo-iap, et passer BILLING_READY à true.
 * L'achat est ensuite vérifié au lancement par restore() : le déblocage stocké sur l'appareil n'est qu'un cache.
 */
import { BILLING_READY } from './features';

export type BillingResult =
  | { ok: true }
  | { ok: false; reason: 'cancelled' | 'unavailable' | 'not-owned' | 'error'; message?: string };

const UNAVAILABLE: BillingResult = {
  ok: false,
  reason: 'unavailable',
  message: 'Les achats ne sont pas encore ouverts dans cette version de l’app.',
};

/** Lance l'achat de Tribukit Famille. */
export async function purchase(): Promise<BillingResult> {
  if (!BILLING_READY) return UNAVAILABLE;
  return UNAVAILABLE;
}

/** Retrouve un achat déjà fait (nouveau téléphone, réinstallation). */
export async function restore(): Promise<BillingResult> {
  if (!BILLING_READY) return UNAVAILABLE;
  return UNAVAILABLE;
}
