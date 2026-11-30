import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Animated, Easing, GestureResponderEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { celebrateBoard, celebrateSticker } from '@/components/Celebration';
import { FamilyEditor } from '@/components/FamilyEditor';
import { Avatar, Button, Card, EmptyState, Gradient, IconButton, Input, Row, Screen, Stepper, T } from '@/components/ui';
import { FAMILY_ID, Member, useAgenda } from '@/data/agenda';
import { GOAL_MAX, GOAL_MIN, isComplete, seriesOf, stickerOf, useBoards } from '@/data/gommettes';
import { useSfx } from '@/hooks/useSfx';
import { LockBadge, openPremium } from '@/premium/PremiumGate';
import { FEATURE_PITCH, isBoardLocked } from '@/premium/features';
import { usePremium } from '@/premium/usePremium';
import { colors, fonts, radius, shadow, space } from '@/theme';

const PER_ROW = 5;

export default function Gommettes() {
  const { members, setMembers, loaded } = useAgenda();
  const boards = useBoards();
  const { premium, loaded: premiumLoaded } = usePremium();
  const [showFamily, setShowFamily] = useState(false);
  const kids = members.filter((m) => m.id !== FAMILY_ID);
  // tout est lu avant d'afficher : pas de tableau vide ni de cadenas qui clignote
  if (!loaded || !boards.loaded || !premiumLoaded) return null;

  return (
    <Screen contentStyle={{ gap: space.md }}>
      {kids.length === 0 ? (
        <>
          <EmptyState icon="star" title="Ajoutez les enfants" hint="Chacun aura son tableau de gommettes." />
          <FamilyEditor members={members} onChange={setMembers} />
        </>
      ) : (
        <>
          {/* version gratuite : les premiers tableaux, puis une invitation au nom de l'enfant */}
          {kids.map((k, i) =>
            isBoardLocked(i, premium) ? <LockedBoard key={k.id} kid={k} /> : <BoardCard key={k.id} kid={k} />,
          )}
          <Button
            title={showFamily ? 'Fermer' : 'Famille'}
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

function BoardCard({ kid }: { kid: Member }) {
  const boards = useBoards();
  const ding = useSfx('ding');
  const [editing, setEditing] = useState(false);
  const b = boards.board(kid.id);
  const full = isComplete(b);

  const party = () => celebrateBoard({ name: kid.name, series: seriesOf(b), goal: b.goal, reward: b.reward });
  const add = (e: GestureResponderEvent) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const completes = b.stickers.length + 1 >= b.goal;
    if (completes) ding();
    boards.addSticker(kid.id);
    // confettis depuis la case touchée ; tableau rempli : la danse des animaux juste après
    celebrateSticker({ x: e.nativeEvent.pageX, y: e.nativeEvent.pageY });
    if (completes) setTimeout(party, 900);
  };

  // cases : gommettes collées, puis la prochaine case (« + »), puis les cases vides
  const cells = Array.from({ length: b.goal }, (_, i) => i);
  const rows = Array.from({ length: Math.ceil(b.goal / PER_ROW) }, (_, r) => cells.slice(r * PER_ROW, r * PER_ROW + PER_ROW));

  return (
    <Card style={full && { borderWidth: 2, borderColor: '#FFC2DA' }}>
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
          accessibilityLabel={editing ? 'Terminer les réglages' : 'Réglages du tableau'}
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
          <RewardInput value={b.reward} onCommit={(t) => boards.setReward(kid.id, t)} />
          <Row between>
            <T variant="label">Gommettes à gagner</T>
            <Stepper
              value={b.goal}
              min={Math.max(GOAL_MIN, b.stickers.length)}
              max={GOAL_MAX}
              onChange={(v) => boards.setGoal(kid.id, v)}
              label="le nombre de gommettes"
            />
          </Row>
          <Button
            title="Retirer une gommette"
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
              if (sid) return <Sticker key={`${i}-${sid}`} id={sid} />;
              if (i === b.stickers.length)
                return (
                  <Pressable
                    key={i}
                    onPress={add}
                    accessibilityLabel={`Coller une gommette pour ${kid.name}`}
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
            <Text style={styles.doneTitle}>Bravo {kid.name} !</Text>
            {b.reward !== '' && <Text style={styles.doneSub}>{b.reward}</Text>}
          </View>
          <Pressable
            onPress={party}
            style={styles.dance}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel="Revoir la danse des animaux"
          >
            <Ionicons name="musical-notes" size={18} color={colors.primaryText} />
          </Pressable>
          <Pressable onPress={() => boards.claim(kid.id)} style={styles.claim} hitSlop={6} accessibilityRole="button">
            <Text style={styles.claimText}>Recommencer</Text>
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
  const [text, setText] = useState(value);
  const latest = useRef({ text, value, onCommit });
  useLayoutEffect(() => {
    latest.current = { text, value, onCommit };
  });
  // fermeture des réglages sans quitter le champ : on n'oublie pas la saisie
  useEffect(() => {
    const l = latest;
    return () => {
      const { text: t, value: v, onCommit: commit } = l.current;
      if (t.trim() !== v) commit(t.trim());
    };
  }, []);
  const commit = () => {
    if (text.trim() !== value) onCommit(text.trim());
  };
  return (
    <Input
      placeholder="Récompense (ex. sortie au parc)"
      accessibilityLabel="Récompense"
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
          <T variant="caption">{FEATURE_PITCH.boards}</T>
        </View>
      </Row>
      <Button title="Découvrir Tribukit Famille" icon="sparkles" variant="soft" size="sm" onPress={openPremium} />
    </Card>
  );
}

/** Gommette collée : apparaît en rebondissant. */
function Sticker({ id }: { id: string }) {
  const s = stickerOf(id);
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    const anim = Animated.timing(v, { toValue: 1, duration: 380, easing: Easing.out(Easing.back(2.2)), useNativeDriver: true });
    anim.start();
    return () => anim.stop();
  }, [v]);
  return (
    <Animated.View
      style={[
        styles.cell,
        styles.sticker,
        { backgroundColor: s.color, opacity: v },
        {
          transform: [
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
