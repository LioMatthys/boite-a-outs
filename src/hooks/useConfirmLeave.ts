import { usePreventRemove } from 'expo-router';
import { useState } from 'react';
import { confirmDialog } from '@/components/Dialog';

/**
 * Tant que `active` est vrai, demande confirmation avant de quitter l'écran
 * (bouton retour Android, geste, flèche de l'en-tête) : une partie ou un formulaire en cours n'est pas perdu par erreur.
 *
 * Pour quitter vraiment, il faut appeler `repeat()` (et non renvoyer l'action à la main) : cette version
 * d'Expo Router bloquerait de nouveau une action renvoyée telle quelle, et le bouton « Quitter » ne ferait rien.
 */
export function useConfirmLeave(
  active: boolean,
  title = 'Quitter la partie ?',
  message = 'La partie en cours sera perdue.',
) {
  const [leaving, setLeaving] = useState(false);
  usePreventRemove(active && !leaving, ({ repeat }) => {
    confirmDialog({ title, message, confirmLabel: 'Quitter', cancelLabel: 'Rester', destructive: true }).then((ok) => {
      if (!ok) return;
      setLeaving(true);
      repeat();
    });
  });
}
