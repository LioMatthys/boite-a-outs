import { Ionicons } from '@expo/vector-icons';
import { Href, router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, Gradient, IconBadge, IconName, Row, T } from '@/components/ui';
import { DAYS, MONTHS, eventsOn, useAgenda, weekdayIndex } from '@/data/agenda';
import { GAMES } from '@/data/games';
import { useToday } from '@/hooks/useToday';
import { LockBadge, openPremium } from '@/premium/PremiumGate';
import { isGameLocked } from '@/premium/features';
import { usePremium } from '@/premium/usePremium';
import { GradientName, colors, fonts, radius, shadow, space } from '@/theme';

const DAILY: { title: string; icon: IconName; gradient: GradientName; href: Href }[] = [
  { title: 'Routines', icon: 'checkmark-done', gradient: 'routines', href: '/routines' },
  { title: 'Gommettes', icon: 'star', gradient: 'gommettes', href: '/gommettes' },
  { title: 'Sablier', icon: 'hourglass', gradient: 'sablier', href: '/sablier' },
  { title: 'Dés & tirage', icon: 'dice', gradient: 'des', href: '/jeux/des' },
];
const GAME_LIST = GAMES.filter((g) => g.id !== 'des');
const GAMES_PER_ROW = 3;

function Tile({
  title,
  icon,
  gradient,
  href,
}: {
  title: string;
  icon: IconName;
  gradient: GradientName;
  href: Href;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={() => router.push(href)}
      style={({ pressed }) => [
        { flex: 1, borderRadius: radius.lg, transform: [{ scale: pressed ? 0.97 : 1 }] },
        shadow.raised,
      ]}
    >
      <Gradient name={gradient} style={styles.tile}>
        <View style={[styles.bubble, { width: 110, height: 110, top: -30, right: -30 }]} />
        <View style={styles.tileIcon}>
          <Ionicons name={icon} size={24} color={colors.white} />
        </View>
        {/* deux lignes possibles (« Dés & tirage » sur petit écran ou grande police) */}
        <Text style={[styles.tileTitle, styles.tileTitleWrap]} numberOfLines={2}>
          {title}
        </Text>
      </Gradient>
    </Pressable>
  );
}

