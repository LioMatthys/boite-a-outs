import { describe, expect, test } from '@jest/globals';
import { PRODUCT_ID } from '../features';
import { LOCKED, errorKind, familyPrice, findFamilyPurchase, needsAcknowledge, syncPremium, unlockedBy } from '../purchases';

const NOW = new Date('2026-12-11T10:00:00Z');

describe('findFamilyPurchase', () => {
  test('seul un achat payé de Tribukit Famille compte', () => {
    const ok = { productId: PRODUCT_ID, purchaseState: 'purchased' };
    expect(findFamilyPurchase([{ productId: 'autre', purchaseState: 'purchased' }, ok])).toBe(ok);
    expect(findFamilyPurchase([{ productId: PRODUCT_ID, purchaseState: 'pending' }])).toBeUndefined();
    expect(findFamilyPurchase([])).toBeUndefined();
    expect(findFamilyPurchase(null)).toBeUndefined();
  });

  test('confirmation demandée tant que Google ne l’a pas enregistrée', () => {
    expect(needsAcknowledge({ productId: PRODUCT_ID, purchaseState: 'purchased', isAcknowledgedAndroid: false })).toBe(true);
    expect(needsAcknowledge({ productId: PRODUCT_ID, purchaseState: 'purchased' })).toBe(true);
    expect(needsAcknowledge({ productId: PRODUCT_ID, purchaseState: 'purchased', isAcknowledgedAndroid: true })).toBe(false);
  });
});

test('codes d’erreur d’expo-iap regroupés par conduite à tenir', () => {
  expect(errorKind('user-cancelled')).toBe('cancelled');
  expect(errorKind('already-owned')).toBe('owned');
  expect(errorKind('pending')).toBe('pending');
  expect(errorKind('deferred-payment')).toBe('pending');
  expect(errorKind('network-error')).toBe('network');
  expect(errorKind('billing-unavailable')).toBe('unavailable');
  expect(errorKind('sku-not-found')).toBe('unavailable');
  expect(errorKind('developer-error')).toBe('error');
  expect(errorKind(undefined)).toBe('error');
});

describe('syncPremium (vérification au lancement)', () => {
  const store = unlockedBy('store', new Date('2026-01-01'));
  const test_ = unlockedBy('test', new Date('2026-01-01'));

  test('store injoignable : rien ne change', () => {
    expect(syncPremium(store, null, false, NOW)).toBe(store);
    expect(syncPremium(LOCKED, null, false, NOW)).toBe(LOCKED);
  });

  test('acheté : débloqué par le store, sans réécrire un état déjà bon', () => {
    expect(syncPremium(store, true, false, NOW)).toBe(store);
    expect(syncPremium(LOCKED, true, false, NOW)).toEqual(unlockedBy('store', NOW));
    expect(syncPremium(test_, true, true, NOW)).toEqual(unlockedBy('store', NOW));
  });

  test('pas acheté : un achat remboursé est retiré', () => {
    expect(syncPremium(store, false, true, NOW)).toEqual(LOCKED);
    expect(syncPremium(LOCKED, false, false, NOW)).toBe(LOCKED);
  });

  test('pas acheté : le mode test ne survit que là où il est proposé', () => {
    expect(syncPremium(test_, false, true, NOW)).toBe(test_);
    expect(syncPremium(test_, false, false, NOW)).toEqual(LOCKED);
  });
});

describe('familyPrice', () => {
  test('le prix de Google Play, tel quel', () => {
    expect(familyPrice([{ id: PRODUCT_ID, displayPrice: '4,99 €', productStatusAndroid: 'ok' }])).toBe('4,99 €');
    expect(familyPrice([{ id: PRODUCT_ID, displayPrice: '4,99 €' }])).toBe('4,99 €');
  });
  test('produit absent, pas encore créé ou sans prix : null (« Achat bientôt disponible »)', () => {
    expect(familyPrice(null)).toBeNull();
    expect(familyPrice([{ id: 'autre', displayPrice: '1 €' }])).toBeNull();
    expect(familyPrice([{ id: PRODUCT_ID, displayPrice: '', productStatusAndroid: 'not-found' }])).toBeNull();
    expect(familyPrice([{ id: PRODUCT_ID, displayPrice: '4,99 €', productStatusAndroid: 'no-offers-available' }])).toBeNull();
    expect(familyPrice([{ id: PRODUCT_ID, displayPrice: '  ' }])).toBeNull();
  });
});
