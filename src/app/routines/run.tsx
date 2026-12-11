import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { type NativeStackNavigationOptions, Stack, router, useLocalSearchParams } from 'expo-router';
import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, Vibration, View, useWindowDimensions } from 'react-native';
import { AppHeader } from '@/components/AppHeader';
import { Hourglass, SAND_DEFAULT } from '@/components/Hourglass';
import { TimerRing } from '@/components/TimerRing';
import { Avatar, Button, EmptyState, Gradient, IconBadge, IconButton, Row, Screen, T, formatTime } from '@/components/ui';
import { Member, useAgenda } from '@/data/agenda';
import { useEngagement } from '@/data/engagement';
import { isComplete, useBoards } from '@/data/gommettes';
import { Routine, useRoutinePause, useRoutines } from '@/data/routines';
import { useCountdown } from '@/hooks/useCountdown';
import { useSfx } from '@/hooks/useSfx';
import { useT } from '@/i18n';
import { isBoardLocked } from '@/premium/features';
import { usePremium } from '@/premium/usePremium';
import { useStoredState } from '@/storage/useStoredState';
import { colors, fonts, radius, shadow, space } from '@/theme';

export default function RunRoutine() {
  const t = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { routines, loaded } = useRoutines();
  const agenda = useAgenda();
  const boards = useBoards();
  if (!loaded || !agenda.loaded || !boards.loaded) return null;
  const routine = routines.find((r) => r.id === id);
  // routine supprimée, lien périmé ou routine sans étape : on explique au lieu de planter
  if (!routine || routine.steps.length === 0) {
    return (
      <Screen contentStyle={{ flexGrow: 1, justifyContent: 'center' }}>
        <EmptyState
          icon="alert-circle-outline"
          title={
            routine
              ? t({ fr: 'Cette routine n’a pas d’étape', es: 'Esta rutina no tiene pasos' })
              : t({ fr: 'Routine introuvable', es: 'Rutina no encontrada' })
          }
          hint={
            routine
              ? t({ fr: 'Ajoutez au moins une étape pour la lancer.', es: 'Añade al menos un paso para empezarla.' })
              : t({ fr: 'Elle a peut-être été supprimée.', es: 'Puede que se haya eliminado.' })
          }
        />
        {routine && (
          <Button
            title={t({ fr: 'Modifier la routine', es: 'Editar la rutina' })}
            icon="pencil"
            gradient="routines"
            onPress={() => router.replace({ pathname: '/routines/edit', params: { id: routine.id } })}
          />
        )}
        <Button
          title={t({ fr: 'Retour', es: 'Volver' })}
          icon="arrow-back"
          variant="secondary"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/routines'))}
        />
      </Screen>
    );
  }
  return <Run routine={routine} kids={agenda.members} />;
}

type Phase = 'who' | 'steps' | 'done';

