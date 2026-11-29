import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
/** Délai jusqu'au prochain minuit (+ une marge pour tomber sûrement le lendemain). */
const msToMidnight = (now: Date) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime() + 500;

/**
 * Le jour courant (à 0 h), tenu à jour au passage de minuit et quand l'app revient au premier plan :
 * une app laissée ouverte la veille affiche le bon jour le lendemain matin.
 */
export function useToday() {
  const [today, setToday] = useState(() => startOfDay(new Date()));

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(refresh, msToMidnight(new Date()));
    };
    const refresh = () => {
      const d = startOfDay(new Date());
      // même jour : même référence, pas de rendu inutile
      setToday((prev) => (prev.getTime() === d.getTime() ? prev : d));
      schedule();
    };
    schedule();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') refresh();
    });
    return () => {
      clearTimeout(timer);
      sub.remove();
    };
  }, []);

  return today;
}
