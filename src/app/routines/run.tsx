import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { type NativeStackNavigationOptions, Stack, router, useLocalSearchParams } from 'expo-router';
import { ReactNode, useEffect, useMemo, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, Vibration, View, useWindowDimensions } from 'react-native';
import { AppHeader } from '@/components/AppHeader';
import { celebrateBoard, celebrateSticker } from '@/components/Celebration';
import { TimerRing } from '@/components/TimerRing';
import { Avatar, Button, EmptyState, Gradient, IconBadge, IconButton, Row, Screen, T, formatTime } from '@/components/ui';
import { FAMILY_ID, Member, useAgenda } from '@/data/agenda';
import { isComplete, seriesOf, stickerOf, useBoards } from '@/data/gommettes';
import { Routine, useRoutines } from '@/data/routines';
import { useCountdown } from '@/hooks/useCountdown';
import { useSfx } from '@/hooks/useSfx';
import { isBoardLocked } from '@/premium/features';
import { usePremium } from '@/premium/usePremium';
import { colors, fonts, radius, shadow, space } from '@/theme';

export default function RunRoutine() {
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
          title={routine ? 'Cette routine n’a pas d’étape' : 'Routine introuvable'}
          hint={routine ? 'Ajoutez au moins une étape pour la lancer.' : 'Elle a peut-être été supprimée.'}
        />
        {routine && (
          <Button
            title="Modifier la routine"
            icon="pencil"
            gradient="routines"
            onPress={() => router.replace({ pathname: '/routines/edit', params: { id: routine.id } })}
          />
        )}
        <Button
          title="Retour"
          icon="arrow-back"
          variant="secondary"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/routines'))}
        />
      </Screen>
    );
  }
  const kids = agenda.members.filter((m) => m.id !== FAMILY_ID);
  return <Run routine={routine} kids={kids} />;
}

type Phase = 'who' | 'steps' | 'done';