function Run({ routine, kids }: { routine: Routine; kids: Member[] }) {
  useKeepAwake();
  const t = useT();
  const boards = useBoards();
  const { premium } = usePremium();
  const { routineDone } = useEngagement();
  const ding = useSfx('ding');
  const [phase, setPhase] = useState<Phase>('who');
  // un seul enfant : il est choisi d'office, sa gommette sera donnée sans rien demander
  const [kid, setKid] = useState<Member | null>(() => (kids.length === 1 ? kids[0] : null));
  const [index, setIndex] = useState(0);
  const finished = useRef(false);
  const { width, height } = useWindowDimensions();
  // chrono des étapes : cercle ou sablier (choix gardé d'une routine à l'autre), sable de la couleur du Sablier
  const [chrono, setChrono] = useStoredState<'anneau' | 'sablier'>('routines.chrono', 'anneau');
  const hourglass = chrono === 'sablier';
  // les parents peuvent retirer le bouton pause (Réglages › Routines)
  const [pauseButton] = useRoutinePause();
  const [sand] = useStoredState('sablier.sand', SAND_DEFAULT);
  const sandColor = typeof sand === 'string' ? sand : SAND_DEFAULT;

  // la routine a pu raccourcir pendant qu'on la suit : on reste dans les bornes
  const step = routine.steps[Math.min(index, routine.steps.length - 1)];
  const timer = useCountdown(step.minutes * 60, () => {
    ding();
    Vibration.vibrate([0, 300, 150, 300]);
  });

  const begin = (k: Member | null) => {
    setKid(k);
    setPhase('steps');
    setIndex(0);
    const first = routine.steps[0];
    if (first.minutes > 0) timer.start(first.minutes * 60);
    else timer.reset(0);
  };
  const goTo = (i: number) => {
    setIndex(i);
    const s = routine.steps[i];
    if (s.minutes > 0) timer.start(s.minutes * 60);
    else timer.reset(0);
  };

  const next = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    if (index < routine.steps.length - 1) {
      goTo(index + 1);
      return;
    }
    // l'écran reste affiché pendant la transition : un double appui ne colle pas deux gommettes
    if (finished.current) return;
    finished.current = true;
    // compte pour la carte « Premier pas » et le moment de la demande d'avis
    routineDone();
    timer.reset(0);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (kid && canStick(kid)) {
      // dernière étape faite = routine finie : la gommette est collée tout de suite, et on file la voir
      // arriver sur le tableau (confettis, danse si le tableau est rempli), sans écran de fin à valider
      boards.addSticker(kid.id);
      router.replace({ pathname: '/gommettes', params: { gagnant: kid.id, routine: routine.title } });
      return;
    }
    ding();
    setPhase('done');
  };

  // la routine est pour tout le monde ; la gommette va seulement sur un tableau débloqué et pas encore rempli
  const lockedBoard = (k: Member) => isBoardLocked(kids.findIndex((x) => x.id === k.id), premium);
  const canStick = (k: Member) => !lockedBoard(k) && !isComplete(boards.board(k.id));
  const noSticker = (k: Member) =>
    lockedBoard(k)
      ? t({
          fr: `Le tableau de gommettes de ${k.name} fait partie de Tribukit Famille.`,
          es: `La tabla de pegatinas de ${k.name} es parte de Tribukit Familia.`,
        })
      : t({
          fr: `Le tableau de gommettes de ${k.name} est déjà complet.`,
          es: `La tabla de pegatinas de ${k.name} ya está completa.`,
        });

  const togglePause = () => {
    Haptics.selectionAsync().catch(() => {});
    if (timer.status === 'running') timer.pause();
    else if (timer.status === 'paused') timer.start();
  };

  // options mémorisées : le chrono (10 rendus/s) ne relance pas setOptions à chaque tic
  const { title, gradient } = routine;
  const headerOptions = useMemo<NativeStackNavigationOptions>(
    () => ({ header: ({ back }) => <AppHeader title={title} gradient={gradient} back={!!back} /> }),
    [title, gradient],
  );
  const header = <Stack.Screen options={headerOptions} />;

  // ---------- départ : qui fait sa routine ? ----------
  if (phase === 'who') {
    return (
      <Screen
        contentStyle={{ gap: space.md }}
        footer={
          <Button
            title={t({ fr: 'Commencer', es: 'Empezar' })}
            icon="play"
            size="lg"
            gradient={routine.gradient}
            // il faut savoir à qui donner la gommette à la fin
            disabled={kids.length > 0 && !kid}
            onPress={() => begin(kid)}
          />
        }
      >
        {header}
        {kids.length > 0 && (
          <>
            <View style={{ gap: 4 }}>
              <T variant="title" center>
                {t({ fr: 'C’est la routine de qui ?', es: '¿De quién es la rutina?' })}
              </T>
              <T variant="caption" center>
                {!kid
                  ? t({
                      fr: 'Touchez un prénom pour commencer : il gagnera une gommette à la fin.',
                      es: 'Toca un nombre para empezar: ganará una pegatina al final.',
                    })
                  : canStick(kid)
                    ? t({ fr: `${kid.name} gagnera une gommette à la fin.`, es: `${kid.name} ganará una pegatina al final.` })
                    : `${noSticker(kid)} ${t({ fr: 'Pas de gommette cette fois.', es: 'Esta vez no hay pegatina.' })}`}
              </T>
            </View>
            <View style={styles.kids}>
              {kids.map((k) => {
                const on = kid?.id === k.id;
                return (
                  <Pressable
                    key={k.id}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setKid(k);
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    style={({ pressed }) => [
                      styles.kid,
                      shadow.card,
                      on && { borderColor: k.color },
                      { transform: [{ scale: pressed ? 0.96 : 1 }] },
                    ]}
                  >
                    <Avatar name={k.name} color={k.color} size={64} />
                    <T variant="h2" numberOfLines={1}>
                      {k.name}
                    </T>
                    {on && (
                      <View style={[styles.kidCheck, { backgroundColor: k.color }]}>
                        <Ionicons name="checkmark" size={16} color={colors.white} />
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>
          </>
        )}
        <View style={{ gap: 10 }}>
          {routine.steps.map((s) => (
            <Row key={s.id} gap={12}>
              <IconBadge icon={s.icon} gradient={routine.gradient} size={40} />
              <T variant="h3" style={{ flex: 1 }} numberOfLines={1}>
                {s.label}
              </T>
              {s.minutes > 0 && <T variant="caption">{s.minutes} min</T>}
            </Row>
          ))}
        </View>
      </Screen>
    );
  }

  // ---------- bravo (sans gommette : pas d'enfant, ou tableau complet / réservé à Tribukit Famille) ----------
  if (phase === 'done') {
    return (
      <Screen
        footer={
          <View style={{ gap: space.sm }}>
            {kid && (
              <Button
                title={t({ fr: 'Voir les gommettes', es: 'Ver las pegatinas' })}
                icon="star"
                size="lg"
                gradient="gommettes"
                onPress={() => router.replace('/gommettes')}
              />
            )}
            <Button
              title={t({ fr: 'Terminer', es: 'Terminar' })}
              variant={kid ? 'secondary' : 'primary'}
              gradient={routine.gradient}
              size="lg"
              onPress={() => router.back()}
            />
          </View>
        }
      >
        {header}
        <View style={{ alignItems: 'center', gap: space.md, paddingTop: space.lg }}>
          <Pop>
            <IconBadge icon="trophy" gradient={routine.gradient} size={140} />
          </Pop>
          <T variant="display" center>
            {kid ? t({ fr: `Bravo ${kid.name} !`, es: `¡Bravo, ${kid.name}!` }) : t({ fr: 'Bravo !', es: '¡Bravo!' })}
          </T>
          {kid && (
            <T variant="caption" center>
              {noSticker(kid)}
            </T>
          )}
        </View>
      </Screen>
    );
  }

  // ---------- étapes ----------
  const timed = step.minutes > 0;
  const timeUp = timer.status === 'done';
  const paused = timer.status === 'paused';
  // anneau à la taille de l'écran : tout tient sur un 360 × 640 dp, 250 dp au plus sur les grands
  const compact = height < 700;
  const ring = Math.round(Math.min(250, width - 96, Math.max(140, height * 0.42 - 110)));
  const iconSize = timed ? Math.round(ring * 0.6) : Math.min(150, ring);
  return (
    <Screen
      scroll={false}
      footer={
        <Row>
          <IconButton
            icon="arrow-back"
            size={58}
            disabled={index === 0}
            onPress={() => goTo(index - 1)}
            accessibilityLabel={t({ fr: 'Étape précédente', es: 'Paso anterior' })}
          />
          {timed && (pauseButton || paused) && (
            <IconButton
              icon={paused ? 'play' : 'pause'}
              size={58}
              disabled={timeUp}
              onPress={togglePause}
              accessibilityLabel={
                paused
                  ? t({ fr: 'Reprendre le chrono', es: 'Reanudar el crono' })
                  : t({ fr: 'Mettre le chrono en pause', es: 'Pausar el crono' })
              }
            />
          )}
          <Button
            title={
              index === routine.steps.length - 1
                ? t({ fr: 'Terminé !', es: '¡Terminado!' })
                : t({ fr: 'C’est fait !', es: '¡Hecho!' })
            }
            icon="checkmark"
            size="lg"
            gradient={routine.gradient}
            onPress={next}
            style={{ flex: 1 }}
          />
        </Row>
      }
    >
      {header}
      {/* progression */}
      <View style={styles.progress}>
        {routine.steps.map((s, i) =>
          i <= index ? (
            <Gradient key={s.id} name={routine.gradient} horizontal style={[styles.seg, i === index && { opacity: 0.55 }]} />
          ) : (
            <View key={s.id} style={[styles.seg, { backgroundColor: colors.border }]} />
          ),
        )}
      </View>
      <Row between>
        <T variant="overline">
          {t({ fr: `Étape ${index + 1} sur ${routine.steps.length}`, es: `Paso ${index + 1} de ${routine.steps.length}` })}
        </T>
        <Row gap={10} style={{ flexShrink: 1 }}>
          {kid && (
            <Row gap={6} style={{ flexShrink: 1 }}>
              <Avatar name={kid.name} color={kid.color} size={24} />
              <T variant="label" numberOfLines={1} style={{ flexShrink: 1 }}>
                {kid.name}
              </T>
            </Row>
          )}
          {/* toujours affiché (même sans chrono) : l'étape suivante ne décale pas l'écran */}
          <ChronoSwitch value={chrono} onChange={setChrono} />
        </Row>
      </Row>

      <View style={[styles.stage, compact && { gap: space.sm }]}>
        {timed ? (
          <View style={paused && { opacity: 0.45 }}>
            {hourglass ? (
              <Row gap={space.md}>
                <StepIcon key={step.id} step={step} gradient={routine.gradient} size={Math.round(ring * 0.46)} />
                <Hourglass progress={timer.progress} size={ring} sand={sandColor} running={timer.status === 'running'} />
              </Row>
            ) : (
              <TimerRing progress={timer.progress} size={ring} stroke={compact ? 12 : 14} gradient={routine.gradient} danger={timeUp}>
                <StepIcon key={step.id} step={step} gradient={routine.gradient} size={iconSize} />
              </TimerRing>
            )}
          </View>
        ) : (
          <StepIcon key={step.id} step={step} gradient={routine.gradient} size={iconSize} />
        )}
        <Text style={[styles.label, compact && styles.labelCompact]} numberOfLines={2} adjustsFontSizeToFit>
          {step.label}
        </Text>
        {timed && (
          <Text style={[styles.time, timeUp && { color: colors.danger }]}>
            {timeUp
              ? t({ fr: 'Temps écoulé !', es: '¡Se acabó el tiempo!' })
              : paused
                ? `${t({ fr: 'En pause', es: 'En pausa' })} · ${formatTime(timer.remainingSec)}`
                : formatTime(timer.remainingSec)}
          </Text>
        )}
      </View>
    </Screen>
  );
}

function StepIcon({ step, gradient, size }: { step: Routine['steps'][number]; gradient: Routine['gradient']; size: number }) {
  return (
    <Pop>
      <IconBadge icon={step.icon} gradient={gradient} size={size} />
    </Pop>
  );
}

/** Choix du chrono, cercle ou sablier : deux grosses pastilles, celle qui est affichée est mise en avant. */
function ChronoSwitch({ value, onChange }: { value: 'anneau' | 'sablier'; onChange: (v: 'anneau' | 'sablier') => void }) {
  const t = useT();
  const options = [
    { key: 'anneau', icon: 'timer-outline', label: t({ fr: 'Chrono en cercle', es: 'Crono en círculo' }) },
    { key: 'sablier', icon: 'hourglass-outline', label: t({ fr: 'Chrono en sablier', es: 'Crono en reloj de arena' }) },
  ] as const;
  return (
    <View style={styles.switch}>
      {options.map((o) => {
        const on = o.key === value;
        return (
          <Pressable
            key={o.key}
            accessibilityRole="button"
            accessibilityLabel={o.label}
            accessibilityState={{ selected: on }}
            hitSlop={4}
            onPress={() => {
              if (on) return;
              Haptics.selectionAsync().catch(() => {});
              onChange(o.key);
            }}
            style={({ pressed }) => [
              styles.switchOption,
              on && [styles.switchOn, shadow.card],
              { transform: [{ scale: pressed ? 0.94 : 1 }] },
            ]}
          >
            <Ionicons name={o.icon} size={26} color={on ? colors.primaryText : colors.muted} />
          </Pressable>
        );
      })}
    </View>
  );
}

/** Apparition rebondie au montage. */
function Pop({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    const anim = Animated.sequence([
      Animated.delay(delay),
      Animated.timing(v, { toValue: 1, duration: 420, easing: Easing.out(Easing.back(1.8)), useNativeDriver: true }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [v, delay]);
  return (
    <Animated.View style={{ opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }] }}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  kids: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  kid: {
    width: '46%',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 22,
    paddingHorizontal: 10,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  kidCheck: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switch: { flexDirection: 'row', padding: 4, gap: 4, borderRadius: radius.pill, backgroundColor: colors.surfaceAlt },
  switchOption: { width: 52, height: 44, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  switchOn: { backgroundColor: colors.surface },
  progress: { flexDirection: 'row', gap: 6 },
  seg: { flex: 1, height: 8, borderRadius: 4 },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md },
  label: { fontFamily: fonts.black, fontSize: 32, lineHeight: 38, color: colors.text, textAlign: 'center', paddingHorizontal: 8 },
  labelCompact: { fontSize: 26, lineHeight: 31 },
  time: { fontFamily: fonts.extrabold, fontSize: 22, color: colors.textSoft, fontVariant: ['tabular-nums'] },
});
