import { Ionicons } from '@expo/vector-icons';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { Picto } from '@/components/Picto';
import { Button, Card, Gradient, IconBadge, IconButton, Input, Row, Screen, Section, Stepper, T } from '@/components/ui';
import { uid } from '@/data/agenda';
import { ROUTINE_GRADIENTS, ROUTINE_ICONS, Routine, RoutineStep, STEP_ICONS, useRoutines } from '@/data/routines';
import { useConfirmLeave } from '@/hooks/useConfirmLeave';
import { GradientName, colors, fonts, radius } from '@/theme';

/** Noms lus par les lecteurs d'écran (pictos et couleurs de routine). */
const ICON_NAMES: Record<string, string> = {
  sunny: 'Soleil',
  moon: 'Lune',
  school: 'École',
  water: 'Bain',
  book: 'Livre',
  star: 'Étoile',
  football: 'Ballon',
  home: 'Maison',
};
const GRADIENT_NAMES: Partial<Record<GradientName, string>> = {
  sablier: 'jaune orangé',
  routines: 'orange',
  gommettes: 'rose',
  veilleuse: 'violet nuit',
  histoires: 'bleu lavande',
  des: 'violet',
};

export default function EditRoutine() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { routines, loaded } = useRoutines();
  if (!loaded) return null;
  const existing = id ? routines.find((r) => r.id === id) : undefined;
  // clé = paramètre de route (et non la routine) : une suppression ne remonte pas un formulaire vide
  return <RoutineForm key={id ?? 'new'} existing={existing} />;
}