function Run({ routine, kids }: { routine: Routine; kids: Member[] }) {
  useKeepAwake();
  const boards = useBoards();
  const { premium } = usePremium();
  const ding = useSfx('ding');
  const [phase, setPhase] = useState<Phase>('who');
  const [kid, setKid] = useState<Member | null>(null);
  const [index, setIndex] = useState(0);
  const [stuck, setStuck] = useState<string | null>(null); // gommette collée à la fin
  const { width, height } = useWindowDimensions();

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
    timer.reset(0);
    ding();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (kid && canStick(kid)) giveSticker(kid);
    setPhase('done');
  };

  // la routine est pour tout le monde ; la gommette va seulement sur un tableau débloqué et pas encore rempli
  const canStick = (k: Member) =>
    !isBoardLocked(kids.findIndex((x) => x.id === k.id), premium) && !isComplete(boards.board(k.id));
  const giveSticker = (k: Member) => {
    const b = boards.board(k.id);
    const completes = b.stickers.length + 1 >= b.goal;
    boards.addSticker(k.id);
    setKid(k);
    setStuck(k.id);
    celebrateSticker();
    if (completes) setTimeout(() => celebrateBoard({ name: k.name, series: seriesOf(b), goal: b.goal, reward: b.reward }), 900);
  };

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
        footer={<Button title="Commencer" icon="play" size="lg" gradient={routine.gradient} onPress={() => begin(kid)} />}
      >
        {header}
        {kids.length > 0 && (
          <>
            <View style={{ gap: 4 }}>
              <T variant="title" center>
                C’est la routine de qui ?
              </T>
              <T variant="caption" center>
                {kid ? `${kid.name} gagnera une gommette à la fin.` : 'Touchez un prénom : il gagnera une gommette à la fin.'}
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
                      setKid(on ? null : k);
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

  // ---------- bravo ----------
  if (phase === 'done') {
    const b = stuck ? boards.board(stuck) : null;
    const last = b && b.stickers.length > 0 ? stickerOf(b.stickers[b.stickers.length - 1]) : null;
    // personne choisi au départ : on peut encore donner la gommette
    const winners = !stuck && !kid ? kids.filter(canStick) : [];
    return (
      <Screen
        footer={
          <View style={{ gap: space.sm }}>
            {kid && (
              <Button title="Voir les gommettes" icon="star" size="lg" gradient="gommettes" onPress={() => router.replace('/gommettes')} />
            )}
            <Button title="Terminer" variant={kid ? 'secondary' : 'primary'} gradient={routine.gradient} size="lg" onPress={() => router.back()} />
          </View>
        }
      >
        {header}
        <View style={{ alignItems: 'center', gap: space.md, paddingTop: space.lg }}>
          <Pop>
            <IconBadge icon="trophy" gradient={routine.gradient} size={140} />
          </Pop>
          <T variant="display" center>
            {kid ? `Bravo ${kid.name} !` : 'Bravo !'}
          </T>
          {b && last && (
            <View style={[styles.reward, shadow.card]}>
              <Pop delay={300}>
                <View style={[styles.sticker, { backgroundColor: last.color }]}>
                  <Ionicons name={last.icon} size={30} color={colors.white} />
                </View>
              </Pop>
              <View style={{ flex: 1 }}>
                <T variant="h3">+1 gommette</T>
                <T variant="caption">
                  {isComplete(b)
                    ? `Tableau complet${b.reward ? ` : ${b.reward}` : ''} !`
                    : `${b.stickers.length} sur ${b.goal}`}
                </T>
              </View>
            </View>
          )}
          {kid && !b && <T variant="caption">Le tableau de gommettes est déjà complet.</T>}
          {winners.length > 0 && (
            <View style={{ gap: 10, alignSelf: 'stretch' }}>
              <T variant="h3" center>
                Qui gagne la gommette ?
              </T>
              <View style={styles.winners}>
                {winners.map((k) => (
                  <Pressable
                    key={k.id}
                    onPress={() => giveSticker(k)}
                    accessibilityRole="button"
                    accessibilityLabel={`Donner la gommette à ${k.name}`}
                    style={({ pressed }) => [styles.winner, shadow.card, { transform: [{ scale: pressed ? 0.95 : 1 }] }]}
                  >
                    <Avatar name={k.name} color={k.color} size={40} />
                    <T variant="h3" numberOfLines={1}>
                      {k.name}
                    </T>
                  </Pressable>
                ))}
              </View>
            </View>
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
            accessibilityLabel="Étape précédente"
          />
          {timed && (
            <IconButton
              icon={paused ? 'play' : 'pause'}
              size={58}
              disabled={timeUp}
              onPress={togglePause}
              accessibilityLabel={paused ? 'Reprendre le chrono' : 'Mettre le chrono en pause'}
            />
          )}
          <Button
            title={index === routine.steps.length - 1 ? 'Terminé !' : 'C’est fait !'}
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
          Étape {index + 1} sur {routine.steps.length}
        </T>
        {kid && (
          <Row gap={6}>
            <Avatar name={kid.name} color={kid.color} size={24} />
            <T variant="label">{kid.name}</T>
          </Row>
        )}
      </Row>

      <View style={[styles.stage, compact && { gap: space.sm }]}>
        {timed ? (
          <View style={paused && { opacity: 0.45 }}>
            <TimerRing progress={timer.progress} size={ring} stroke={compact ? 12 : 14} gradient={routine.gradient} danger={timeUp}>
              <StepIcon key={step.id} step={step} gradient={routine.gradient} size={iconSize} />
            </TimerRing>
          </View>
        ) : (
          <StepIcon key={step.id} step={step} gradient={routine.gradient} size={iconSize} />
        )}
        <Text style={[styles.label, compact && styles.labelCompact]} numberOfLines={2} adjustsFontSizeToFit>
          {step.label}
        </Text>
        {timed && (
          <Text style={[styles.time, timeUp && { color: colors.danger }]}>
            {timeUp ? 'Temps écoulé !' : paused ? `En pause · ${formatTime(timer.remainingSec)}` : formatTime(timer.remainingSec)}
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
  winners: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  winner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    paddingLeft: 8,
    paddingRight: 16,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  progress: { flexDirection: 'row', gap: 6 },
  seg: { flex: 1, height: 8, borderRadius: 4 },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md },
  label: { fontFamily: fonts.black, fontSize: 32, lineHeight: 38, color: colors.text, textAlign: 'center', paddingHorizontal: 8 },
  labelCompact: { fontSize: 26, lineHeight: 31 },
  time: { fontFamily: fonts.extrabold, fontSize: 22, color: colors.textSoft, fontVariant: ['tabular-nums'] },
  reward: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: space.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    alignSelf: 'stretch',
  },
  sticker: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
});
