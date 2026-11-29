import { useAudioPlayer } from 'expo-audio';
import { useCallback } from 'react';

const SFX = {
  ding: require('../../assets/sounds/ding.wav'),
  buzz: require('../../assets/sounds/buzz.wav'),
  tick: require('../../assets/sounds/tick.wav'),
};

/** Petit effet sonore ponctuel (fin de chrono, bonne réponse…). */
export function useSfx(name: keyof typeof SFX) {
  const player = useAudioPlayer(SFX[name]);
  return useCallback(() => {
    // seekTo est asynchrone : on rejoue depuis le début une fois revenu à 0
    Promise.resolve()
      .then(() => player.seekTo(0))
      .then(() => player.play())
      .catch(() => {
        // lecteur indisponible : on ignore
      });
  }, [player]);
}
