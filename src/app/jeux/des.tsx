import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, GestureResponderEvent, StyleSheet, Text, View } from 'react-native';
import { Die } from '@/components/Dice';
import { PlayersEditor, usePlayers } from '@/components/PlayersEditor';
import { Button, Card, Gradient, Row, Screen, Segmented, Stepper, T } from '@/components/ui';
import { useWheel } from '@/components/Wheel';
import { useStoredState } from '@/storage/useStoredState';
import { colors, fonts, personColor, radius, space } from '@/theme';

type Tab = 'des' | 'doigts' | 'roue';

export default function DesEtTirage() {
  const [tab, setTab] = useState<Tab>('des');
  return (
    <Screen scroll={tab !== 'doigts'}>
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { key: 'des', label: 'Dés', icon: 'dice' },
          { key: 'doigts', label: 'Qui commence', icon: 'hand-left' },
          { key: 'roue', label: 'Roue', icon: 'sync' },
        ]}
      />
      {tab === 'des' && <Dice />}
      {tab === 'doigts' && <FingerChooser />}
      {tab === 'roue' && <WheelTab />}
    </Screen>
  );
}

// ---------------- Dés ----------------
function Dice() {
  const [count, setCount] = useStoredState('des.count', 2);
  const [values, setValues] = useState<number[]>([6, 5, 4, 3, 2, 1]);
  const [rolling, setRolling] = useState(false);
  const spin = useState(() => new Animated.Value(0))[0];
  const rollTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  // onglet changé en plein lancer : on arrête le minuteur
  useEffect(
    () => () => {
      if (rollTimer.current) clearInterval(rollTimer.current);
    },
    [],
  );

  const roll = () => {
    if (rolling) return;
    setRolling(true);
    spin.setValue(0);
    Animated.timing(spin, { toValue: 1, duration: 700, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
    let n = 0;
    rollTimer.current = setInterval(() => {
      const next = Array.from({ length: 6 }, () => 1 + Math.floor(Math.random() * 6));
      setValues(next);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      if (++n >= 8) {
        if (rollTimer.current) clearInterval(rollTimer.current);
        rollTimer.current = null;
        setRolling(false);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
        // annonce du résultat pour les lecteurs d'écran
        const res = next.slice(0, count);
        AccessibilityInfo.announceForAccessibility(
          res.length > 1 ? `Dés : ${res.join(', ')}. Total : ${res.reduce((a, b) => a + b, 0)}` : `Dé : ${res[0]}`,
        );
      }
    }, 85);
  };

  const shown = values.slice(0, count);
  const total = shown.reduce((a, b) => a + b, 0);
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '720deg'] });

  return (
    <>
      <Card style={styles.table}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.md }}>
          {shown.map((v, i) => (
            <Animated.View key={i} style={{ transform: [{ rotate }] }}>
              <Die value={v} size={count > 4 ? 70 : 88} />
            </Animated.View>
          ))}
        </View>
        {count > 1 && (
          <View
            accessible
            accessibilityLabel={`Total : ${total}`}
            style={{ alignItems: 'center', marginTop: space.md, opacity: rolling ? 0.3 : 1 }}
          >
            <T variant="overline">Total</T>
            <Text style={styles.total}>{total}</Text>
          </View>
        )}
      </Card>
      <Button title="Lancer les dés" icon="dice" size="lg" gradient="des" onPress={roll} />
      <Card>
        <Row between>
          <T variant="h3">Nombre de dés</T>
          <Stepper value={count} onChange={setCount} min={1} max={6} />
        </Row>
      </Card>
    </>
  );
}

// ---------------- Qui commence (doigts) ----------------
type Finger = { id: string; x: number; y: number; color: string };

