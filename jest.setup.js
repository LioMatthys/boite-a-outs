/* eslint-disable no-undef */
// Stockage en mémoire pour les tests (AsyncStorage n'existe pas hors du téléphone).
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
