import { useNavigation, usePreventRemove } from 'expo-router';
import { Alert } from 'react-native';

/**
 * Tant que `active` est vrai, demande confirmation avant de quitter l'écran
 * (bouton retour Android, geste, flèche de l'en-tête) : une partie ou un formulaire en cours n'est pas perdu par erreur.
 */
export function useConfirmLeave(
  active: boolean,
  title = 'Quitter la partie ?',
  message = 'La partie en cours sera perdue.',
) {
  const navigation = useNavigation();
  usePreventRemove(active, ({ data }) => {
    Alert.alert(title, message, [
      { text: 'Rester', style: 'cancel' },
      { text: 'Quitter', style: 'destructive', onPress: () => navigation.dispatch(data.action) },
    ]);
  });
}
