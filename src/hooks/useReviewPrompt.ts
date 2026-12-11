import { useFocusEffect } from 'expo-router';
import * as StoreReview from 'expo-store-review';
import { useCallback } from 'react';
import { useStudioIntroOver } from '@/components/StudioIntro';
import { shouldAskReview, useEngagement } from '@/data/engagement';

/** Délai après l'arrivée sur l'écran : la fenêtre de Google ne surgit pas pendant la transition. */
const DELAY_MS = 1500;

/**
 * Demande un avis Google Play (fenêtre intégrée, sans quitter l'app) quand un bon moment vient
 * de passer : 3e routine finie ou tableau de gommettes rempli (src/data/engagement.ts).
 * Monté sur l'accueil : on y revient après la fête, pas au milieu.
 * Jamais de repli vers la fiche Play Store (requestReview l'ouvrirait si la fenêtre intégrée
 * manque) : sortir de l'app passerait sans barrière parentale.
 */
export function useReviewPrompt() {
  const { engagement, loaded, reviewAsked } = useEngagement();
  // pas par-dessus l'intro Grabuge Studio, au démarrage
  const introOver = useStudioIntroOver();
  const due = loaded && introOver && shouldAskReview(engagement);

  useFocusEffect(
    useCallback(() => {
      if (!due) return;
      let alive = true;
      const timer = setTimeout(async () => {
        try {
          if (!alive || !(await StoreReview.isAvailableAsync())) return;
          // noté avant d'afficher : Google décide seul s'il montre la fenêtre, on ne redemande pas
          reviewAsked();
          await StoreReview.requestReview();
        } catch {
          // pas de fenêtre d'avis : tant pis, rien ne change pour la famille
        }
      }, DELAY_MS);
      return () => {
        alive = false;
        clearTimeout(timer);
      };
    }, [due, reviewAsked]),
  );
}
