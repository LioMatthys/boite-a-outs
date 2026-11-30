import { describe, expect, jest, test } from '@jest/globals';
import { DANCERS, dancersFor, seriesOf } from '../gommettes';
import { upgradeStepIcon } from '../routines';

jest.mock('@/storage/useStoredState', () => ({ useStoredState: jest.fn() }));

describe('danse des animaux', () => {
  test('un animal de plus à chaque tableau rempli', () => {
    expect(dancersFor(1)).toEqual([DANCERS[0]]);
    expect(dancersFor(3)).toEqual(DANCERS.slice(0, 3));
  });
  test('toujours au moins un danseur, jamais plus que la troupe', () => {
    expect(dancersFor(0)).toHaveLength(1);
    expect(dancersFor(Number.NaN)).toHaveLength(1);
    expect(dancersFor(500)).toHaveLength(DANCERS.length);
  });
  test('pas deux fois le même animal', () => {
    expect(new Set(DANCERS).size).toBe(DANCERS.length);
  });
  test('série en cours = récompenses déjà obtenues + 1', () => {
    expect(seriesOf({ goal: 10, reward: '', stickers: [], earned: 0 })).toBe(1);
    expect(seriesOf({ goal: 10, reward: '', stickers: [], earned: 4 })).toBe(5);
  });
});

describe('anciens pictos des routines', () => {
  const step = (label: string, icon: string) => ({ id: 'x', label, icon, minutes: 2 }) as never;
  test('le pinceau des dents devient une brosse à dents', () => {
    expect(upgradeStepIcon(step('Se brosser les dents', 'brush')).icon).toBe('tk-brosse-a-dents');
  });
  test('manteau et cartable prennent leurs nouveaux pictos', () => {
    expect(upgradeStepIcon(step('Chaussures et manteau', 'footsteps')).icon).toBe('tk-bottes-manteau');
    expect(upgradeStepIcon(step('Prendre son cartable', 'school')).icon).toBe('tk-cartable');
  });
  test('les choix personnels ne bougent pas', () => {
    expect(upgradeStepIcon(step('Peinture', 'brush')).icon).toBe('brush');
    expect(upgradeStepIcon(step('Promenade', 'footsteps')).icon).toBe('footsteps');
    expect(upgradeStepIcon(step('Aller à l’école', 'school')).icon).toBe('school');
  });
});
