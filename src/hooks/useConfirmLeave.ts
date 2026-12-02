import { usePreventRemove } from 'expo-router';
import { useState } from 'react';
import { confirmDialog } from '@/components/Dialog';
import { useT } from '@/i18n';

/**
 * Tant que `active` est vrai, demande confirmation avant de quitter l'écran
 * (bouton retour Android, geste, flèche de l'en-tête) : une partie ou un formulaire en cours n'est pas perdu par erreur.
 * `title` et `message`, s'ils sont donnés, sont déjà traduits ; par défaut : « Quitter la partie ? » dans la langue affichée.
 *
 * Pour quitter vraiment, il faut appeler `repeat()` (et non renvoyer l'action à la main) : cette version
 * d'Expo Router bloquerait de nouveau une action renvoyée telle quelle, et le bouton « Quitter » ne ferait rien.
 */
export function useConfirmLeave(active: boolean, title?: string, message?: string) {
  const t = useT();
  const [leaving, setLeaving] = useState(false);
  usePreventRemove(active && !leaving, ({ repeat }) => {
    confirmDialog({
      title: title ?? t({ fr: 'Quitter la partie ?', es: '¿Salir de la partida?' }),
      message: message ?? t({ fr: 'La partie en cours sera perdue.', es: 'Se perderá la partida en curso.' }),
      confirmLabel: t({ fr: 'Quitter', es: 'Salir' }),
      cancelLabel: t({ fr: 'Rester', es: 'Quedarme' }),
      destructive: true,
    }).then((ok) => {
      if (!ok) return;
      setLeaving(true);
      repeat();
    });
  });
}
