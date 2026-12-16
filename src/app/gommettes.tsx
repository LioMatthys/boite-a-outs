import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  GestureResponderEvent,
  HostInstance,
  Pressable,
  ScrollViewInstance,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { celebrateBoard, celebrateSticker } from '@/components/Celebration';
import { FamilyEditor } from '@/components/FamilyEditor';
import { Avatar, Button, Card, EmptyState, Gradient, IconButton, Input, Row, Screen, Stepper, T } from '@/components/ui';
import { Member, useAgenda } from '@/data/agenda';
import { useEngagement } from '@/data/engagement';
import { GOAL_MAX, GOAL_MIN, isComplete, seriesOf, stickerOf, useBoards } from '@/data/gommettes';
import { useSfx } from '@/hooks/useSfx';
import { useT } from '@/i18n';
import { LockBadge, openPremium } from '@/premium/PremiumGate';
import { FEATURE_PITCH, isChildLocked } from '@/premium/features';
import { usePremium } from '@/premium/usePremium';
import { colors, fonts, radius, shadow, space } from '@/theme';

const PER_ROW = 5;
/** fin de routine : la nouvelle gommette se colle un instant après l'arrivée sur l'écran */
const LAND_DELAY = 650;

type Point = { x: number; y: number };
/** gommette que l'enfant vient de gagner en finissant une routine */
type Fresh = { kid: string; routine: string };

export default function Gommettes() {
  const t = useT();
  const { members, setMembers, loaded } = useAgenda();
  const boards = useBoards();
  const { premium, loaded: premiumLoaded } = usePremium();
  const [showFamily, setShowFamily] = useState(false);
  // arrivée depuis une routine terminée (gommette déjà ajoutée) : fêtée une seule fois, à l'ouverture
  const params = useLocalSearchParams<{ gagnant?: string; routine?: string }>();
  const [fresh] = useState<Fresh | null>(() =>
    typeof params.gagnant === 'string' ? { kid: params.gagnant, routine: typeof params.routine === 'string' ? params.routine : '' } : null,
  );
  const scrollRef = useRef<ScrollViewInstance>(null);
  const revealed = useRef(false);
  const kids = members;
  // tout est lu avant d'afficher : pas de tableau vide ni de cadenas qui clignote
  if (!loaded || !boards.loaded || !premiumLoaded) return null;

  // le tableau de l'enfant peut être plus bas (3 enfants et plus) : on le fait venir à l'écran
  const reveal = (y: number) => {
    if (revealed.current) return;
    revealed.current = true;
    if (y > space.md * 2) scrollRef.current?.scrollTo({ y: y - space.md, animated: true });
  };

  return (
    <Screen contentStyle={{ gap: space.md }} scrollRef={scrollRef}>
      {kids.length === 0 ? (
        <>
          <EmptyState
            icon="star"
            title={t({ fr: 'Ajoutez les enfants', es: 'Añade a los niños' })}
            hint={t({ fr: 'Chacun aura son tableau de gommettes.', es: 'Cada uno tendrá su tabla de pegatinas.' })}
          />
          <FamilyEditor members={members} onChange={setMembers} />
        </>
      ) : (
        <>
          {/* version gratuite : les premiers tableaux, puis une invitation au nom de l'enfant */}
          {kids.map((k, i) =>
            isChildLocked(i, premium) ? (
              <LockedBoard key={k.id} kid={k} />
            ) : fresh?.kid === k.id ? (
              <View key={k.id} onLayout={(e) => reveal(e.nativeEvent.layout.y)}>
                <BoardCard kid={k} fresh={fresh} />
              </View>
            ) : (
              <BoardCard key={k.id} kid={k} />
            ),
          )}
          <Button
            title={showFamily ? t({ fr: 'Fermer', es: 'Cerrar' }) : t({ fr: 'Enfants', es: 'Niños' })}
            icon={showFamily ? 'close' : 'people'}
            variant="soft"
            size="sm"
            onPress={() => setShowFamily((s) => !s)}
            style={{ alignSelf: 'center' }}
          />
          {showFamily && <FamilyEditor members={members} onChange={setMembers} />}
        </>
      )}
    </Screen>
  );
}

