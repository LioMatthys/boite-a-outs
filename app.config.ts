import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * Config dynamique, pour deux drapeaux de build. Tout le reste est dans app.json.
 *
 * 1. Les mises à jour OTA (EAS Update), seulement dans les APK preview.
 *
 * Le profil « preview » d'eas.json pose TRIBUKIT_OTA=1 (et le canal « preview »). Sans cette
 * variable (production Google Play, development, Expo Go), expo-updates reste éteint et l'appli
 * ne contacte jamais les serveurs d'Expo. Allumé, il envoie à chaque lancement un identifiant
 * d'installation et l'erreur d'un démarrage raté, à déclarer dans la « Sécurité des données » de
 * Google Play : la fiche dit aujourd'hui « aucune donnée collectée ».
 *
 * 2. Le build de test fermé : le profil « closed-test » pose TRIBUKIT_CLOSED_TEST=1, que l'appli
 * lit dans `extra.closedTest` (CLOSED_TEST_BUILD, src/premium/features.ts). Ce build garde le
 * bouton « mode test » de Tribukit Famille, pour que les testeurs essaient les fonctions payantes
 * avant que l'achat existe. Il ne doit jamais partir en production : docs/play-store.md, section 8 bis.
 */
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: config.name ?? 'Tribukit',
  slug: config.slug ?? 'tribukit',
  updates: { ...config.updates, enabled: process.env.TRIBUKIT_OTA === '1' },
  extra: { ...config.extra, closedTest: process.env.TRIBUKIT_CLOSED_TEST === '1' },
});
