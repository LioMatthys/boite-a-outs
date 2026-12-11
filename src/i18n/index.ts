/**
 * Langues de l'appli : français et espagnol.
 *
 * Chaque texte est écrit sur place, dans toutes les langues : `{ fr: '…', es: '…' }` (type `L`).
 * TypeScript refuse un texte auquel il manque une langue. Dans un composant :
 *
 *   const t = useT();
 *   <T>{t({ fr: 'Bonjour', es: 'Hola' })}</T>
 *
 * Les listes qui changent d'une langue à l'autre (mots des jeux, devinettes…) sont des `L<string[]>`.
 * Hors de React (notifications, valeurs par défaut créées au premier lancement) : `currentLang()`.
 *
 * Le réglage `reglages.langue` vaut « fr » (par défaut), « es » ou « auto » (langue du téléphone ;
 * un téléphone réglé dans une autre langue reçoit le français).
 */
import { getLocales } from 'expo-localization';
import { useCallback } from 'react';
import { readStored, useStoredState } from '@/storage/useStoredState';

export type Lang = 'fr' | 'es';
export const LANGS: readonly Lang[] = ['fr', 'es'];
export type LangSetting = 'auto' | Lang;

/** Une valeur dans chaque langue. */
export type L<T = string> = Record<Lang, T>;

export const LANG_KEY = 'reglages.langue';
/** Français par défaut, quelle que soit la langue du téléphone. */
const DEFAULT_SETTING: LangSetting = 'fr';

/** Langue du téléphone, si l'appli la parle ; sinon le français. */
export function deviceLang(): Lang {
  try {
    return getLocales()[0]?.languageCode === 'es' ? 'es' : 'fr';
  } catch {
    return 'fr';
  }
}

/** « auto » suit le téléphone ; une valeur inconnue (donnée abîmée) retombe sur le français. */
export const resolveLang = (setting: unknown): Lang => (setting === 'auto' ? deviceLang() : setting === 'es' ? 'es' : 'fr');

/** Réglage de la langue : [réglage, changer, chargé]. */
export function useLangSetting() {
  return useStoredState<LangSetting>(LANG_KEY, DEFAULT_SETTING);
}

/** Langue affichée, mise à jour dès que le réglage change. */
export function useLang(): Lang {
  const [setting] = useLangSetting();
  return resolveLang(setting);
}

/** Choisit le texte de la langue affichée : `t({ fr: '…', es: '…' })`. */
export function useT() {
  const lang = useLang();
  return useCallback(<T>(l: L<T>): T => l[lang], [lang]);
}

/** Langue affichée, hors de React (notifications, données créées au premier lancement). */
export function currentLang(): Lang {
  return resolveLang(readStored<LangSetting>(LANG_KEY, DEFAULT_SETTING).value);
}

/** Texte dans la langue affichée, hors de React. */
export const tr = <T>(l: L<T>): T => l[currentLang()];
