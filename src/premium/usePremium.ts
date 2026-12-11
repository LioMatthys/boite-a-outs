import { useEffect, useState } from 'react';
import { useStoredState } from '@/storage/useStoredState';
import * as billing from './billing';
import { DISPLAY_PRICE, TEST_UNLOCK } from './features';
import { LOCKED, PremiumState, syncPremium, unlockedBy } from './purchases';

/** Clé de stockage du déblocage. Exclue des sauvegardes : un achat ne se transmet pas par fichier. */
export const PREMIUM_KEY = 'premium';

/** Lecture défensive : la valeur stockée peut être abîmée. */
const readState = (s: PremiumState | null | undefined): PremiumState =>
  s && typeof s === 'object' && s.unlocked === true && (s.source === 'store' || s.source === 'test')
    ? s
    : LOCKED;

/** État de « Tribukit Famille » sur cet appareil, et actions pour l'obtenir. */
export function usePremium() {
  const [raw, setState, loaded] = useStoredState<PremiumState>(PREMIUM_KEY, LOCKED);
  const state = readState(raw);

  return {
    premium: state.unlocked,
    /** débloqué par le bouton « mode test » */
    testMode: state.source === 'test',
    loaded,
    async purchase() {
      const r = await billing.purchase();
      if (r.ok) setState(unlockedBy('store'));
      return r;
    },
    async restore() {
      const r = await billing.restore();
      if (r.ok) setState(unlockedBy('store'));
      return r;
    },
    /** Débloque tout sur cet appareil (seulement si TEST_UNLOCK). */
    unlockForTesting: () => {
      if (TEST_UNLOCK) setState(unlockedBy('test'));
    },
    /** Revient à la version gratuite (mode test). */
    lockForTesting: () => setState(LOCKED),
  };
}

/**
 * Recale le déblocage sur Google Play au lancement, et débloque quand un paiement en attente
 * se confirme. Monté une fois, dans le layout racine.
 */
export function usePremiumSync() {
  const [, setState, loaded] = useStoredState<PremiumState>(PREMIUM_KEY, LOCKED);

  useEffect(() => {
    if (!loaded) return;
    let alive = true;
    billing.checkOwned().then((owned) => {
      if (alive) setState((prev) => syncPremium(readState(prev), owned, TEST_UNLOCK));
    });
    return () => {
      alive = false;
    };
    // setState est stable : une seule vérification par lancement, une fois le cache chargé
  }, [loaded, setState]);

  useEffect(() => billing.onPurchaseConfirmed(() => setState(unlockedBy('store'))), [setState]);
}

/** Prix de Tribukit Famille lu sur Google Play, gardé pour la session. */
let priceCache: string | null = null;

/**
 * Prix à afficher, et si le produit est disponible sur Google Play.
 * `available` vaut null pendant la lecture, false si le produit est introuvable (pas encore
 * actif dans la Play Console, Expo Go, pas de compte Google).
 */
export function useStorePrice(): { price: string; available: boolean | null } {
  const [price, setPrice] = useState<string | null>(priceCache);
  const [available, setAvailable] = useState<boolean | null>(priceCache ? true : null);

  useEffect(() => {
    if (priceCache) return;
    let alive = true;
    billing.storePrice().then((p) => {
      if (!alive) return;
      if (p) priceCache = p;
      setPrice(p);
      setAvailable(p !== null);
    });
    return () => {
      alive = false;
    };
  }, []);

  return { price: price ?? DISPLAY_PRICE, available };
}
