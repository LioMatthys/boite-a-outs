import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChildPicker } from '@/components/ChildPicker';
import { AddChildRow } from '@/components/FamilyEditor';
import { Picto } from '@/components/Picto';
import { Button, Card, EmptyState, Gradient, Screen, T } from '@/components/ui';
import { useAgenda } from '@/data/agenda';
import { totalMinutes, useRoutines } from '@/data/routines';
import { useT } from '@/i18n';
import { LockBadge, LockedCard, openPremium } from '@/premium/PremiumGate';
import { isChildLocked, isRoutineLocked } from '@/premium/features';
import { usePremium } from '@/premium/usePremium';
import { colors, fonts, radius, shadow, space } from '@/theme';

/** Pictos d'étapes affichés sur une carte ; au-delà, « +N ». */
const MAX_STEP_ICONS = 5;

export default function Routines() {
  const t = useT();
  const { members, setMembers, loaded: familyLoaded } = useAgenda();
  const { routinesOf, loaded } = useRoutines();
  const { premium, loaded: premiumLoaded } = usePremium();
  const [picked, setPicked] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  // tout est lu avant d'afficher : pas de cadenas qui clignote
  if (!loaded || !familyLoaded || !premiumLoaded) return null;
  // enfant choisi, ou le premier (au départ, ou si l'enfant choisi vient d'être retiré)
  const kid = members.find((m) => m.id === picked) ?? members[0];
  // il y a toujours au moins un enfant (garde du layout racine)
  if (!kid) return null;
  const rank = members.indexOf(kid);
  const kidLocked = isChildLocked(rank, premium);
  const routines = kidLocked ? [] : routinesOf(kid.id);
  const newTitle = t({ fr: 'Nouvelle routine', es: 'Nueva rutina' });

  return (
    <Screen contentStyle={{ gap: space.md }}>
      <ChildPicker
        members={members}
        value={kid.id}
        onChange={setPicked}
        isLocked={(i) => isChildLocked(i, premium)}
        adding={adding}
        onAdd={() => setAdding((a) => !a)}
      />
      {adding && (
        <Card>
          <T variant="h3">{t({ fr: 'Nouvel enfant', es: 'Nuevo niño' })}</T>
          <T variant="caption">
            {isChildLocked(members.length, premium)
              ? t({
                  fr: 'Son prénom s’ajoute à l’agenda et à la roue. Ses routines et ses gommettes font partie de Tribukit Famille.',
                  es: 'Su nombre se añade a la agenda y a la ruleta. Sus rutinas y sus pegatinas forman parte de Tribukit Familia.',
                })
              : t({
                  fr: 'Ses routines seront prêtes ici. Son prénom s’ajoute aussi à l’agenda, aux gommettes et à la roue.',
                  es: 'Sus rutinas estarán listas aquí. Su nombre se añade también a la agenda, las pegatinas y la ruleta.',
                })}
          </T>
          <AddChildRow
            members={members}
            onChange={setMembers}
            autoFocus
            onAdded={(m) => {
              setPicked(m.id);
              setAdding(false);
            }}
          />
        </Card>
      )}

      {kidLocked && <LockedCard feature="routines" title={kid.name} />}
      {!kidLocked && routines.length === 0 && (
        <EmptyState
          icon="checkmark-done"
          title={t({ fr: `Pas de routine pour ${kid.name}`, es: `${kid.name} no tiene rutinas` })}
          hint={t({ fr: 'Créez la première ci-dessous.', es: 'Crea la primera aquí abajo.' })}
        />
      )}
      {routines.map((r, i) => {
        const min = totalMinutes(r);
        const more = r.steps.length - MAX_STEP_ICONS;
        // au-delà de la version gratuite : grisée, et la toucher mène à Tribukit Famille
        if (isRoutineLocked(rank, i, premium))
          return (
            <Pressable
              key={r.id}
              accessibilityRole="button"
              accessibilityLabel={t({ fr: `${r.title}, réservé à Tribukit Famille`, es: `${r.title}, solo con Tribukit Familia` })}
              onPress={openPremium}
              style={({ pressed }) => [styles.card, styles.cardLocked, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}
            >
              <View style={styles.head}>
                <View style={[styles.icon, styles.iconLocked]}>
                  <Ionicons name={r.icon} size={26} color={colors.muted} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.title, { color: colors.muted }]} numberOfLines={1}>
                    {r.title}
                  </Text>
                  <T variant="caption">{t({ fr: 'Avec Tribukit Famille', es: 'Con Tribukit Familia' })}</T>
                </View>
                <LockBadge size={38} />
              </View>
            </Pressable>
          );
        return (
          <Pressable
            key={r.id}
            accessibilityRole="button"
            accessibilityLabel={t({ fr: `Lancer ${r.title} pour ${kid.name}`, es: `Empezar ${r.title} para ${kid.name}` })}
            onPress={() => router.push({ pathname: '/routines/run', params: { enfant: kid.id, id: r.id } })}
            style={({ pressed }) => [styles.press, shadow.raised, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}
          >
            <Gradient name={r.gradient} style={styles.card}>
              <View style={[styles.bubble, { width: 160, height: 160, top: -50, right: -40 }]} />
              <View style={styles.head}>
                <View style={styles.icon}>
                  <Ionicons name={r.icon} size={26} color={colors.white} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title} numberOfLines={1}>
                    {r.title}
                  </Text>
                  <Text style={styles.meta}>
                    {r.steps.length}{' '}
                    {r.steps.length > 1 ? t({ fr: 'étapes', es: 'pasos' }) : t({ fr: 'étape', es: 'paso' })}
                    {min > 0 ? ` · ${min} min` : ''}
                  </Text>
                </View>
                <Pressable
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel={t({ fr: `Modifier ${r.title} de ${kid.name}`, es: `Editar ${r.title} de ${kid.name}` })}
                  onPress={() => router.push({ pathname: '/routines/edit', params: { enfant: kid.id, id: r.id } })}
                  style={styles.edit}
                >
                  <Ionicons name="pencil" size={18} color={colors.white} />
                </Pressable>
              </View>
              <View style={styles.steps}>
                {r.steps.slice(0, MAX_STEP_ICONS).map((s) => (
                  <View key={s.id} style={styles.step}>
                    <Picto name={s.icon} size={18} color={colors.white} />
                  </View>
                ))}
                {more > 0 && (
                  <View style={styles.step}>
                    <Text style={styles.more}>+{more}</Text>
                  </View>
                )}
                <View style={{ flex: 1 }} />
                <View style={styles.play}>
                  <Ionicons name="play" size={20} color={colors.text} style={{ marginLeft: 2 }} />
                </View>
              </View>
            </Gradient>
          </Pressable>
        );
      })}

      {kidLocked ? null : isRoutineLocked(rank, routines.length, premium) ? (
        <View>
          <Button title={newTitle} icon="add" variant="soft" onPress={openPremium} />
          <LockBadge style={styles.lock} />
        </View>
      ) : (
        <Button
          title={newTitle}
          icon="add"
          variant="soft"
          onPress={() => router.push({ pathname: '/routines/edit', params: { enfant: kid.id } })}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  press: { borderRadius: radius.xl },
  card: { borderRadius: radius.xl, padding: space.md, gap: space.md, overflow: 'hidden' },
  cardLocked: { backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border },
  iconLocked: { backgroundColor: colors.surface },
  bubble: { position: 'absolute', borderRadius: 999, backgroundColor: colors.white, opacity: 0.12 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontFamily: fonts.black, fontSize: 22, color: colors.white },
  meta: { fontFamily: fonts.bold, fontSize: 14, color: 'rgba(255,255,255,0.9)' },
  edit: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  steps: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  step: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  more: { fontFamily: fonts.extrabold, fontSize: 13, color: colors.white },
  play: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lock: { position: 'absolute', top: -6, right: 10 },
});
