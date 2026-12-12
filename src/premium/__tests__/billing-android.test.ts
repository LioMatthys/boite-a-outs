import { beforeEach, expect, jest, test } from '@jest/globals';
import { Platform } from 'react-native';
import { __resetStoreForTests } from '@/storage/useStoredState';
import { checkOwned, onPurchaseConfirmed, purchase, restore, storePrice } from '../billing';
import { PRODUCT_ID } from '../features';

/** Google Play simulé : les écouteurs enregistrés par billing.ts sont gardés pour les déclencher. */
type Listener = (x: unknown) => void;
function mockFakeIap() {
  const fake = {
    purchases: [] as unknown[],
    product: null as unknown,
    onUpdate: null as Listener | null,
    onError: null as Listener | null,
    initConnection: jest.fn(async () => true),
    purchaseUpdatedListener: jest.fn((cb: Listener) => {
      fake.onUpdate = cb;
      return { remove() {} };
    }),
    purchaseErrorListener: jest.fn((cb: Listener) => {
      fake.onError = cb;
      return { remove() {} };
    }),
    fetchProducts: jest.fn(async (_args: unknown) => (fake.product ? [fake.product] : [])),
    requestPurchase: jest.fn(async (_args: unknown) => null),
    finishTransaction: jest.fn(async (_args: unknown) => undefined),
    getAvailablePurchases: jest.fn(async (): Promise<unknown[]> => fake.purchases),
  };
  return fake;
}
// la fabrique s'exécute avant le corps du fichier (imports remontés) : le faux store est créé dedans,
// par une fonction (déclaration remontée elle aussi) au nom préfixé « mock », comme l'exige jest
jest.mock('expo-iap', () => mockFakeIap());
const mockIap = jest.requireMock<ReturnType<typeof mockFakeIap>>('expo-iap');
jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { executionEnvironment: 'standalone', expoConfig: {} },
  ExecutionEnvironment: { Bare: 'bare', Standalone: 'standalone', StoreClient: 'storeClient' },
}));
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'fr' }] }));

const bought = (extra: object = {}) => ({ productId: PRODUCT_ID, purchaseState: 'purchased', isAcknowledgedAndroid: false, ...extra });

/** Attend que billing.ts ait lancé l'achat (connexion et import asynchrones). */
async function untilRequested() {
  for (let i = 0; i < 50 && mockIap.requestPurchase.mock.calls.length === 0; i++) {
    await new Promise<void>((r) => setImmediate(r));
  }
  expect(mockIap.requestPurchase).toHaveBeenCalled();
}

beforeEach(() => {
  jest.replaceProperty(Platform, 'OS', 'android');
  __resetStoreForTests();
  mockIap.purchases = [];
  mockIap.product = { id: PRODUCT_ID, displayPrice: '5,49 €' };
  mockIap.requestPurchase.mockClear();
  mockIap.finishTransaction.mockClear();
  mockIap.getAvailablePurchases.mockImplementation(async () => mockIap.purchases);
});

test('le prix vient de Google Play ; produit introuvable → null', async () => {
  expect(await storePrice()).toBe('5,49 €');
  mockIap.product = null;
  expect(await storePrice()).toBeNull();
  // Billing Library 8 : le produit pas encore créé revient quand même, sans prix
  mockIap.product = { id: PRODUCT_ID, displayPrice: '', productStatusAndroid: 'not-found' };
  expect(await storePrice()).toBeNull();
});

test('achat payé : confirmé auprès de Google (non consommable) puis débloqué', async () => {
  const result = purchase();
  await untilRequested();
  expect(mockIap.requestPurchase).toHaveBeenCalledWith({ request: { google: { skus: [PRODUCT_ID] } }, type: 'in-app' });
  mockIap.onUpdate?.(bought());
  expect(await result).toEqual({ ok: true });
  expect(mockIap.finishTransaction).toHaveBeenCalledWith({ purchase: bought(), isConsumable: false });
});

test('achat abandonné ou en attente : pas de déblocage', async () => {
  const cancelled = purchase();
  await untilRequested();
  mockIap.onError?.({ code: 'user-cancelled', message: '' });
  expect(await cancelled).toEqual({ ok: false, reason: 'cancelled' });

  mockIap.requestPurchase.mockClear();
  const waiting = purchase();
  await untilRequested();
  mockIap.onUpdate?.(bought({ purchaseState: 'pending' }));
  expect(await waiting).toMatchObject({ ok: false, reason: 'pending' });
  expect(mockIap.finishTransaction).not.toHaveBeenCalled();
});

test('paiement en attente validé plus tard : prévient l’app, hors du parcours d’achat', async () => {
  // connexion ouverte (et écouteurs enregistrés) par un premier appel
  await storePrice();
  const confirmed = jest.fn();
  const stop = onPurchaseConfirmed(confirmed);
  mockIap.onUpdate?.(bought());
  await new Promise<void>((r) => setImmediate(r));
  expect(confirmed).toHaveBeenCalledTimes(1);
  expect(mockIap.finishTransaction).toHaveBeenCalledTimes(1);
  stop();
});

test('déjà acheté sur ce compte : l’achat est retrouvé au lieu d’une erreur', async () => {
  mockIap.purchases = [bought({ isAcknowledgedAndroid: true })];
  const result = purchase();
  await untilRequested();
  mockIap.onError?.({ code: 'already-owned', message: '' });
  expect(await result).toEqual({ ok: true });
});

test('vérification : achat retrouvé (et confirmé s’il ne l’était pas), absent, ou store en panne', async () => {
  mockIap.purchases = [{ productId: 'autre', purchaseState: 'purchased' }, bought()];
  expect(await checkOwned()).toBe(true);
  expect(mockIap.finishTransaction).toHaveBeenCalledTimes(1);

  mockIap.finishTransaction.mockClear();
  mockIap.purchases = [bought({ isAcknowledgedAndroid: true })];
  expect(await checkOwned()).toBe(true);
  expect(mockIap.finishTransaction).not.toHaveBeenCalled();

  mockIap.purchases = [bought({ purchaseState: 'pending' })];
  expect(await checkOwned()).toBe(false);
  expect(await restore()).toEqual({ ok: false, reason: 'not-owned' });

  mockIap.getAvailablePurchases.mockImplementation(async () => {
    throw new Error('service-disconnected');
  });
  expect(await checkOwned()).toBeNull();
  expect(await restore()).toMatchObject({ ok: false, reason: 'unavailable' });

  // le code de Google Play est repris dans le message, pour le support
  mockIap.getAvailablePurchases.mockImplementation(async () => {
    throw Object.assign(new Error('déconnecté'), { code: 'service-disconnected' });
  });
  const down = await restore();
  expect(!down.ok && down.message).toContain('Code : service-disconnected');
});

test('erreur inattendue de Google Play : message d’échec avec son code', async () => {
  const result = purchase();
  await untilRequested();
  mockIap.onError?.({ code: 'developer-error', message: '' });
  const r = await result;
  expect(r).toMatchObject({ ok: false, reason: 'error' });
  expect(!r.ok && r.message).toContain('Code : developer-error');
});
