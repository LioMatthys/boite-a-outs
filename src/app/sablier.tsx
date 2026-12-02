import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import * as Notifications from 'expo-notifications';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, Vibration, View } from 'react-native';
import { Hourglass } from '@/components/Hourglass';
import { Picto, PictoName } from '@/components/Picto';
import { Button, Gradient, IconButton, Row, Screen, Stepper, T, formatTime } from '@/components/ui';
import { useCountdown } from '@/hooks/useCountdown';
import { useSfx } from '@/hooks/useSfx';
import { L, tr, useT } from '@/i18n';
import { useStoredState } from '@/storage/useStoredState';
import { colors, fonts, radius, shadow, space } from '@/theme';

const PRESETS: { sec: number; label: L; icon: PictoName }[] = [
  { sec: 60, label: { fr: 'Rapide', es: 'Rápido' }, icon: 'flash' },
  { sec: 120, label: { fr: 'Brossage', es: 'Dientes' }, icon: 'tk-brosse-a-dents' },
  { sec: 180, label: { fr: 'Au calme', es: 'Calma' }, icon: 'leaf' },
  { sec: 300, label: { fr: 'Rangement', es: 'Recoger' }, icon: 'cube' },
  { sec: 900, label: { fr: 'Devoirs', es: 'Deberes' }, icon: 'book' },
  { sec: 1200, label: { fr: 'Écran', es: 'Pantalla' }, icon: 'tv' },
];

/** Couleurs du sable, avec leur nom pour les lecteurs d'écran. */
const SANDS: { color: string; name: L }[] = [
  { color: '#FFB65C', name: { fr: 'orange', es: 'naranja' } },
  { color: '#FF7A6B', name: { fr: 'corail', es: 'coral' } },
  { color: '#FF6A88', name: { fr: 'rose', es: 'rosa' } },
  { color: '#B57CF0', name: { fr: 'violet', es: 'morada' } },
  { color: '#4FB3E8', name: { fr: 'bleu', es: 'azul' } },
  { color: '#2FBF9B', name: { fr: 'vert', es: 'verde' } },
];

