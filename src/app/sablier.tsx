import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import * as Notifications from 'expo-notifications';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, Vibration, View } from 'react-native';
import { Hourglass } from '@/components/Hourglass';
import { Button, Card, Gradient, IconButton, IconName, Row, Screen, Section, Stepper, T, formatTime } from '@/components/ui';
import { useCountdown } from '@/hooks/useCountdown';
import { useSfx } from '@/hooks/useSfx';
import { useStoredState } from '@/storage/useStoredState';
import { colors, fonts, radius, shadow, space } from '@/theme';

const PRESETS: { sec: number; label: string; icon: IconName }[] = [
  { sec: 60, label: 'Rapide', icon: 'flash' },
  { sec: 120, label: 'Brossage', icon: 'brush' },
  { sec: 180, label: 'Au calme', icon: 'leaf' },
  { sec: 300, label: 'Rangement', icon: 'cube' },
  { sec: 900, label: 'Devoirs', icon: 'book' },
  { sec: 1200, label: 'Écran', icon: 'tv' },
];

/** Couleurs du sable, avec leur nom pour les lecteurs d'écran. */
const SANDS: { color: string; name: string }[] = [
  { color: '#FFB65C', name: 'orange' },
  { color: '#FF7A6B', name: 'corail' },
  { color: '#FF6A88', name: 'rose' },
  { color: '#B57CF0', name: 'violet' },
  { color: '#4FB3E8', name: 'bleu' },
  { color: '#2FBF9B', name: 'vert' },
];

/** Notification de fin, datée sur la même échéance que le compte à rebours (pas « durée après l'autorisation »). */
async function scheduleEnd(endAt: number) {
  try {
    const perm = await Notifications.getPermissionsAsync();
    if (!perm.granted) {
      const req = await Notifications.requestPermissionsAsync();
      if (!req.granted) return null;
    }
    // déjà (presque) fini pendant la demande d'autorisation : l'app sonne elle-même
    if (endAt - Date.now() < 1000) return null;
    return await Notifications.scheduleNotificationAsync({
      content: { title: '⏳ Le sablier est fini !', body: 'Le temps est écoulé.', sound: 'default' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: endAt, channelId: 'sablier' },
    });
  } catch {
    return null;
  }
}

/** Annule et retire UNE notification du sablier (jamais celles de l'agenda). */
function dropNotification(id: string) {
  Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
  Notifications.dismissNotificationAsync(id).catch(() => {});
}

/** Écran allumé tant que ce composant est monté (rendu seulement pendant que le sable coule). */
function KeepAwake() {
  useKeepAwake('sablier');
  return null;
}

function durationLabel(sec: number) {
  return sec % 60 === 0 ? `${sec / 60} min` : formatTime(sec);
}

