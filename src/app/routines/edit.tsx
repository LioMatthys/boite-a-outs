import { Ionicons } from '@expo/vector-icons';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { confirmDialog, showMessage } from '@/components/Dialog';
import { Picto } from '@/components/Picto';
import { Avatar, Button, Card, Gradient, IconBadge, IconButton, Input, Row, Screen, Section, Stepper, T } from '@/components/ui';
import { Member, uid, useAgenda } from '@/data/agenda';
import { ROUTINE_GRADIENTS, ROUTINE_ICONS, Routine, RoutineStep, STEP_ICONS, useRoutines } from '@/data/routines';
import { useConfirmLeave } from '@/hooks/useConfirmLeave';
import { L, useT } from '@/i18n';
import { GradientName, colors, fonts, radius } from '@/theme';

/** Noms lus par les lecteurs d'écran (pictos et couleurs de routine). */
const ICON_NAMES: Record<string, L> = {
  sunny: { fr: 'Soleil', es: 'Sol' },
  moon: { fr: 'Lune', es: 'Luna' },
  school: { fr: 'École', es: 'Colegio' },
  water: { fr: 'Bain', es: 'Baño' },
  book: { fr: 'Livre', es: 'Libro' },
  star: { fr: 'Étoile', es: 'Estrella' },
  football: { fr: 'Ballon', es: 'Balón' },
  home: { fr: 'Maison', es: 'Casa' },
};
const GRADIENT_NAMES: Partial<Record<GradientName, L>> = {
  sablier: { fr: 'jaune orangé', es: 'amarillo anaranjado' },
  routines: { fr: 'orange', es: 'naranja' },
  gommettes: { fr: 'rose', es: 'rosa' },
  veilleuse: { fr: 'violet nuit', es: 'violeta oscuro' },
  histoires: { fr: 'bleu lavande', es: 'azul lavanda' },
  des: { fr: 'violet', es: 'violeta' },
};

export default function EditRoutine() {
  const { enfant, id } = useLocalSearchParams<{ enfant?: string; id?: string }>();
  const { members, loaded: familyLoaded } = useAgenda();
  const { routinesOf, loaded } = useRoutines();
  if (!loaded || !familyLoaded) return null;
  const kid = members.find((m) => m.id === enfant) ?? members[0];
  if (!kid) return null;
  const existing = id ? routinesOf(kid.id).find((r) => r.id === id) : undefined;
  // clé = paramètres de route (et non la routine) : une suppression ne remonte pas un formulaire vide
  return <RoutineForm key={`${kid.id}/${id ?? 'new'}`} kid={kid} existing={existing} />;
}