function BoardCard({ kid, fresh }: { kid: Member; fresh?: Fresh }) {
  const t = useT();
  const boards = useBoards();
  const { boardComplete } = useEngagement();
  const ding = useSfx('ding');
  const [editing, setEditing] = useState(false);
  const b = boards.board(kid.id);
  const full = isComplete(b);
  // case de la gommette gagnée en fin de routine, le temps qu'elle se colle (-1 : aucune)
  const [landing, setLanding] = useState(() => (fresh ? b.stickers.length - 1 : -1));

  const party = () => celebrateBoard({ name: kid.name, series: seriesOf(b), goal: b.goal, reward: b.reward });
  const landed = (at?: Point) => {
    setLanding(-1);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    ding();
    celebrateSticker(at);
    if (full) {
      // un tableau rempli est un bon moment pour demander un avis, au retour sur l'accueil
      boardComplete();
      setTimeout(party, 900);
    }
  };
  const add = (e: GestureResponderEvent) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const completes = b.stickers.length + 1 >= b.goal;
    if (completes) ding();
    boards.addSticker(kid.id);
    // confettis depuis la case touchée ; tableau rempli : la danse des animaux juste après
    celebrateSticker({ x: e.nativeEvent.pageX, y: e.nativeEvent.pageY });
    if (completes) {
      boardComplete();
      setTimeout(party, 900);
    }
  };

  const bravo = t({ fr: `Bravo ${kid.name} !`, es: `¡Bravo, ${kid.name}!` });

  // cases : gommettes collées, puis la prochaine case (« + »), puis les cases vides
  const cells = Array.from({ length: b.goal }, (_, i) => i);
  const rows = Array.from({ length: Math.ceil(b.goal / PER_ROW) }, (_, r) => cells.slice(r * PER_ROW, r * PER_ROW + PER_ROW));

  return (
    <Card style={full && { borderWidth: 2, borderColor: '#FFC2DA' }}>
      {/* tableau rempli : le bandeau du bas dit déjà bravo */}
      {fresh && !full && (
        <Gradient name="gommettes" horizontal style={styles.done}>
          <Ionicons name="trophy" size={24} color={colors.white} />
          <View style={{ flex: 1 }}>
            <Text style={styles.doneTitle}>{bravo}</Text>
            <Text style={styles.doneSub}>
              {fresh.routine
                ? t({
                    fr: `Routine « ${fresh.routine} » terminée : une gommette de plus`,
                    es: `Rutina «${fresh.routine}» terminada: una pegatina más`,
                  })
                : t({ fr: 'Routine terminée : une gommette de plus', es: 'Rutina terminada: una pegatina más' })}
            </Text>
          </View>
        </Gradient>
      )}
      <Row between>
        <Row gap={12} style={{ flex: 1 }}>
          <Avatar name={kid.name} color={kid.color} size={44} />
          <View style={{ flex: 1 }}>
            <T variant="h2" numberOfLines={1}>
              {kid.name}
            </T>
            <Row gap={6}>
              <Text style={styles.count}>
                {b.stickers.length} / {b.goal}
              </Text>
              {b.earned > 0 && (
                <Row gap={3}>
                  <Ionicons name="trophy" size={13} color={colors.warning} />
                  <Text style={[styles.count, { color: colors.warning }]}>{b.earned}</Text>
                </Row>
              )}
            </Row>
          </View>
        </Row>
        <IconButton
          icon={editing ? 'checkmark' : 'options-outline'}
          size={38}
          onPress={() => setEditing((e) => !e)}
          accessibilityLabel={
            editing
              ? t({ fr: 'Terminer les réglages', es: 'Terminar los ajustes' })
              : t({ fr: 'Réglages du tableau', es: 'Ajustes de la tabla' })
          }
        />
      </Row>

      {!editing && b.reward !== '' && (
        <Row gap={8}>
          <Ionicons name="gift" size={16} color={colors.primaryText} />
          <T variant="label" color={colors.primaryText} style={{ flex: 1 }} numberOfLines={1}>
            {b.reward}
          </T>
        </Row>
      )}

      {editing && (
        <View style={{ gap: 10 }}>
          <RewardInput value={b.reward} onCommit={(text) => boards.setReward(kid.id, text)} />
          <Row between>
            <T variant="label">{t({ fr: 'Gommettes à gagner', es: 'Pegatinas para ganar' })}</T>
            <Stepper
              value={b.goal}
              min={Math.max(GOAL_MIN, b.stickers.length)}
              max={GOAL_MAX}
              onChange={(v) => boards.setGoal(kid.id, v)}
              label={t({ fr: 'le nombre de gommettes', es: 'el número de pegatinas' })}
            />
          </Row>
          <Button
            title={t({ fr: 'Retirer une gommette', es: 'Quitar una pegatina' })}
            icon="remove-circle-outline"
            variant="secondary"
            size="sm"
            disabled={b.stickers.length === 0}
            onPress={() => boards.removeSticker(kid.id)}
          />
        </View>
      )}

      <View style={{ gap: 8 }}>
        {rows.map((row, r) => (
          <View key={r} style={styles.row}>
            {row.map((i) => {
              const sid = b.stickers[i];
              if (sid)
                return i === landing ? (
                  <Sticker key={`${i}-${sid}`} id={sid} delay={LAND_DELAY} onLanded={landed} />
                ) : (
                  <Sticker key={`${i}-${sid}`} id={sid} />
                );
              if (i === b.stickers.length)
                return (
                  <Pressable
                    key={i}
                    onPress={add}
                    accessibilityLabel={t({
                      fr: `Coller une gommette pour ${kid.name}`,
                      es: `Pegar una pegatina a ${kid.name}`,
                    })}
                    style={({ pressed }) => [styles.cell, { transform: [{ scale: pressed ? 0.9 : 1 }] }]}
                  >
                    <Gradient name="gommettes" style={styles.slotNext}>
                      <Ionicons name="add" size={26} color={colors.white} />
                    </Gradient>
                  </Pressable>
                );
              return <View key={i} style={[styles.cell, styles.slotEmpty]} />;
            })}
            {Array.from({ length: PER_ROW - row.length }, (_, j) => (
              <View key={`pad-${j}`} style={styles.cell} />
            ))}
          </View>
        ))}
      </View>

      {full && (
        <Gradient name="gommettes" style={styles.done}>
          <Ionicons name="gift" size={26} color={colors.white} />
          <View style={{ flex: 1 }}>
            <Text style={styles.doneTitle}>{bravo}</Text>
            {b.reward !== '' && <Text style={styles.doneSub}>{b.reward}</Text>}
          </View>
          <Pressable
            onPress={party}
            style={styles.dance}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={t({ fr: 'Revoir la danse des animaux', es: 'Ver otra vez el baile de los animales' })}
          >
            <Ionicons name="musical-notes" size={18} color={colors.primaryText} />
          </Pressable>
          <Pressable onPress={() => boards.claim(kid.id)} style={styles.claim} hitSlop={6} accessibilityRole="button">
            <Text style={styles.claimText}>{t({ fr: 'Recommencer', es: 'Reiniciar' })}</Text>
          </Pressable>
        </Gradient>
      )}
    </Card>
  );
}