export default function Sablier() {
  const [duration, setDuration] = useStoredState('sablier.duration', 120);
  const [sand, setSand] = useStoredState('sablier.sand', SANDS[0].color);
  // notification programmée, n° de « lancement » (un résultat arrivé après pause/reset est ignoré),
  // et retrait différé de la notification affichée à la fin
  const notif = useRef<{
    id: string | null;
    run: number;
    late: { timer: ReturnType<typeof setTimeout>; id: string } | null;
  }>({ id: null, run: 0, late: null });
  const ding = useSfx('ding');
  const flip = useState(() => new Animated.Value(1))[0];
  const [customMin, setCustomMin] = useState(5);

  const cancelNotif = () => {
    const n = notif.current;
    n.run += 1;
    if (n.id) dropNotification(n.id);
    n.id = null;
  };

  const timer = useCountdown(duration, () => {
    const n = notif.current;
    const id = n.id;
    cancelNotif();
    // elle part à la même échéance : on la retire encore un peu après, si elle arrive juste derrière
    if (id) {
      if (n.late) {
        clearTimeout(n.late.timer);
        dropNotification(n.late.id);
      }
      const timer = setTimeout(() => {
        n.late = null;
        dropNotification(id);
      }, 1500);
      n.late = { timer, id };
    }
    ding();
    Vibration.vibrate([0, 500, 250, 500, 250, 800]);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  });

  // en quittant l'écran : plus de notification en attente ni de minuteur
  useEffect(() => {
    const n = notif.current;
    return () => {
      n.run += 1;
      if (n.late) {
        clearTimeout(n.late.timer);
        dropNotification(n.late.id);
        n.late = null;
      }
      if (n.id) dropNotification(n.id);
      n.id = null;
    };
  }, []);

  const doFlip = () => {
    flip.setValue(0);
    Animated.timing(flip, { toValue: 1, duration: 650, easing: Easing.out(Easing.back(1.4)), useNativeDriver: true }).start();
  };

  const start = async () => {
    cancelNotif();
    const fresh = timer.status === 'idle' || timer.status === 'done';
    if (fresh) doFlip();
    const sec = fresh ? duration : timer.remainingSec;
    // même échéance pour le compte à rebours et la notification
    const endAt = Date.now() + sec * 1000;
    timer.start(sec);
    const run = notif.current.run;
    const id = await scheduleEnd(endAt);
    if (!id) return;
    // mis en pause, remis à zéro ou quitté pendant l'attente : cette notification n'a plus lieu d'être
    if (notif.current.run !== run) dropNotification(id);
    else notif.current.id = id;
  };
  const pause = () => {
    cancelNotif();
    timer.pause();
  };
  const reset = () => {
    cancelNotif();
    timer.reset(duration);
  };
  const pick = (sec: number) => {
    cancelNotif();
    setDuration(sec);
    timer.reset(sec);
  };

  const rotate = flip.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });
  const running = timer.status === 'running';
  const done = timer.status === 'done';
  const current = PRESETS.find((p) => p.sec === duration);

  return (
    <Screen>
      {running && <KeepAwake />}
      {/* scène */}
      <Gradient name="brandSoft" style={styles.stage}>
        <View style={[styles.glow, { backgroundColor: sand }]} />
        <Animated.View style={{ transform: [{ rotate }] }}>
          <Hourglass progress={timer.progress} sand={sand} running={running} size={230} />
        </Animated.View>
        <Text style={[styles.time, done && { color: colors.success }]}>{done ? 'Terminé !' : formatTime(timer.remainingSec)}</Text>
        <T variant="label" color={colors.textSoft}>
          {current ? `${current.label} · ${durationLabel(duration)}` : durationLabel(duration)}
        </T>
      </Gradient>

      <Row>
        {running ? (
          <Button title="Pause" icon="pause" size="lg" variant="secondary" onPress={pause} style={{ flex: 1 }} />
        ) : (
          <Button
            title={timer.status === 'paused' ? 'Reprendre' : done ? 'Recommencer' : 'Démarrer'}
            icon="play"
            size="lg"
            gradient="sablier"
            onPress={start}
            style={{ flex: 1 }}
          />
        )}
        <IconButton icon="refresh" size={58} onPress={reset} accessibilityLabel="Réinitialiser" />
      </Row>

      <Section title="Pour quoi faire ?">
        <View style={styles.grid}>
          {PRESETS.map((p) => {
            const on = duration === p.sec;
            return (
              <Pressable
                key={p.sec}
                onPress={() => pick(p.sec)}
                accessibilityRole="button"
                accessibilityLabel={`${p.label}, ${durationLabel(p.sec)}`}
                accessibilityState={{ selected: on }}
                style={({ pressed }) => [styles.cell, { transform: [{ scale: pressed ? 0.96 : 1 }] }]}
              >
                {on ? (
                  <Gradient name="sablier" style={[styles.preset, shadow.raised]}>
                    <Ionicons name={p.icon} size={22} color={colors.white} />
                    <Text style={[styles.presetLabel, { color: colors.white }]}>{p.label}</Text>
                    <Text style={[styles.presetSub, { color: 'rgba(255,255,255,0.9)' }]}>{durationLabel(p.sec)}</Text>
                  </Gradient>
                ) : (
                  <View style={[styles.preset, { backgroundColor: colors.surface }, shadow.card]}>
                    <Ionicons name={p.icon} size={22} color={colors.primaryText} />
                    <Text style={styles.presetLabel}>{p.label}</Text>
                    <Text style={styles.presetSub}>{durationLabel(p.sec)}</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      </Section>

      <Section title="Durée personnalisée">
        <Card>
          <Row between>
            <Stepper value={customMin} onChange={setCustomMin} min={1} max={120} format={(v) => `${v} min`} label="la durée" />
            <Button title="Choisir" variant="soft" size="sm" onPress={() => pick(customMin * 60)} />
          </Row>
        </Card>
      </Section>

      <Section title="Couleur du sable">
        <Row gap={12}>
          {SANDS.map(({ color: c, name }) => (
            <Pressable
              key={c}
              accessibilityRole="button"
              accessibilityLabel={`Sable ${name}`}
              accessibilityState={{ selected: sand === c }}
              hitSlop={4}
              onPress={() => setSand(c)}
              style={[styles.swatch, { backgroundColor: c }, sand === c && styles.swatchOn]}
            >
              {sand === c && <Ionicons name="checkmark" size={18} color={colors.white} />}
            </Pressable>
          ))}
        </Row>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stage: {
    borderRadius: radius.xl,
    alignItems: 'center',
    paddingVertical: space.lg,
    gap: 4,
    overflow: 'hidden',
  },
  glow: { position: 'absolute', width: 220, height: 220, borderRadius: 110, top: 40, opacity: 0.18 },
  time: {
    fontFamily: fonts.black,
    fontSize: 56,
    color: colors.text,
    fontVariant: ['tabular-nums'],
    marginTop: space.sm,
    letterSpacing: -1,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cell: { width: '31%', flexGrow: 1 },
  preset: { borderRadius: radius.lg, paddingVertical: 14, alignItems: 'center', gap: 2 },
  presetLabel: { fontFamily: fonts.extrabold, fontSize: 14, color: colors.text, marginTop: 4 },
  presetSub: { fontFamily: fonts.semibold, fontSize: 12, color: colors.muted },
  swatch: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  swatchOn: { borderWidth: 3, borderColor: colors.white, ...shadow.raised },
});
