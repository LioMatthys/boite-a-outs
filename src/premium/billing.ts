/**
 * Facturation Google Play : point d'entrée unique pour acheter et restaurer « Tribukit Famille ».
 *
 * Pas encore branchée (BILLING_READY = false). Pour la brancher (voir docs/PRODUCTISATION.md, étape « Facturation ») :
 *  1. créer le produit non consommable PRODUCT_ID dans la Play Console, et l'accès « famille » dans RevenueCat ;
 *  2. `npx expo install react-native-purchases` (RevenueCat : l'achat pourra suivre le compte famille et
 *     valoir sur les téléphones des deux parents), puis refaire un build de développement (code natif) ;
 *  3. implémenter purchase() / restore() ci-dessous, et passer BILLING_READY à true.
 * L'achat est ensuite vérifié au lancement : le déblocage stocké sur l'appareil n'est qu'un cache.
 */
import { tr } from '@/i18n';
import { BILLING_READY } from './features';

export type BillingResult =
  | { ok: true }
  /** `message` est déjà dans la langue affichée */
  | { ok: false; reason: 'cancelled' | 'unavailable' | 'not-owned' | 'error'; message?: string };

/** Résultat « achats fermés », dans la langue du moment. */
const unavailable = (): BillingResult => ({
  ok: false,
  reason: 'unavailable',
  message: tr({
    fr: 'Les achats ne sont pas encore ouverts dans cette version de l’app.',
    es: 'Las compras aún no están disponibles en esta versión de la app.',
  }),
});

/** Lance l'achat de Tribukit Famille. */
export async function purchase(): Promise<BillingResult> {
  if (!BILLING_READY) return unavailable();
  return unavailable();
}

/** Retrouve un achat déjà fait (nouveau téléphone, réinstallation). */
export async function restore(): Promise<BillingResult> {
  if (!BILLING_READY) return unavailable();
  return unavailable();
}