/**
 * Récompense : texte local, enregistré à la sortie du champ, à la validation ou à la fermeture des réglages
 * (et non à chaque lettre, qui réécrirait tous les tableaux).
 */
function RewardInput({ value, onCommit }: { value: string; onCommit: (text: string) => void }) {
  const t = useT();
  const [text, setText] = useState(value);
  const latest = useRef({ text, value, onCommit });
  useLayoutEffect(() => {
    latest.current = { text, value, onCommit };
  });
  // fermeture des réglages sans quitter le champ : on n'oublie pas la saisie
  useEffect(() => {
    const l = latest;
    return () => {
      const { text: last, value: v, onCommit: commit } = l.current;
      if (last.trim() !== v) commit(last.trim());
    };
  }, []);
  const commit = () => {
    if (text.trim() !== value) onCommit(text.trim());
  };
  return (
    <Input
      placeholder={t({ fr: 'Récompense (ex. sortie au parc)', es: 'Premio (p. ej., ir al parque)' })}
      accessibilityLabel={t({ fr: 'Récompense', es: 'Premio' })}
      value={text}
      onChangeText={setText}
      onBlur={commit}
      onSubmitEditing={commit}
      returnKeyType="done"
    />
  );
}

/** Tableau au-delà de la version gratuite : invitation compacte au nom de l'enfant. */
function LockedBoard({ kid }: { kid: Member }) {
  const t = useT();
  return (
    <Card>
      <Row gap={12}>
        <View>
          <Avatar name={kid.name} color={kid.color} size={44} />
          <LockBadge size={20} style={styles.lock} />
        </View>
        <View style={{ flex: 1 }}>
          <T variant="h2" numberOfLines={1}>
            {kid.name}
          </T>
          <T variant="caption">{t(FEATURE_PITCH.boards)}</T>
        </View>
      </Row>
      <Button
        title={t({ fr: 'Découvrir Tribukit Famille', es: 'Descubrir Tribukit Familia' })}
        icon="sparkles"
        variant="soft"
        size="sm"
        onPress={openPremium}
      />
    </Card>
  );
}

