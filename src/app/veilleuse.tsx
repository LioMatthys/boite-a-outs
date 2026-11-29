import { Ionicons } from '@expo/vector-icons';
import { isRunningInExpoGo } from 'expo';
import { AudioPlaylist, setAudioModeAsync, useAudioPlaylist, useAudioPlaylistStatus } from 'expo-audio';
import * as Brightness from 'expo-brightness';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Starfield } from '@/components/Starfield';
import { Gradient, IconName, formatTime } from '@/components/ui';
import { SONGS } from '@/data/sounds';
import { FEATURE_PITCH, FREE_LIMITS, isSongLocked } from '@/premium/features';
import { openPremium } from '@/premium/PremiumGate';
import { usePremium } from '@/premium/usePremium';
import { useStoredState } from '@/storage/useStoredState';
import { fonts, gradients } from '@/theme';

const LIGHTS = [
  { color: '#FFB36B', name: 'orange' },
  { color: '#FFD27A', name: 'jaune' },
  { color: '#FF8FA8', name: 'rose' },
  { color: '#D9A3F5', name: 'lilas' },
  { color: '#8EC9F5', name: 'bleue' },
  { color: '#9EE0C0', name: 'verte' },
];
const TIMERS = [0, 15, 30, 45, 60, 90];
const FADE_SEC = 45;

const NIGHT = {
  text: '#FFF4EC',
  soft: 'rgba(255,244,236,0.72)',
  faint: 'rgba(255,244,236,0.45)',
  glass: 'rgba(255,255,255,0.08)',
  glassOn: 'rgba(255,255,255,0.16)',
  line: 'rgba(255,255,255,0.12)',
  accent: '#FFC9A8',
  ink: '#2A1A47',
};

/** Heure (minutes depuis minuit) → « 7 h 00 ». */
export function formatClock(min: number) {
  return `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}`;
}
/** Prochain réveil à `min` (minutes depuis minuit) après l'instant `from`. */
export function nextWake(from: number, min: number) {
  const d = new Date(from);
  const at = (days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days, Math.floor(min / 60), min % 60).getTime();
  return at(0) > from ? at(0) : at(1);
}
const DEFAULT_WAKE = 7 * 60;

// Dans Expo Go, le service Android des contrôles d'écran de verrouillage n'existe pas
// (le config plugin expo-audio n'y est pas appliqué) : on ne l'active que dans un vrai build.
const LOCK_SCREEN_AVAILABLE = !isRunningInExpoGo();

// expo-audio se règle par affectation de propriétés : on isole ces mutations ici.
function applyLoop(p: AudioPlaylist, repeatOne: boolean) {
  p.loop = repeatOne ? 'single' : 'all';
}
function applyVolume(p: AudioPlaylist, v: number) {
  p.volume = Math.max(0, Math.min(1, v));
}
function setLockScreen(p: AudioPlaylist, active: boolean, title?: string) {
  if (!LOCK_SCREEN_AVAILABLE) return;
  try {
    if (active) p.setActiveForLockScreen(true, { title, artist: 'Veilleuse' });
    else p.clearLockScreenControls();
  } catch {
    // service indisponible : la lecture continue au premier plan
  }
}
function updateLockScreen(p: AudioPlaylist, title: string) {
  if (!LOCK_SCREEN_AVAILABLE) return;
  try {
    p.updateLockScreenMetadata({ title, artist: 'Veilleuse' });
  } catch {
    // ignoré
  }
}

/** Attend de savoir si Tribukit Famille est débloqué : la playlist native dépend des berceuses accessibles. */
export default function VeilleuseScreen() {
  const { premium, loaded } = usePremium();
  if (!loaded) return <Gradient name="night" style={{ flex: 1 }} />;
  return <Veilleuse key={premium ? 'famille' : 'gratuit'} premium={premium} />;
}