export default function Home() {
  const insets = useSafeAreaInsets();
  const { events, members, loaded } = useAgenda();
  const premium = usePremium();
  const now = useToday();
  const today = eventsOn(events, now);
  const dateLabel = `${DAYS[weekdayIndex(now)]} ${now.getDate()} ${MONTHS[now.getMonth()]}`;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingBottom: space.xl }}>
      {/* ---------- en-tête ---------- */}
      <Gradient name="brand" style={[styles.hero, { paddingTop: insets.top + 24 }]}>
        <View style={[styles.bubble, { width: 220, height: 220, top: -70, right: -60 }]} />
        <View style={[styles.bubble, { width: 120, height: 120, top: 90, right: 60, opacity: 0.08 }]} />
        <View style={styles.heroRow}>
          <Text style={styles.heroTitle}>{dateLabel}</Text>
          <Pressable
            onPress={() => router.push('/reglages')}
            hitSlop={10}
            accessibilityLabel="Réglages et sauvegarde"
            style={({ pressed }) => [styles.heroBtn, { opacity: pressed ? 0.7 : 1 }]}
          >
            <Ionicons name="settings-outline" size={20} color={colors.white} />
          </Pressable>
        </View>
      </Gradient>

      <View style={{ paddingHorizontal: space.md, marginTop: -44, gap: space.lg }}>
        {/* ---------- aujourd'hui (ouvre l'agenda) ---------- */}
        <Pressable onPress={() => router.push('/agenda')} accessibilityRole="button" accessibilityHint="Ouvre l’agenda">
          <Card style={shadow.float}>
            <Row between>
              <Row gap={10}>
                <IconBadge icon="today" gradient="agenda" size={36} />
                <T variant="h2">Aujourd’hui</T>
              </Row>
              <Ionicons name="chevron-forward" size={20} color={colors.muted} />
            </Row>
            {!loaded ? (
              // agenda pas encore lu : pas de « Rien de prévu » trompeur
              <View style={{ height: 22 }} />
            ) : today.length === 0 ? (
              <T variant="body">Rien de prévu</T>
            ) : (
              <View style={{ gap: 10 }}>
                {today.slice(0, 3).map((e) => {
                  const who = members.filter((m) => e.memberIds.includes(m.id));
                  return (
                    <Row key={e.id} gap={12}>
                      <Text style={styles.time}>{e.time ?? 'Journée'}</Text>
                      <View style={[styles.bar, { backgroundColor: who[0]?.color ?? colors.primary }]} />
                      <T variant="h3" style={{ flex: 1 }} numberOfLines={1}>
                        {e.title}
                      </T>
                    </Row>
                  );
                })}
                {today.length > 3 && <T variant="caption">+ {today.length - 3}</T>}
              </View>
            )}
          </Card>
        </Pressable>

        {/* ---------- outils du quotidien ---------- */}
        <View style={{ gap: space.md }}>
          {[DAILY.slice(0, 2), DAILY.slice(2)].map((row, r) => (
            <Row key={r} gap={space.md} style={{ alignItems: 'stretch' }}>
              {row.map((d) => (
                <Tile key={d.title} {...d} />
              ))}
            </Row>
          ))}
        </View>

        {/* ---------- jeux : une carte qui les regroupe, comme « Aujourd'hui » ---------- */}
        <Card>
          <Row gap={10}>
            <IconBadge icon="game-controller" gradient="brand" size={36} />
            <T variant="h2">Jeux</T>
          </Row>
          {Array.from({ length: Math.ceil(GAME_LIST.length / GAMES_PER_ROW) }, (_, r) => {
            const row = GAME_LIST.slice(r * GAMES_PER_ROW, (r + 1) * GAMES_PER_ROW);
            return (
              <Row key={r} gap={6}>
                {row.map((g) => {
                  // un jeu verrouillé s'ouvre quand même : il affiche sa propre invitation
                  const locked = premium.loaded && isGameLocked(g.id, premium.premium);
                  return (
                    <Pressable
                      key={g.id}
                      accessibilityRole="button"
                      accessibilityLabel={locked ? `${g.title}, réservé à Tribukit Famille` : g.title}
                      onPress={() => router.push(g.href)}
                      style={({ pressed }) => [styles.game, pressed && { backgroundColor: colors.surfaceAlt }]}
                    >
                      <View>
                        <IconBadge icon={g.icon} gradient={g.gradient} size={54} />
                        {locked && <LockBadge size={22} style={styles.gameLock} />}
                      </View>
                      <T variant="label" center numberOfLines={1} adjustsFontSizeToFit>
                        {g.title}
                      </T>
                    </Pressable>
                  );
                })}
                {Array.from({ length: GAMES_PER_ROW - row.length }, (_, j) => (
                  <View key={`pad-${j}`} style={{ flex: 1 }} />
                ))}
              </Row>
            );
          })}
        </Card>

        {/* ---------- Tribukit Famille : encart discret, masqué une fois débloqué ---------- */}
        {premium.loaded && !premium.premium && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tribukit Famille : tout débloquer"
            onPress={openPremium}
            style={({ pressed }) => [styles.premium, pressed && { backgroundColor: colors.surfacePressed }]}
          >
            <IconBadge icon="sparkles" gradient="brand" size={36} />
            <View style={{ flex: 1 }}>
              <T variant="h3">Tribukit Famille</T>
              <T variant="caption">Tous les jeux, routines et gommettes sans limite. Un seul paiement.</T>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </Pressable>
        )}

        {/* ---------- veilleuse ---------- */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Veilleuse"
          onPress={() => router.push('/veilleuse')}
          style={({ pressed }) => [{ borderRadius: radius.lg, transform: [{ scale: pressed ? 0.98 : 1 }] }, shadow.float]}
        >
          <Gradient name="night" style={styles.night}>
            {[[18, 22], [70, 14], [120, 40], [230, 18], [280, 52], [40, 70], [190, 76]].map(([l, t], i) => (
              <View key={i} style={[styles.star, { left: l, top: t, opacity: 0.35 + (i % 3) * 0.2 }]} />
            ))}
            <Gradient name="veilleuse" style={styles.moon}>
              <Ionicons name="moon" size={26} color={colors.white} />
            </Gradient>
            <Text style={[styles.tileTitle, { flex: 1 }]}>Veilleuse</Text>
            <View style={styles.play}>
              <Ionicons name="play" size={18} color="#2A1A47" />
            </View>
          </Gradient>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingHorizontal: space.lg,
    paddingBottom: 72,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: 'hidden',
  },
  bubble: { position: 'absolute', borderRadius: 999, backgroundColor: colors.white, opacity: 0.12 },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroTitle: { flex: 1, fontFamily: fonts.black, fontSize: 30, color: colors.white, letterSpacing: -0.5 },
  heroBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  time: { width: 58, fontFamily: fonts.extrabold, fontSize: 14, color: colors.muted, fontVariant: ['tabular-nums'] },
  bar: { width: 4, height: 22, borderRadius: 2 },
  tile: {
    flex: 1,
    minHeight: 130,
    borderRadius: radius.lg,
    padding: space.md,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  tileIcon: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  game: { flex: 1, alignItems: 'center', gap: 8, paddingVertical: 10, paddingHorizontal: 4, borderRadius: radius.md },
  gameLock: { position: 'absolute', top: -6, right: -8, borderWidth: 2, borderColor: colors.surface },
  tileTitle: { fontFamily: fonts.black, fontSize: 20, color: colors.white },
  tileTitleWrap: { lineHeight: 24, marginTop: space.sm },
  premium: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  night: {
    borderRadius: radius.lg,
    padding: space.md,
    paddingVertical: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    overflow: 'hidden',
  },
  star: { position: 'absolute', width: 3, height: 3, borderRadius: 2, backgroundColor: '#FFF3D6' },
  moon: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  play: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFE3B8',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
