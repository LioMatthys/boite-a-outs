import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * Config dynamique, pour une seule chose : allumer les mises à jour OTA (EAS Update) dans les
 * APK preview. Tout le reste est dans app.json.
 *
 * Le profil « preview » d'eas.json pose TRIBUKIT_OTA=1 (et le canal « preview »). Sans cette
 * variable (production Google Play, development, Expo Go), expo-updates reste éteint et l'appli
 * ne contacte jamais les serveurs d'Expo. Allumé, il envoie à chaque lancement un identifiant
 * d'installation et l'erreur d'un démarrage raté, à déclarer dans la « Sécurité des données » de
 * Google Play : la fiche dit aujourd'hui « aucune donnée collectée ».
 */
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: config.name ?? 'Tribukit',
  slug: config.slug ?? 'tribukit',
  updates: { ...config.updates, enabled: process.env.TRIBUKIT_OTA === '1' },
});