function RoutineForm({ kid, existing: found }: { kid: Member; existing?: Routine }) {
  const t = useT();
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
  useConfirmLeave(
    !leaving && draft !== initialDraft,
    t({ fr: 'Quitter sans enregistrer ?', es: '¿Salir sin guardar?' }),
    t({ fr: 'Vos modifications seront perdues.', es: 'Se perderán tus cambios.' }),
  );
  // on ne quitte qu'une fois la protection levée (après le rendu), sinon la confirmation s'afficherait
  useEffect(() => {
    if (leaving) router.back();
  }, [leaving]);

  const colorName = (g: GradientName) => {
    const name = GRADIENT_NAMES[g];
    return name ? t(name) : g;
  };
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
      void showMessage({
        title: t({ fr: 'Il manque un nom', es: 'Falta un nombre' }),
        message: t({
          fr: 'Par exemple « Le matin » ou « Après l’école ».',
          es: 'Por ejemplo, «La mañana» o «Después del cole».',
        }),
        icon: 'create-outline',
      });
      return;
    }
    if (clean.length === 0) {
      void showMessage({ title: t({ fr: 'Ajoutez au moins une étape', es: 'Añade al menos un paso' }), icon: 'list' });
      return;
    }
    saveRoutine(kid.id, { id: existing?.id ?? uid(), title: title.trim(), icon, gradient, steps: clean });
    setLeaving(true);
  };

  const remove = () => {
    if (!existing) return;
    void confirmDialog({
      title: t({ fr: `Supprimer « ${existing.title} » ?`, es: `¿Eliminar «${existing.title}»?` }),
      message: t({ fr: `Seulement pour ${kid.name}.`, es: `Solo para ${kid.name}.` }),
      confirmLabel: t({ fr: 'Supprimer', es: 'Eliminar' }),
      icon: 'trash-outline',
      destructive: true,
    }).then((ok) => {
      if (!ok) return;
      deleteRoutine(kid.id, existing.id);
      setLeaving(true);
    });
  };

  return (
    <Screen
      footer={
        <Row>
          {existing && (
            <IconButton
              icon="trash-outline"
              color={colors.danger}
              size={54}
              onPress={remove}
              accessibilityLabel={t({ fr: 'Supprimer', es: 'Eliminar' })}
            />
          )}
          <Button
            title={t({ fr: 'Enregistrer', es: 'Guardar' })}
            icon="checkmark"
            size="lg"
            gradient="routines"
            onPress={save}
            style={{ flex: 1 }}
          />
        </Row>
      }
    >
      <Stack.Screen
        options={{
          title: existing
            ? t({ fr: 'Modifier la routine', es: 'Editar la rutina' })
            : t({ fr: 'Nouvelle routine', es: 'Nueva rutina' }),
        }}
      />

      <Row gap={12}>
        <Avatar name={kid.name} color={kid.color} size={44} />
        <T variant="h2" numberOfLines={1} style={{ flex: 1 }}>
          {kid.name}
        </T>
      </Row>

      <Section title={t({ fr: 'Nom', es: 'Nombre' })}>
        <Input
          placeholder={t({ fr: 'Le matin, après l’école…', es: 'La mañana, después del cole…' })}
          value={title}
          onChangeText={setTitle}
          autoFocus={!existing}
          accessibilityLabel={t({ fr: 'Nom de la routine', es: 'Nombre de la rutina' })}
          style={{ fontSize: 20, fontFamily: fonts.bold, paddingVertical: 14 }}
        />
        <Card>
          <Row wrap gap={8}>
            {ROUTINE_ICONS.map((ic) => (
              <Pressable
                key={ic}
                onPress={() => setIcon(ic)}
                accessibilityRole="button"
                accessibilityLabel={ICON_NAMES[ic] ? t(ICON_NAMES[ic]) : ic}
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
                accessibilityLabel={t({ fr: `Couleur ${colorName(g)}`, es: `Color ${colorName(g)}` })}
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

      <Section title={t({ fr: 'Étapes', es: 'Pasos' })}>
        {steps.map((s, i) => (
          <Card key={s.id}>
            <Row>
              <Pressable
                onPress={() => setPicking((p) => (p === s.id ? null : s.id))}
                accessibilityRole="button"
                accessibilityLabel={t({
                  fr: `Changer le picto de l’étape ${i + 1}`,
                  es: `Cambiar el pictograma del paso ${i + 1}`,
                })}
              >
                <IconBadge icon={s.icon} gradient={gradient} size={46} />
              </Pressable>
              <Input
                style={{ flex: 1 }}
                placeholder={t({ fr: `Étape ${i + 1}`, es: `Paso ${i + 1}` })}
                accessibilityLabel={t({ fr: `Étape ${i + 1}`, es: `Paso ${i + 1}` })}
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
                label={t({ fr: 'la durée', es: 'la duración' })}
                format={(v) => (v === 0 ? t({ fr: 'Sans chrono', es: 'Sin crono' }) : `${v} min`)}
                valueStyle={{ minWidth: 84, fontSize: 15 }}
              />
              <Row gap={4}>
                <IconButton
                  icon="arrow-up"
                  size={34}
                  disabled={i === 0}
                  onPress={() => move(i, -1)}
                  accessibilityLabel={t({ fr: 'Monter', es: 'Subir' })}
                />
                <IconButton
                  icon="arrow-down"
                  size={34}
                  disabled={i === steps.length - 1}
                  onPress={() => move(i, 1)}
                  accessibilityLabel={t({ fr: 'Descendre', es: 'Bajar' })}
                />
                <IconButton
                  icon="close"
                  size={34}
                  color={colors.danger}
                  disabled={steps.length <= 1}
                  onPress={() => setSteps((list) => list.filter((x) => x.id !== s.id))}
                  accessibilityLabel={t({ fr: 'Retirer l’étape', es: 'Quitar el paso' })}
                />
              </Row>
            </Row>
          </Card>
        ))}
        <Button title={t({ fr: 'Ajouter une étape', es: 'Añadir un paso' })} icon="add" variant="soft" onPress={addStep} />
      </Section>
      <T variant="caption" center>
        {t({ fr: 'Touchez un picto pour le changer.', es: 'Toca un pictograma para cambiarlo.' })}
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