function RoutineForm({ existing: found }: { existing?: Routine }) {
  const { saveRoutine, deleteRoutine } = useRoutines();
  // figée à l'ouverture : l'écran ne change pas pendant sa fermeture après une suppression
  const [existing] = useState(found);
  const [title, setTitle] = useState(existing?.title ?? '');
  const [icon, setIcon] = useState(existing?.icon ?? ROUTINE_ICONS[0]);
  const [gradient, setGradient] = useState(existing?.gradient ?? ROUTINE_GRADIENTS[1]);
  const [steps, setSteps] = useState<RoutineStep[]>(
    () => existing?.steps ?? [{ id: uid(), label: '', icon: STEP_ICONS[0], minutes: 0 }],
  );
  const [picking, setPicking] = useState<string | null>(null); // étape dont on choisit le picto

  // modifications non enregistrées → confirmation avant de quitter
  const draft = JSON.stringify([title, icon, gradient, steps]);
  const [initialDraft] = useState(draft);
  const [leaving, setLeaving] = useState(false);
  useConfirmLeave(!leaving && draft !== initialDraft, 'Quitter sans enregistrer ?', 'Vos modifications seront perdues.');
  // on ne quitte qu'une fois la protection levée (après le rendu), sinon la confirmation s'afficherait
  useEffect(() => {
    if (leaving) router.back();
  }, [leaving]);

  const patch = (sid: string, p: Partial<RoutineStep>) => setSteps((list) => list.map((s) => (s.id === sid ? { ...s, ...p } : s)));
  const move = (i: number, d: -1 | 1) =>
    setSteps((list) => {
      const next = [...list];
      [next[i], next[i + d]] = [next[i + d], next[i]];
      return next;
    });
  const addStep = () => {
    const s = { id: uid(), label: '', icon: STEP_ICONS[(steps.length * 7) % STEP_ICONS.length], minutes: 0 };
    setSteps((list) => [...list, s]);
    setPicking(null);
  };

  const save = () => {
    const clean = steps.map((s) => ({ ...s, label: s.label.trim() })).filter((s) => s.label);
    if (!title.trim()) {
      Alert.alert('Il manque un nom', 'Par exemple « Le matin » ou « Après l’école ».');
      return;
    }
    if (clean.length === 0) {
      Alert.alert('Ajoutez au moins une étape');
      return;
    }
    saveRoutine({ id: existing?.id ?? uid(), title: title.trim(), icon, gradient, steps: clean });
    setLeaving(true);
  };

  const remove = () => {
    if (!existing) return;
    Alert.alert(`Supprimer « ${existing.title} » ?`, undefined, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          deleteRoutine(existing.id);
          setLeaving(true);
        },
      },
    ]);
  };

  return (
    <Screen
      footer={
        <Row>
          {existing && (
            <IconButton icon="trash-outline" color={colors.danger} size={54} onPress={remove} accessibilityLabel="Supprimer" />
          )}
          <Button title="Enregistrer" icon="checkmark" size="lg" gradient="routines" onPress={save} style={{ flex: 1 }} />
        </Row>
      }
    >
      <Stack.Screen options={{ title: existing ? 'Modifier la routine' : 'Nouvelle routine' }} />

      <Section title="Nom">
        <Input
          placeholder="Le matin, après l’école…"
          value={title}
          onChangeText={setTitle}
          autoFocus={!existing}
          accessibilityLabel="Nom de la routine"
          style={{ fontSize: 20, fontFamily: fonts.bold, paddingVertical: 14 }}
        />
        <Card>
          <Row wrap gap={8}>
            {ROUTINE_ICONS.map((ic) => (
              <Pressable
                key={ic}
                onPress={() => setIcon(ic)}
                accessibilityRole="button"
                accessibilityLabel={ICON_NAMES[ic] ?? ic}
                accessibilityState={{ selected: icon === ic }}
              >
                {icon === ic ? (
                  <IconBadge icon={ic} gradient={gradient} size={42} />
                ) : (
                  <View style={styles.iconOff}>
                    <Ionicons name={ic} size={20} color={colors.textSoft} />
                  </View>
                )}
              </Pressable>
            ))}
          </Row>
          <Row gap={12}>
            {ROUTINE_GRADIENTS.map((g) => (
              <Pressable
                key={g}
                onPress={() => setGradient(g)}
                hitSlop={4}
                accessibilityRole="button"
                accessibilityLabel={`Couleur ${GRADIENT_NAMES[g] ?? g}`}
                accessibilityState={{ selected: gradient === g }}
              >
                <Gradient name={g} style={[styles.swatch, gradient === g && styles.swatchOn]}>
                  {gradient === g && <Ionicons name="checkmark" size={18} color={colors.white} />}
                </Gradient>
              </Pressable>
            ))}
          </Row>
        </Card>
      </Section>

      <Section title="Étapes">
        {steps.map((s, i) => (
          <Card key={s.id}>
            <Row>
              <Pressable
                onPress={() => setPicking((p) => (p === s.id ? null : s.id))}
                accessibilityRole="button"
                accessibilityLabel={`Changer le picto de l’étape ${i + 1}`}
              >
                <IconBadge icon={s.icon} gradient={gradient} size={46} />
              </Pressable>
              <Input
                style={{ flex: 1 }}
                placeholder={`Étape ${i + 1}`}
                accessibilityLabel={`Étape ${i + 1}`}
                value={s.label}
                onChangeText={(label) => patch(s.id, { label })}
              />
            </Row>
            {picking === s.id && (
              <View style={styles.iconGrid}>
                {STEP_ICONS.map((ic) => (
                  <Pressable
                    key={ic}
                    onPress={() => {
                      patch(s.id, { icon: ic });
                      setPicking(null);
                    }}
                    style={[styles.iconCell, s.icon === ic && { backgroundColor: colors.surfacePressed }]}
                  >
                    <Picto name={ic} size={22} color={s.icon === ic ? colors.primaryText : colors.textSoft} />
                  </Pressable>
                ))}
              </View>
            )}
            {/* boutons compacts (296 dp utiles sur un écran de 360 dp) ; passe à la ligne si la police est grande */}
            <Row between wrap style={{ rowGap: 8 }}>
              <Stepper
                value={s.minutes}
                onChange={(minutes) => patch(s.id, { minutes })}
                min={0}
                max={60}
                size={34}
                label="la durée"
                format={(v) => (v === 0 ? 'Sans chrono' : `${v} min`)}
                valueStyle={{ minWidth: 84, fontSize: 15 }}
              />
              <Row gap={4}>
                <IconButton icon="arrow-up" size={34} disabled={i === 0} onPress={() => move(i, -1)} accessibilityLabel="Monter" />
                <IconButton
                  icon="arrow-down"
                  size={34}
                  disabled={i === steps.length - 1}
                  onPress={() => move(i, 1)}
                  accessibilityLabel="Descendre"
                />
                <IconButton
                  icon="close"
                  size={34}
                  color={colors.danger}
                  disabled={steps.length <= 1}
                  onPress={() => setSteps((list) => list.filter((x) => x.id !== s.id))}
                  accessibilityLabel="Retirer l’étape"
                />
              </Row>
            </Row>
          </Card>
        ))}
        <Button title="Ajouter une étape" icon="add" variant="soft" onPress={addStep} />
      </Section>
      <T variant="caption" center>
        Touchez un picto pour le changer.
      </T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  iconOff: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatch: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  swatchOn: { borderWidth: 3, borderColor: colors.white, boxShadow: '0px 4px 10px rgba(46,31,43,0.2)' },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  iconCell: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