function FingerChooser() {
  const [fingers, setFingers] = useState<Finger[]>([]);
  // gagnant figé au moment du tirage (position, couleur) : il reste affiché s'il lève le doigt
  const [winner, setWinner] = useState<Finger | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const origin = useRef({ x: 0, y: 0 });
  const pulse = useState(() => new Animated.Value(0))[0];
  const fingersRef = useRef<Finger[]>([]);
  const winnerRef = useRef<string | null>(null);
  const colorIdx = useRef(0);

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 500, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => {
      anim.stop();
      if (timer.current) clearTimeout(timer.current);
    };
  }, [pulse]);

  const update = (e: GestureResponderEvent) => {
    // les enfants ont pointerEvents="none" : la cible est toujours la zone elle-même
    const ne = e.nativeEvent;
    origin.current = { x: ne.pageX - ne.locationX, y: ne.pageY - ne.locationY };
    const prev = fingersRef.current;
    const next = ne.touches.map((t) => {
      const id = String(t.identifier);
      const old = prev.find((f) => f.id === id);
      return {
        id,
        x: t.pageX - origin.current.x,
        y: t.pageY - origin.current.y,
        color: old?.color ?? personColor(colorIdx.current++),
      };
    });
    fingersRef.current = next;
    setFingers(next);

    const changed = next.length !== prev.length || next.some((f) => !prev.find((p) => p.id === f.id));
    if (!changed) return;
    if (timer.current) clearTimeout(timer.current);
    if (next.length === 0) {
      // tout le monde a levé le doigt : le gagnant reste affiché jusqu'au prochain doigt posé
      colorIdx.current = 0;
      return;
    }
    if (prev.length === 0 && winnerRef.current) {
      // nouveau tirage
      winnerRef.current = null;
      setWinner(null);
    }
    if (next.length >= 2 && !winnerRef.current) {
      timer.current = setTimeout(() => {
        const cur = fingersRef.current;
        if (cur.length < 2) return;
        const w = cur[Math.floor(Math.random() * cur.length)];
        winnerRef.current = w.id;
        setWinner(w);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }, 2500);
    }
  };

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.15] });
  // le gagnant suit son doigt tant qu'il est posé, sinon on garde la dernière position connue
  const shownWinner = winner ? (fingers.find((f) => f.id === winner.id) ?? winner) : null;
  const dots = shownWinner ? [shownWinner] : fingers;

  return (
    <View
      onTouchStart={update}
      onTouchMove={update}
      onTouchEnd={update}
      onTouchCancel={update}
      style={[styles.zone, winner ? { backgroundColor: colors.text } : null]}
    >
      {!winner && <Gradient name="brandSoft" style={StyleSheet.absoluteFill} />}
      {fingers.length === 0 && !winner && (
        <View style={{ alignItems: 'center', gap: 8, paddingHorizontal: 32 }} pointerEvents="none">
          <Text style={{ fontSize: 44 }}>☝️</Text>
          <T variant="h2" center>
            Chacun pose un doigt sur l’écran
          </T>
          <T variant="body" center>
            Ne bougez plus… l’appli choisit qui commence !
          </T>
        </View>
      )}
      {winner && fingers.length === 0 && (
        <View style={{ position: 'absolute', top: 20 }} pointerEvents="none">
          <T variant="label" color={colors.white}>
            Reposez vos doigts pour rejouer
          </T>
        </View>
      )}
      {fingers.length === 1 && !winner && (
        <View style={{ position: 'absolute', top: 20 }} pointerEvents="none">
          <T variant="label">Il faut au moins 2 doigts</T>
        </View>
      )}
      {dots.map((f) => {
        const size = winner ? 150 : 92;
        return (
          <Animated.View
            key={f.id}
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: f.x - size / 2,
              top: f.y - size / 2,
              width: size,
              height: size,
              borderRadius: size,
              backgroundColor: f.color,
              borderWidth: 6,
              borderColor: colors.white,
              boxShadow: `0px 0px 30px ${f.color}`,
              transform: [{ scale: winner ? 1 : scale }],
            }}
          />
        );
      })}
      {winner && (
        <View style={{ position: 'absolute', bottom: 28 }} pointerEvents="none">
          <Text style={[styles.winText, { color: winner.color }]} accessibilityLiveRegion="polite">
            C’est toi qui commences !
          </Text>
        </View>
      )}
    </View>
  );
}

// ---------------- Roue ----------------
function WheelTab() {
  const [entries, setEntries] = usePlayers('roue.entries', ['Papa', 'Maman', 'Léa', 'Tom']);
  const [result, setResult] = useState<string | null>(null);
  const wheel = useWheel(entries, (r) => {
    setResult(r);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  });
  return (
    <>
      <View style={{ alignItems: 'center', paddingTop: space.sm }}>{wheel.view(300)}</View>
      <View style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
        {result && !wheel.spinning && <Text style={styles.result}>🎉 {result}</Text>}
      </View>
      <Button
        title={wheel.spinning ? 'Ça tourne…' : 'Tourner la roue'}
        icon="sync"
        size="lg"
        gradient="des"
        onPress={() => {
          setResult(null);
          wheel.spin();
        }}
        disabled={wheel.spinning || entries.length < 2}
      />
      <PlayersEditor
        players={entries}
        onChange={setEntries}
        title="Cases de la roue"
        placeholder="Prénom, gage, dessert…"
        min={2}
        disabled={wheel.spinning}
      />
    </>
  );
}

const styles = StyleSheet.create({
  table: { minHeight: 250, alignItems: 'center', justifyContent: 'center', paddingVertical: space.lg },
  total: { fontFamily: fonts.black, fontSize: 44, color: colors.text, lineHeight: 50 },
  zone: {
    flex: 1,
    borderRadius: radius.xl,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  winText: { fontFamily: fonts.black, fontSize: 24 },
  result: { fontFamily: fonts.black, fontSize: 28, color: colors.text },
});
