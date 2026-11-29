import { useStoredState } from '@/storage/useStoredState';
import * as billing from './billing';

/** Clé de stockage du déblocage. Exclue des sauvegardes : un achat ne se transmet pas par fichier. */
export const PREMIUM_KEY = 'premium';

type PremiumState = { unlocked: boolean; source: 'store' | 'test' | null; at: string | null };
const LOCKED: PremiumState = { unlocked: false, source: null, at: null };

/** État de « Tribukit Famille » sur cet appareil, et actions pour l'obtenir. */
export function usePremium() {
  const [state, setState, loaded] = useStoredState<PremiumState>(PREMIUM_KEY, LOCKED);
  const unlock = (source: 'store' | 'test') => setState({ unlocked: true, source, at: new Date().toISOString() });

  return {
    premium: state.unlocked === true,
    /** débloqué par le bouton « mode test » (facturation pas encore branchée) */
    testMode: state.source === 'test',
    loaded,
    async purchase() {
      const r = await billing.purchase();
      if (r.ok) unlock('store');
      return r;
    },
    async restore() {
      const r = await billing.restore();
      if (r.ok) unlock('store');
      return r;
    },
    /** Débloque tout sur cet appareil (uniquement tant que BILLING_READY est false). */
    unlockForTesting: () => unlock('test'),
    /** Revient à la version gratuite (mode test). */
    lockForTesting: () => setState(LOCKED),
  };
}