function Veilleuse({ premium }: { premium: boolean }) {
  useKeepAwake();
  const songCount = premium ? SONGS.length : FREE_LIMITS.songs;
  const [songId, setSongId, songLoaded] = useStoredState('veilleuse.sound', SONGS[0].id);
  const [repeatOne, setRepeatOne] = useStoredState('veilleuse.repeatOne', false);
  const [volume, setVolume] = useStoredState('veilleuse.volume', 0.6);
  const [light, setLight] = useStoredState('veilleuse.light', LIGHTS[0].color);
  const [glow, setGlow] = useStoredState('veilleuse.glow', 0.6);
  const [timerMin, setTimerMin] = useStoredState('veilleuse.timer', 30);
  const [controls, setControls] = useState(true);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [fade, setFade] = useState(1); // 1 → 0 pendant le fondu final

  // réveil « feu vert » : la nuit reste étoilée, puis l'écran passe au vert à l'heure choisie
  const [storedWake, setWake] = useStoredState<number | null>('veilleuse.wake', null);
  const wake = premium ? storedWake : null; // réservé à Tribukit Famille
  const [armedAt, setArmedAt] = useState(() => Date.now());
  const [clock, setClock] = useState(() => Date.now());
  const morning = wake != null && clock >= nextWake(armedAt, wake);
  useEffect(() => {
    if (wake == null) return;
    const id = setInterval(() => setClock(Date.now()), 15_000);
    return () => clearInterval(id);
  }, [wake]);
  const changeWake = (delta: number) => {
    const base = wake ?? DEFAULT_WAKE;
    setWake((((base + delta) % 1440) + 1440) % 1440);
    const t = Date.now();
    setArmedAt(t);
    setClock(t);
  };

  // Playlist native : l'enchaînement (ou la répétition) continue écran verrouillé.
  // Seules les berceuses accessibles y sont (les premières de la liste) ; sources stables :
  // useAudioPlaylist recrée la playlist si elles changent.
  const sources = useMemo(() => SONGS.slice(0, songCount).map((s) => s.source), [songCount]);
  const playlist = useAudioPlaylist({ sources, loop: 'all' });
  const status = useAudioPlaylistStatus(playlist);
  const playing = status.playing;
  const index = Math.min(Math.max(status.currentIndex ?? 0, 0), songCount - 1);
  const current = SONGS[index];

  // mode audio de la veilleuse (lecture en arrière-plan, sans mélange), rétabli en sortant
  // pour que les petits sons des jeux ne coupent pas la musique de la famille
  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => {});
    return () => {
      setAudioModeAsync({ shouldPlayInBackground: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
    };
  }, []);

  // reprend la dernière berceuse choisie
  const restored = useRef(false);
  useEffect(() => {
    if (!songLoaded || restored.current) return;
    restored.current = true;
    const i = SONGS.findIndex((s) => s.id === songId);
    if (i > 0 && i < songCount) playlist.skipTo(i);
  }, [songLoaded, songId, playlist, songCount]);

  useEffect(() => {
    applyLoop(playlist, repeatOne);
  }, [playlist, repeatOne]);
  useEffect(() => {
    applyVolume(playlist, volume * fade);
  }, [playlist, volume, fade]);
  // le titre affiché sur l'écran de verrouillage suit le morceau en cours
  useEffect(() => {
    if (playing) updateLockScreen(playlist, current.label);
  }, [playlist, playing, current.label]);

  // luminosité de l'écran : basse pendant la veilleuse, restaurée en sortant
  useEffect(() => {
    Brightness.setBrightnessAsync(morning ? 0.6 : 0.12 + glow * 0.35).catch(() => {});
  }, [glow, morning]);
  useEffect(() => {
    // iOS n'a pas de « luminosité système » à rétablir : on remet la valeur d'avant
    let before: number | null = null;
    if (Platform.OS !== 'android') {
      Brightness.getBrightnessAsync().then(
        (b) => (before = b),
        () => {},
      );
    }
    return () => {
      if (Platform.OS === 'android') Brightness.restoreSystemBrightnessAsync().catch(() => {});
      else if (before != null) Brightness.setBrightnessAsync(before).catch(() => {});
    };
  }, []);

  const play = useCallback(
    (title: string) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      setLockScreen(playlist, true, title);
      playlist.play();
      setFade(1);
      setNow(Date.now());
      setEndAt(timerMin > 0 ? Date.now() + timerMin * 60_000 : null);
    },
    [playlist, timerMin],
  );

  const stop = useCallback(() => {
    playlist.pause();
    setLockScreen(playlist, false);
    setEndAt(null);
    setFade(1);
  }, [playlist]);

  /** Berceuse n° i (précédent / suivant tournent parmi les berceuses accessibles). */
  const choose = (i: number) => {
    const n = songCount;
    const j = ((i % n) + n) % n;
    setSongId(SONGS[j].id);
    playlist.skipTo(j);
    if (!playing) play(SONGS[j].label);
  };

  // Minuterie d'extinction avec fondu. Écran verrouillé, Android suspend les minuteries JS
  // mais la lecture native continue d'envoyer ses mises à jour : l'échéance est vérifiée aux deux endroits.
  const endRef = useRef<number | null>(null);
  useEffect(() => {
    endRef.current = endAt;
  }, [endAt]);
  const tick = useCallback(() => {
    const end = endRef.current;
    if (!end) return;
    const t = Date.now();
    setNow(t);
    const left = (end - t) / 1000;
    if (left <= 0) {
      endRef.current = null;
      stop();
      setControls(true);
    } else if (left < FADE_SEC) {
      setFade(left / FADE_SEC);
    }
  }, [stop]);
  useEffect(() => {
    if (!endAt) return;
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endAt, tick]);
  useEffect(() => {
    const sub = playlist.addListener('playlistStatusUpdate', tick);
    return () => sub.remove();
  }, [playlist, tick]);

  const leftSec = endAt ? Math.max(0, (endAt - now) / 1000) : 0;
  const statusLine = playing
    ? `${repeatOne ? 'En boucle' : 'Enchaînement'}${endAt ? ` · arrêt dans ${formatTime(leftSec)}` : ''}`
    : timerMin > 0
      ? `Arrêt automatique après ${timerMin} min`
      : 'Prêt';

  return (
    <View style={{ flex: 1 }}>
      <Gradient name="night" style={StyleSheet.absoluteFill} />
      <StatusBar style="light" hidden={!controls} />
      {morning ? (
        <MorningLight time={formatClock(wake ?? DEFAULT_WAKE)} />
      ) : (
        <Starfield color={light} glow={glow * (endAt ? Math.max(0.15, fade) : 1)} />
      )}
      <Pressable style={StyleSheet.absoluteFill} onPress={() => setControls((c) => !c)} />

      {!controls && !morning && (
        <SafeAreaView style={styles.hiddenHint} pointerEvents="none">
          <Text style={{ fontFamily: fonts.semibold, color: NIGHT.faint, fontSize: 13 }}>
            {[endAt ? `🌙 ${formatTime(leftSec)}` : null, wake != null ? `☀️ ${formatClock(wake)}` : null]
              .filter(Boolean)
              .join('   ') || 'Touchez pour afficher les réglages'}
          </Text>
        </SafeAreaView>
      )}

      {controls && <View style={styles.scrim} pointerEvents="none" />}
      {controls && (
        <SafeAreaView style={StyleSheet.absoluteFill} edges={['top', 'bottom']}>
          <View style={styles.topBar}>
            <Pressable
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
              hitSlop={12}
              style={styles.round}
              accessibilityLabel="Retour"
            >
              <Ionicons name="chevron-back" size={22} color={NIGHT.text} />
            </Pressable>
            <Text style={styles.topTitle}>Veilleuse</Text>
            <Pressable onPress={() => setControls(false)} hitSlop={12} style={styles.round} accessibilityLabel="Masquer les réglages">
              <Ionicons name="eye-off-outline" size={20} color={NIGHT.text} />
            </Pressable>
          </View>

          {/* réglages sur toute la page */}
          <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
            {/* lecture en cours */}
            <View style={[styles.card, { gap: 16 }]}>
              <View style={{ alignItems: 'center', gap: 2 }}>
                <Text style={styles.nowTitle} numberOfLines={1}>
                  {current.label}
                </Text>
                <Text style={styles.nowSub}>{statusLine}</Text>
              </View>

              <View style={styles.controls}>
                <Pressable onPress={() => choose(index - 1)} hitSlop={8} style={styles.skip} accessibilityLabel="Berceuse précédente">
                  <Ionicons name="play-skip-back" size={20} color={NIGHT.text} />
                </Pressable>
                <Pressable
                  onPress={playing ? stop : () => play(current.label)}
                  accessibilityLabel={playing ? 'Arrêter' : 'Lancer'}
                  style={({ pressed }) => [{ transform: [{ scale: pressed ? 0.94 : 1 }] }, styles.playShadow]}
                >
                  <Gradient name="veilleuse" style={styles.play}>
                    <Ionicons name={playing ? 'pause' : 'play'} size={32} color="#fff" style={!playing && { marginLeft: 4 }} />
                  </Gradient>
                </Pressable>
                <Pressable onPress={() => choose(index + 1)} hitSlop={8} style={styles.skip} accessibilityLabel="Berceuse suivante">
                  <Ionicons name="play-skip-forward" size={20} color={NIGHT.text} />
                </Pressable>
              </View>

              {/* mode de lecture */}
              <View style={styles.tabs}>
                {(
                  [
                    [false, 'Enchaîner', 'play-forward'],
                    [true, 'Répéter ce morceau', 'repeat'],
                  ] as const
                ).map(([value, label, icon]) => {
                  const on = repeatOne === value;
                  return (
                    <Pressable
                      key={label}
                      onPress={() => setRepeatOne(value)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: on }}
                      style={[styles.tab, on && { backgroundColor: NIGHT.glassOn }]}
                    >
                      <Ionicons name={icon} size={15} color={on ? NIGHT.text : NIGHT.faint} />
                      <Text style={[styles.tabText, on && { color: NIGHT.text }]}>{label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* liste des berceuses */}
            <Section icon="musical-notes" title="Berceuses">
              <View style={{ gap: 6 }}>
                {SONGS.map((s, i) => {
                  const on = i === index;
                  const locked = isSongLocked(i, premium);
                  return (
                    <Pressable
                      key={s.id}
                      onPress={() => (locked ? openPremium() : choose(i))}
                      accessibilityRole="button"
                      accessibilityLabel={locked ? `${s.label}, réservé à Tribukit Famille` : s.label}
                      accessibilityState={{ selected: on }}
                      style={({ pressed }) => [styles.song, on && styles.songOn, { opacity: pressed ? 0.8 : locked ? 0.6 : 1 }]}
                    >
                      <View style={[styles.songIcon, on && { backgroundColor: 'rgba(42,26,71,0.12)' }]}>
                        <Ionicons name={s.icon} size={16} color={on ? NIGHT.ink : NIGHT.accent} />
                      </View>
                      <Text style={[styles.songText, on && { color: NIGHT.ink }]} numberOfLines={1}>
                        {s.label}
                      </Text>
                      {locked && <Ionicons name="lock-closed" size={16} color={NIGHT.faint} />}
                      {on && playing && <Ionicons name={repeatOne ? 'repeat' : 'volume-medium'} size={18} color={NIGHT.ink} />}
                    </Pressable>
                  );
                })}
              </View>
            </Section>

            <Section icon="volume-medium" title="Volume">
              <Steps value={volume} onChange={setVolume} label="Volume" />
            </Section>

            <Section icon="timer-outline" title="Arrêt automatique">
              <View style={styles.wrap}>
                {TIMERS.map((m) => (
                  <NightChip
                    key={m}
                    active={timerMin === m}
                    onPress={() => {
                      setTimerMin(m);
                      setNow(Date.now());
                      setFade(1); // une nouvelle durée annule un fondu déjà commencé
                      if (playing) setEndAt(m > 0 ? Date.now() + m * 60_000 : null);
                    }}
                  >
                    {m === 0 ? 'Jamais' : `${m} min`}
                  </NightChip>
                ))}
              </View>
            </Section>

            <Section icon="bulb-outline" title="Lumière">
              <View style={[styles.wrap, { gap: 12 }]}>
                {LIGHTS.map((l) => (
                  <Pressable
                    key={l.color}
                    onPress={() => setLight(l.color)}
                    accessibilityLabel={`Lumière ${l.name}`}
                    accessibilityState={{ selected: light === l.color }}
                    hitSlop={5}
                    style={[styles.swatch, { backgroundColor: l.color }, light === l.color && styles.swatchOn]}
                  />
                ))}
              </View>
              <Text style={styles.subLabel}>Intensité</Text>
              <Steps value={glow} onChange={setGlow} label="Intensité de la lumière" />
            </Section>

            <Section icon="alarm-outline" title="Feu vert du réveil">
              {!premium ? (
                <>
                  <Text style={styles.hint}>
                    À l’heure choisie, l’écran passe au vert : votre enfant sait qu’il peut se lever. {FEATURE_PITCH.wake}
                  </Text>
                  <Pressable onPress={openPremium} accessibilityRole="button" style={[styles.chip, styles.songOn, styles.lockBtn]}>
                    <Ionicons name="lock-closed" size={14} color={NIGHT.ink} />
                    <Text style={[styles.chipText, { color: NIGHT.ink }]}>Découvrir Tribukit Famille</Text>
                  </Pressable>
                </>
              ) : (
                <>
                  <View style={[styles.wrap, { alignItems: 'center' }]}>
                    <NightChip active={wake == null} onPress={() => setWake(null)}>
                      Non
                    </NightChip>
                    <View style={[styles.wakeBox, wake != null && styles.songOn]}>
                      <Pressable onPress={() => changeWake(-15)} hitSlop={8} style={styles.wakeBtn} accessibilityLabel="Plus tôt">
                        <Ionicons name="remove" size={16} color={wake != null ? NIGHT.ink : NIGHT.text} />
                      </Pressable>
                      <Pressable
                        onPress={() => changeWake(0)}
                        hitSlop={8}
                        accessibilityLabel={`Réveil à ${formatClock(wake ?? DEFAULT_WAKE)}`}
                      >
                        <Text style={[styles.wakeText, wake != null && { color: NIGHT.ink }]}>{formatClock(wake ?? DEFAULT_WAKE)}</Text>
                      </Pressable>
                      <Pressable onPress={() => changeWake(15)} hitSlop={8} style={styles.wakeBtn} accessibilityLabel="Plus tard">
                        <Ionicons name="add" size={16} color={wake != null ? NIGHT.ink : NIGHT.text} />
                      </Pressable>
                    </View>
                  </View>
                  <Text style={styles.hint}>
                    {wake != null
                      ? `L’écran passe au vert à ${formatClock(wake)}. Laissez le téléphone branché.`
                      : 'À l’heure choisie, l’écran passe au vert : votre enfant sait qu’il peut se lever.'}
                  </Text>
                </>
              )}
            </Section>

            {!LOCK_SCREEN_AVAILABLE && (
              <Text style={styles.hint}>
                Mode test (Expo Go) : le son peut s’arrêter si l’écran se verrouille. Le build de développement corrige cela.
              </Text>
            )}

            <Pressable
              onPress={() => setControls(false)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.hideBtn, { opacity: pressed ? 0.8 : 1 }]}
            >
              <Ionicons name="moon" size={18} color={NIGHT.ink} />
              <Text style={styles.hideText}>Masquer les réglages</Text>
            </Pressable>
          </ScrollView>
        </SafeAreaView>
      )}
    </View>
  );
}

/** Écran du matin : grand soleil sur fond vert, « tu peux te lever ». */
function MorningLight({ time }: { time: string }) {
  const pulse = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [pulse]);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Gradient name="morning" style={StyleSheet.absoluteFill} />
      <View style={styles.morning}>
        <View style={styles.sunBox}>
          <Animated.View
            style={[
              styles.sunHalo,
              {
                opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0.6] }),
                transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.1] }) }],
              },
            ]}
          />
          <Gradient name="sablier" style={styles.sun}>
            <Ionicons name="sunny" size={110} color="#fff" />
          </Gradient>
        </View>
        <Text style={styles.morningTitle}>Tu peux te lever !</Text>
        <Text style={styles.morningTime}>{time}</Text>
      </View>
    </View>
  );
}

