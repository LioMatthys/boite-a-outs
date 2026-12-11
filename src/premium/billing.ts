/**
 * Facturation Google Play (expo-iap) : point d'entrée unique pour acheter et restaurer « Tribukit Famille ».
 *
 * - Achat unique non consommable PRODUCT_ID, créé dans la Play Console (docs/play-store.md).
 * - Tout passe par Google Play et se vérifie sur l'appareil : pas de serveur, aucune donnée reçue.
 * - Le déblocage stocké (clé `premium`) n'est qu'un cache : usePremiumSync() le recale sur
 *   Google Play à chaque lancement.
 * - Un achat payé est confirmé (« acknowledge ») tout de suite, sinon Google le rembourse sous 3 jours.
 * - Le store n'existe que dans un vrai build Android (build de développement ou installé depuis
 *   Google Play) : dans Expo Go, toutes les fonctions répondent « indisponible ».
 * Plus tard, compte famille (docs/PRODUCTISATION.md, étape G) : RevenueCat pourra reprendre les
 * achats existants avec syncPurchases, sans rien demander aux familles.
 */
import Constants, { ExecutionEnvironment } from 'expo-constants';
// le module natif n'est chargé qu'au premier appel : l'import seul ne plante pas dans Expo Go
import * as Iap from 'expo-iap';
import type { Purchase } from 'expo-iap';
import { Platform } from 'react-native';
import { tr } from '@/i18n';
import { PRODUCT_ID } from './features';
import { errorKind, findFamilyPurchase, needsAcknowledge } from './purchases';

export type BillingResult =
  | { ok: true }
  /** `message` est déjà dans la langue affichée */
  | { ok: false; reason: 'cancelled' | 'pending' | 'unavailable' | 'not-owned' | 'error'; message?: string };

type IapModule = typeof Iap;

/** Ajoute le code d'erreur de Google Play au message : utile quand une famille nous écrit. */
const withCode = (message: string, code?: string | null) =>
  code ? `${message}\n\n${tr({ fr: `Code : ${code}`, es: `Código: ${code}` })}` : message;

const unavailable = (code?: string | null): BillingResult => ({
  ok: false,
  reason: 'unavailable',
  message: withCode(
    tr({
      fr: 'Google Play ne répond pas sur ce téléphone. Vérifiez que l’app vient bien de Google Play et que vous êtes connecté à votre compte Google.',
      es: 'Google Play no responde en este teléfono. Comprueba que la app viene de Google Play y que has iniciado sesión en tu cuenta de Google.',
    }),
    code,
  ),
});

const pending = (): BillingResult => ({
  ok: false,
  reason: 'pending',
  message: tr({
    fr: 'Le paiement est en attente. Tribukit Famille se débloquera tout seul dès que Google l’aura validé.',
    es: 'El pago está pendiente. Tribukit Familia se desbloqueará solo en cuanto Google lo confirme.',
  }),
});

function fromError(code: string | null | undefined): BillingResult {
  switch (errorKind(code)) {
    case 'cancelled':
      return { ok: false, reason: 'cancelled' };
    case 'pending':
      return pending();
    case 'unavailable':
      return unavailable(code);
    case 'network':
      return {
        ok: false,
        reason: 'error',
        message: withCode(
          tr({
            fr: 'Pas de connexion à Google Play. Vérifiez internet puis réessayez.',
            es: 'No hay conexión con Google Play. Comprueba internet y vuelve a intentarlo.',
          }),
          code,
        ),
      };
    default:
      return {
        ok: false,
        reason: 'error',
        message: withCode(
          tr({
            fr: 'L’achat n’a pas pu aboutir. Réessayez dans un moment.',
            es: 'No se ha podido completar la compra. Inténtalo dentro de un rato.',
          }),
          code,
        ),
      };
  }
}

// ---------- connexion au store, ouverte une fois pour toute l'app ----------

let connecting: Promise<IapModule | null> | null = null;
/** Achat en cours : résolu par les écouteurs globaux. */
let waiting: ((r: BillingResult) => void) | null = null;
/** Appelés quand un achat se confirme hors du parcours d'achat (paiement en attente validé). */
const confirmedListeners = new Set<() => void>();

function settle(r: BillingResult) {
  const resolve = waiting;
  waiting = null;
  resolve?.(r);
}