/**
 * Gommette collée : apparaît en rebondissant.
 * Avec `onLanded` (gommette gagnée en fin de routine), elle attend `delay` puis arrive en grand et se plaque
 * sur sa case ; `onLanded` reçoit alors sa position pour lancer les confettis de là.
 */
function Sticker({ id, delay = 0, onLanded }: { id: string; delay?: number; onLanded?: (at?: Point) => void }) {
  const s = stickerOf(id);
  const v = useState(() => new Animated.Value(0))[0];
  const ref = useRef<HostInstance>(null);
  // l'animation ne se joue qu'au montage, même si les props changent ensuite
  const [slap] = useState(() => !!onLanded);
  const [wait] = useState(delay);
  const landedRef = useRef(onLanded);
  useLayoutEffect(() => {
    landedRef.current = onLanded;
  });
  useEffect(() => {
    const anim = Animated.sequence([
      Animated.delay(wait),
      slap
        ? Animated.timing(v, { toValue: 1, duration: 420, easing: Easing.out(Easing.back(1.4)), useNativeDriver: true })
        : Animated.timing(v, { toValue: 1, duration: 380, easing: Easing.out(Easing.back(2.2)), useNativeDriver: true }),
    ]);
    anim.start();
    if (!slap) return () => anim.stop();
    // au moment où elle touche la case
    const t = setTimeout(() => {
      const view = ref.current;
      if (!view) return landedRef.current?.();
      view.measureInWindow((x, y, w, h) => landedRef.current?.(w > 0 ? { x: x + w / 2, y: y + h / 2 } : undefined));
    }, wait + 280);
    return () => {
      anim.stop();
      clearTimeout(t);
    };
  }, [v, wait, slap]);
  return (
    <Animated.View
      ref={ref}
      style={[
        styles.cell,
        styles.sticker,
        { backgroundColor: s.color, opacity: slap ? v.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 1, 1] }) : v },
        {
          transform: slap
            ? [
                { scale: v.interpolate({ inputRange: [0, 1], outputRange: [2.6, 1] }) },
                { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['-40deg', '0deg'] }) },
              ]
            : [
                { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) },
                { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['-25deg', '0deg'] }) },
              ],
        },
      ]}
    >
      <Ionicons name={s.icon} size={24} color={colors.white} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  count: { fontFamily: fonts.extrabold, fontSize: 13, color: colors.muted, fontVariant: ['tabular-nums'] },
  row: { flexDirection: 'row', gap: 8 },
  cell: { flex: 1, aspectRatio: 1, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  sticker: { ...shadow.card, borderWidth: 3, borderColor: colors.white },
  slotNext: { width: '100%', height: '100%', borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  slotEmpty: { borderWidth: 2, borderStyle: 'dashed', borderColor: colors.border, backgroundColor: colors.surfaceAlt },
  done: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radius.md },
  doneTitle: { fontFamily: fonts.black, fontSize: 17, color: colors.white },
  doneSub: { fontFamily: fonts.bold, fontSize: 13, color: 'rgba(255,255,255,0.92)' },
  claim: { backgroundColor: colors.white, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 8 },
  dance: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  claimText: { fontFamily: fonts.extrabold, fontSize: 13, color: colors.primaryText },
  lock: { position: 'absolute', right: -4, bottom: -4, borderWidth: 2, borderColor: colors.surface },
});