/**
 * Notification de fin, datée sur la même échéance que le compte à rebours (pas « durée après l'autorisation »).
 * Elle est écrite dans la langue affichée au moment où on la programme.
 */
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
      content: {
        title: tr({ fr: '⏳ Le sablier est fini !', es: '⏳ ¡El reloj de arena ha terminado!' }),
        body: tr({ fr: 'Le temps est écoulé.', es: 'Se acabó el tiempo.' }),
        sound: 'default',
      },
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
  const [stageH, setStageH] = useState(0);
  const t = useT();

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
  // le sablier occupe toute la hauteur libre : rien à faire défiler, même sur un petit téléphone
  const timeSize = stageH >= 380 ? 56 : stageH >= 300 ? 46 : 38;
  const glassSize = stageH > 0 ? Math.round(Math.max(90, Math.min(250, stageH - timeSize * 1.3 - 40))) : 0;
  const glow = glassSize * 0.9;

  return (
    <Screen scroll={false} contentStyle={styles.content}>
      {running && <KeepAwake />}
      {/* scène */}
      <Gradient name="brandSoft" style={styles.stage}>
        <View style={styles.stageInner} onLayout={(e) => setStageH(Math.round(e.nativeEvent.layout.height))}>
          {glassSize > 0 && (
            <>
              <View style={{ width: glassSize * 0.625, height: glassSize }}>
                <View
                  style={[
                    styles.glow,
                    {
                      backgroundColor: sand,
                      width: glow,
                      height: glow,
                      borderRadius: glow / 2,
                      left: (glassSize * 0.625 - glow) / 2,
                      top: (glassSize - glow) / 2,
                    },
                  ]}
                />
                <Animated.View style={{ transform: [{ rotate }] }}>
                  <Hourglass progress={timer.progress} sand={sand} running={running} size={glassSize} />
                </Animated.View>
              </View>
              <Text
                style={[styles.time, { fontSize: timeSize, lineHeight: Math.round(timeSize * 1.2) }, done && { color: colors.success }]}
              >
                {done ? t({ fr: 'Terminé !', es: '¡Terminado!' }) : formatTime(timer.remainingSec)}
              </Text>
              <T variant="label" color={colors.textSoft} numberOfLines={1}>
                {current ? `${t(current.label)} · ${durationLabel(duration)}` : durationLabel(duration)}
              </T>
            </>
          )}
        </View>
      </Gradient>

      <Row>
        {running ? (
          <Button
            title={t({ fr: 'Pause', es: 'Pausa' })}
            icon="pause"
            size="lg"
            variant="secondary"
            onPress={pause}
            style={{ flex: 1 }}
          />
        ) : (
          <Button
            title={
              timer.status === 'paused'
                ? t({ fr: 'Reprendre', es: 'Seguir' })
                : done
                  ? t({ fr: 'Recommencer', es: 'Otra vez' })
                  : t({ fr: 'Démarrer', es: 'Empezar' })
            }
            icon="play"
            size="lg"
            gradient="sablier"
            onPress={start}
            style={{ flex: 1 }}
          />
        )}
        <IconButton icon="refresh" size={58} onPress={reset} accessibilityLabel={t({ fr: 'Réinitialiser', es: 'Reiniciar' })} />
      </Row>

      {/* durées toutes prêtes : une rangée de tags qui défile de gauche à droite */}
      <View style={{ gap: space.xs }}>
        <T variant="overline">{t({ fr: 'Pour quoi faire ?', es: '¿Para qué?' })}</T>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.tagsScroll}
          contentContainerStyle={styles.tags}
        >
          {PRESETS.map((p) => {
            const on = duration === p.sec;
            const inner = (
              <>
                <Picto name={p.icon} size={18} color={on ? colors.white : colors.primaryText} />
                <Text style={[styles.tagLabel, on && { color: colors.white }]}>{t(p.label)}</Text>
                <Text style={[styles.tagSub, on && { color: 'rgba(255,255,255,0.9)' }]}>{durationLabel(p.sec)}</Text>
              </>
            );
            return (
              <Pressable
                key={p.sec}
                onPress={() => pick(p.sec)}
                accessibilityRole="button"
                accessibilityLabel={`${t(p.label)}, ${durationLabel(p.sec)}`}
                accessibilityState={{ selected: on }}
                style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.95 : 1 }] })}
              >
                {on ? (
                  <Gradient name="sablier" horizontal style={styles.tag}>
                    {inner}
                  </Gradient>
                ) : (
                  <View style={[styles.tag, styles.tagOff]}>{inner}</View>
                )}
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={[styles.custom, shadow.card]}>
        <T variant="label" style={{ flex: 1 }} numberOfLines={1}>
          {t({ fr: 'Autre durée', es: 'Otra duración' })}
        </T>
        <Stepper
          value={customMin}
          onChange={setCustomMin}
          min={1}
          max={120}
          format={(v) => `${v} min`}
          label={t({ fr: 'la durée', es: 'la duración' })}
          size={34}
        />
        <Button title="OK" variant="soft" size="sm" onPress={() => pick(customMin * 60)} />
      </View>

      <Row between>
        <T variant="overline">{t({ fr: 'Sable', es: 'Arena' })}</T>
        <Row gap={10}>
          {SANDS.map(({ color: c, name }) => (
            <Pressable
              key={c}
              accessibilityRole="button"
              accessibilityLabel={t({ fr: `Sable ${name.fr}`, es: `Arena ${name.es}` })}
              accessibilityState={{ selected: sand === c }}
              hitSlop={4}
              onPress={() => setSand(c)}
              style={[styles.swatch, { backgroundColor: c }, sand === c && styles.swatchOn]}
            >
              {sand === c && <Ionicons name="checkmark" size={16} color={colors.white} />}
            </Pressable>
          ))}
        </Row>
      </Row>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: space.md, paddingTop: space.md, paddingBottom: space.md },
  stage: { flex: 1, borderRadius: radius.xl, overflow: 'hidden' },
  stageInner: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: space.sm },
  glow: { position: 'absolute', opacity: 0.18 },
  time: {
    fontFamily: fonts.black,
    color: colors.text,
    fontVariant: ['tabular-nums'],
    marginTop: space.xs,
    letterSpacing: -1,
  },
  // les tags vont jusqu'aux bords de l'écran pendant le défilement
  tagsScroll: { marginHorizontal: -space.md, flexGrow: 0 },
  tags: { paddingHorizontal: space.md, paddingVertical: 6, gap: 8 },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
  },
  tagOff: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border },
  tagLabel: { fontFamily: fonts.extrabold, fontSize: 14, color: colors.text },
  tagSub: { fontFamily: fonts.semibold, fontSize: 13, color: colors.muted },
  custom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingVertical: 8,
    paddingLeft: space.md,
    paddingRight: 8,
  },
  swatch: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  swatchOn: { borderWidth: 3, borderColor: colors.white, ...shadow.raised },
});