/** Confirme l'achat auprès de Google s'il ne l'est pas encore. Une erreur est rattrapée au prochain lancement. */
async function acknowledge(iap: IapModule, p: Purchase) {
  if (!needsAcknowledge(p)) return;
  try {
    await iap.finishTransaction({ purchase: p, isConsumable: false });
  } catch {
    // reste non confirmé : checkOwned() réessaiera au prochain lancement
  }
}

async function onPurchaseUpdated(iap: IapModule, p: Purchase) {
  if (p.productId !== PRODUCT_ID) return;
  if (p.purchaseState === 'purchased') {
    await acknowledge(iap, p);
    if (waiting) settle({ ok: true });
    else confirmedListeners.forEach((l) => l());
  } else if (p.purchaseState === 'pending') {
    settle(pending());
  }
}

/** Erreur d'expo-iap : seul le code compte (ErrorCode, chaîne). */
function onPurchaseError(e: { code?: string | null }) {
  if (!waiting) return;
  // déjà acheté sur ce compte : on le retrouve plutôt que d'afficher une erreur
  if (errorKind(e.code) === 'owned') restore().then(settle);
  else settle(fromError(e.code));
}

/** expo-iap connecté, ou null quand il n'y a pas de Google Play (Expo Go, iOS, web, erreur). */
function store(): Promise<IapModule | null> {
  if (Platform.OS !== 'android' || Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
    return Promise.resolve(null);
  }
  if (!connecting) {
    connecting = (async () => {
      try {
        const iap = Iap;
        await iap.initConnection();
        iap.purchaseUpdatedListener((p) => void onPurchaseUpdated(iap, p));
        iap.purchaseErrorListener(onPurchaseError);
        return iap;
      } catch {
        // on retentera au prochain appel
        connecting = null;
        return null;
      }
    })();
  }
  return connecting;
}

// ---------- API ----------

/** Prix affiché par Google Play (dans la devise du compte), ou null si le produit est introuvable. */
export async function storePrice(): Promise<string | null> {
  const iap = await store();
  if (!iap) return null;
  try {
    const products = await iap.fetchProducts({ skus: [PRODUCT_ID], type: 'in-app' });
    const product = (products ?? []).find((p) => p.id === PRODUCT_ID);
    return product?.displayPrice ?? null;
  } catch {
    return null;
  }
}

/** Lance l'achat de Tribukit Famille. Se résout quand Google Play a répondu. */
export async function purchase(): Promise<BillingResult> {
  const iap = await store();
  if (!iap) return unavailable();
  // un seul achat à la fois : le précédent compte comme abandonné
  settle({ ok: false, reason: 'cancelled' });
  return new Promise<BillingResult>((resolve) => {
    waiting = resolve;
    iap
      .requestPurchase({ request: { google: { skus: [PRODUCT_ID] } }, type: 'in-app' })
      .catch((e: { code?: string } | undefined) => {
        if (waiting !== resolve) return;
        if (errorKind(e?.code) === 'owned') restore().then(settle);
        else settle(fromError(e?.code));
      });
  });
}

/**
 * Tribukit Famille est-il acheté sur le compte Google du téléphone ?
 * null si Google Play est injoignable : on garde alors l'état connu.
 * Confirme au passage un achat qui ne l'aurait pas été.
 */
export async function checkOwned(): Promise<boolean | null> {
  return (await readOwned()).owned;
}

/** checkOwned, avec le code d'erreur de Google Play quand il ne répond pas. */
async function readOwned(): Promise<{ owned: boolean | null; code?: string | null }> {
  const iap = await store();
  if (!iap) return { owned: null };
  try {
    const owned = findFamilyPurchase(await iap.getAvailablePurchases());
    if (owned) await acknowledge(iap, owned);
    return { owned: owned !== undefined };
  } catch (e) {
    return { owned: null, code: (e as { code?: string | null } | undefined)?.code };
  }
}

/** Retrouve un achat déjà fait (nouveau téléphone, réinstallation). */
export async function restore(): Promise<BillingResult> {
  const { owned, code } = await readOwned();
  if (owned === null) return unavailable(code);
  return owned ? { ok: true } : { ok: false, reason: 'not-owned' };
}

/** Prévient quand un achat se confirme en dehors du parcours d'achat. Renvoie la fonction de désabonnement. */
export function onPurchaseConfirmed(listener: () => void): () => void {
  confirmedListeners.add(listener);
  return () => {
    confirmedListeners.delete(listener);
  };
}
