import { describe, expect, jest, test } from '@jest/globals';
import { Routine, defaultRoutines, localizeRoutine, routinesOfChild, withChildRoutines } from '../routines';

jest.mock('@/storage/useStoredState', () => ({ useStoredState: jest.fn() }));

const fr = defaultRoutines('fr');
const es = defaultRoutines('es');
const matin = (list: Routine[]) => list.find((r) => r.id === 'matin')!;

describe('routines de départ', () => {
  test('le français ne change pas (données déjà enregistrées sur les téléphones)', () => {
    expect(fr.map((r) => r.title)).toEqual(['Le matin', 'Le soir']);
    expect(matin(fr).steps.map((s) => s.label)).toEqual([
      'S’habiller',
      'Petit-déjeuner',
      'Se brosser les dents',
      'Chaussures et manteau',
      'Prendre son cartable',
    ]);
  });
  test('existent dans les deux langues, avec les mêmes étapes', () => {
    expect(es).toHaveLength(fr.length);
    es.forEach((r, i) => {
      expect(r.title).not.toBe('');
      expect(r.title).not.toBe(fr[i].title);
      expect(r.steps.map((s) => [s.id, s.icon, s.minutes])).toEqual(fr[i].steps.map((s) => [s.id, s.icon, s.minutes]));
      r.steps.forEach((s, j) => {
        expect(s.label).not.toBe('');
        expect(s.label).not.toBe(fr[i].steps[j].label);
      });
    });
  });
});

describe('affichage dans la langue de l’appli', () => {
  test('une routine de départ non modifiée suit la langue, dans les deux sens', () => {
    expect(localizeRoutine(matin(fr), 'es')).toEqual(matin(es));
    expect(localizeRoutine(matin(es), 'fr')).toEqual(matin(fr));
    expect(localizeRoutine(matin(fr), 'fr')).toEqual(matin(fr));
  });
  test('un titre ou une étape modifiés gardent le texte de l’utilisateur', () => {
    const r = matin(fr);
    const edited: Routine = {
      ...r,
      title: 'Matin d’école',
      steps: [{ ...r.steps[0], label: 'S’habiller tout seul' }, ...r.steps.slice(1)],
    };
    const shown = localizeRoutine(edited, 'es');
    expect(shown.title).toBe('Matin d’école');
    expect(shown.steps[0].label).toBe('S’habiller tout seul');
    expect(shown.steps[1].label).toBe('Desayunar');
  });
  test('une étape ajoutée ou une autre routine ne sont pas touchées', () => {
    const r = matin(fr);
    const added = { id: 'x1', label: 'Câlin', icon: 'heart', minutes: 0 } as const;
    expect(localizeRoutine({ ...r, steps: [...r.steps, added] }, 'es').steps.at(-1)).toBe(added);
    // même id d'étape et même texte, mais dans une routine créée par l'utilisateur
    const mine: Routine = { ...r, id: 'abc', title: 'Le matin' };
    expect(localizeRoutine(mine, 'es')).toBe(mine);
  });
  test('une donnée abîmée ne fait pas planter', () => {
    expect(localizeRoutine(null as never, 'es')).toBeNull();
    const broken = { ...matin(fr), steps: 'oups' } as never as Routine;
    expect(localizeRoutine(broken, 'es').steps).toBe('oups');
  });
});

describe('routines par enfant', () => {
  const ids = (list: Routine[]) => list.map((r) => r.id);
  const bain: Routine = { id: 'bain', title: 'Bain', icon: 'water', gradient: 'des', steps: [] };

  test('un enfant sans réglage a les routines de départ', () => {
    expect(ids(routinesOfChild({}, fr, 'lea'))).toEqual(['matin', 'soir']);
  });
  test('les routines réglées avant (liste commune) se retrouvent chez chaque enfant', () => {
    expect(ids(routinesOfChild({}, [bain], 'lea'))).toEqual(['bain']);
    expect(ids(routinesOfChild({}, [bain], 'tom'))).toEqual(['bain']);
  });
  test('changer les routines d’un enfant ne touche pas celles des autres', () => {
    const all = withChildRoutines({}, fr, 'lea', (list) => [...list, bain]);
    expect(ids(routinesOfChild(all, fr, 'lea'))).toEqual(['matin', 'soir', 'bain']);
    expect(ids(routinesOfChild(all, fr, 'tom'))).toEqual(['matin', 'soir']);
    // puis l'autre enfant : le premier garde les siennes
    const both = withChildRoutines(all, fr, 'tom', (list) => list.slice(1));
    expect(ids(routinesOfChild(both, fr, 'lea'))).toEqual(['matin', 'soir', 'bain']);
    expect(ids(routinesOfChild(both, fr, 'tom'))).toEqual(['soir']);
  });
  test('tout supprimer est un choix : les routines de départ ne reviennent pas', () => {
    expect(routinesOfChild(withChildRoutines({}, fr, 'lea', () => []), fr, 'lea')).toEqual([]);
  });
  test('une donnée abîmée : on repart de la liste commune, puis des routines de départ', () => {
    expect(ids(routinesOfChild(null, [bain], 'lea'))).toEqual(['bain']);
    expect(ids(routinesOfChild({ lea: 'oups' }, [bain], 'lea'))).toEqual(['bain']);
    expect(ids(routinesOfChild([], 'oups', 'lea'))).toEqual(['matin', 'soir']);
  });
});