function Label({ children, icon }: { children: ReactNode; icon: IconName }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Ionicons name={icon} size={15} color={NIGHT.faint} />
      <Text style={styles.label}>{children}</Text>
    </View>
  );
}

/** Carte d'un réglage, sur la page des réglages. */
function Section({ icon, title, children }: { icon: IconName; title: string; children: ReactNode }) {
  return (
    <View style={styles.card}>
      <Label icon={icon}>{title}</Label>
      {children}
    </View>
  );
}

function NightChip({ children, active, onPress }: { children: ReactNode; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={[styles.chip, active && styles.songOn]}
    >
      <Text style={[styles.chipText, active && { color: NIGHT.ink }]}>{children}</Text>
    </Pressable>
  );
}

/** Réglage 0..1 en 5 crans (plus simple qu'un curseur dans le noir). */
function Steps({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  const levels = [0.2, 0.4, 0.6, 0.8, 1];
  return (
    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
      {levels.map((l, i) => {
        const on = value >= l - 0.01;
        return (
          <Pressable
            key={l}
            onPress={() => onChange(l)}
            hitSlop={6}
            accessibilityLabel={`${label} ${i + 1} sur ${levels.length}`}
            accessibilityState={{ selected: Math.abs(value - l) < 0.01 }}
            style={{ flex: 1 }}
          >
            {on ? (
              <Gradient name="brand" horizontal style={{ height: 12 + i * 7, borderRadius: 6 }} />
            ) : (
              <View style={{ height: 12 + i * 7, borderRadius: 6, backgroundColor: NIGHT.glass }} />
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  topTitle: { fontFamily: fonts.black, fontSize: 20, color: NIGHT.text },
  round: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: NIGHT.glass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hiddenHint: { position: 'absolute', bottom: 24, left: 0, right: 0, alignItems: 'center' },
  // voile sous les réglages : les étoiles restent visibles, le texte reste lisible
  scrim: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(12,8,30,0.5)' },
  page: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 28, gap: 12 },
  card: {
    padding: 16,
    gap: 12,
    borderRadius: 26,
    backgroundColor: 'rgba(30,20,60,0.72)',
    borderWidth: 1,
    borderColor: NIGHT.line,
  },
  subLabel: { fontFamily: fonts.bold, fontSize: 13, color: NIGHT.soft },
  hideBtn: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 999,
    backgroundColor: NIGHT.accent,
  },
  hideText: { fontFamily: fonts.extrabold, fontSize: 15, color: NIGHT.ink },
  lockBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 10 },
  nowTitle: { fontFamily: fonts.extrabold, fontSize: 19, color: NIGHT.text },
  nowSub: { fontFamily: fonts.semibold, fontSize: 13, color: NIGHT.soft },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 28 },
  skip: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: NIGHT.glass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  play: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  playShadow: { borderRadius: 36, boxShadow: `0px 8px 24px ${gradients.veilleuse[1]}66` },
  tabs: { flexDirection: 'row', backgroundColor: NIGHT.glass, borderRadius: 999, padding: 4 },
  tab: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 999,
  },
  tabText: { fontFamily: fonts.extrabold, fontSize: 13, color: NIGHT.faint },
  song: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 18,
    backgroundColor: NIGHT.glass,
  },
  songOn: { backgroundColor: NIGHT.accent },
  songIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  songText: { flex: 1, fontFamily: fonts.bold, fontSize: 14, color: NIGHT.text },
  label: { fontFamily: fonts.extrabold, fontSize: 12, letterSpacing: 1.1, textTransform: 'uppercase', color: NIGHT.faint },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: NIGHT.glass },
  chipText: { fontFamily: fonts.bold, fontSize: 13, color: NIGHT.text },
  swatch: { width: 34, height: 34, borderRadius: 17, opacity: 0.8 },
  swatchOn: { opacity: 1, borderWidth: 3, borderColor: '#fff' },
  hint: { fontFamily: fonts.semibold, fontSize: 12, color: NIGHT.faint, textAlign: 'center' },
  wakeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: NIGHT.glass,
  },
  wakeBtn: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  wakeText: {
    fontFamily: fonts.extrabold,
    fontSize: 15,
    color: NIGHT.text,
    fontVariant: ['tabular-nums'],
    minWidth: 60,
    textAlign: 'center',
  },
  morning: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 22 },
  sunBox: { width: 300, height: 300, alignItems: 'center', justifyContent: 'center' },
  sunHalo: { position: 'absolute', width: 300, height: 300, borderRadius: 150, backgroundColor: '#FFF6C9' },
  sun: {
    width: 190,
    height: 190,
    borderRadius: 95,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 12px 40px rgba(255,170,60,0.55)',
  },
  morningTitle: { fontFamily: fonts.black, fontSize: 32, color: '#1E4D3A', textAlign: 'center' },
  morningTime: { fontFamily: fonts.extrabold, fontSize: 20, color: 'rgba(30,77,58,0.75)', fontVariant: ['tabular-nums'] },
});
