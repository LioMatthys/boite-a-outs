import { Ionicons } from '@expo/vector-icons';
import { Href, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, Gradient, IconBadge, IconButton, IconName, Row, T } from '@/components/ui';
import { Member, dayLabel, eventsOn, useAgenda } from '@/data/agenda';
import { firstStepRoutineId, showFirstStep, useEngagement } from '@/data/engagement';
import { GAMES, isGameInSeason } from '@/data/games';
import { useRoutines } from '@/data/routines';
import { useReviewPrompt } from '@/hooks/useReviewPrompt';
import { useToday } from '@/hooks/useToday';
import { L, useLang, useT } from '@/i18n';
import { LockBadge, openPremium } from '@/premium/PremiumGate';
import { isGameLocked, isRoutineLocked } from '@/premium/features';
import { usePremium } from '@/premium/usePremium';
import { GradientName, colors, fonts, radius, shadow, space } from '@/theme';

const DAILY: { title: L; icon: IconName; gradient: GradientName; href: Href }[] = [
  { title: { fr: 'Routines', es: 'Rutinas' }, icon: 'checkmark-done', gradient: 'routines', href: '/routines' },
  { title: { fr: 'Gommettes', es: 'Pegatinas' }, icon: 'star', gradient: 'gommettes', href: '/gommettes' },
  { title: { fr: 'Sablier', es: 'Reloj de arena' }, icon: 'hourglass', gradient: 'sablier', href: '/sablier' },
  { title: { fr: 'Dés & tirage', es: 'Dados y sorteo' }, icon: 'dice', gradient: 'des', href: '/jeux/des' },
];
/** Dés & tirage est déjà parmi les tuiles du quotidien. */
const GAME_LIST = GAMES.filter((g) => g.id !== 'des');
/**
 * Jeux sur deux rangées (3 puis 2, centrés ; 3 et 3 avec le calendrier de l'Avent en décembre) :
 * des icônes plus grandes qu'en une seule rangée.
 */
const GAMES_PER_ROW = 3;
const GAME_ROWS = Math.ceil(GAME_LIST.length / GAMES_PER_ROW);
/** Événements du jour affichés sur l'accueil (les suivants : « + N ») */
const TODAY_MAX = 2;
/** Hauteur fixe de la veilleuse. */
const NIGHT_HEIGHT = 124;
/** Hauteur minimale d'une tuile du quotidien. */
const TILE_MIN = 60;
/** À partir de cette hauteur, la tuile passe en grand format (picto en haut, nom en bas). */
const TILE_TALL = 96;
/**
 * Icônes des jeux : leur carte reçoit deux fois plus de place libre que les tuiles,
 * et les icônes grandissent avec elle, dans ces limites (et la largeur des cases).
 */
const GAME_ICON_MIN = 52;
const GAME_ICON_MAX = 80;
/** Hauteurs fixes de la carte des jeux : marges + titre « Jeux » + espaces ; et d'une case hors icône. */
const GAMES_CHROME = 12 * 2 + 18 + 10 * GAME_ROWS;
const GAME_CELL_CHROME = 4 + 6 + 17 + 4;
const gamesHeight = (icon: number) => GAMES_CHROME + GAME_ROWS * (icon + GAME_CELL_CHROME);
/** Marges horizontales autour des cases de jeux : page, carte, espaces entre cases. */
const GAMES_SIDE = space.md * 2 + 8 * 2 + 4 * (GAMES_PER_ROW - 1);
/** Étoiles de la veilleuse, en % de la carte (elle s'agrandit avec l'écran). */
const STARS = [
  [6, 14], [18, 62], [27, 22], [38, 80], [46, 10], [55, 48], [63, 18],
  [72, 70], [80, 30], [88, 84], [93, 12], [12, 88], [34, 44], [60, 88],
];

/**
 * Tuile du quotidien. Compacte (picto et nom sur une ligne) quand la place manque ;
 * en grand format (picto en haut, nom en bas) quand l'écran laisse de la hauteur.
 */
function Tile({
  title,
  icon,
  gradient,
  href,
  tall,
}: {
  title: string;
  icon: IconName;
  gradient: GradientName;
  href: Href;
  tall: boolean;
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
      <Gradient name={gradient} style={[styles.tile, tall && styles.tileTall]}>
        <View style={[styles.bubble, { width: 100, height: 100, top: -32, right: -26 }]} />
        <View style={[styles.tileIcon, tall && styles.tileIconTall]}>
          <Ionicons name={icon} size={tall ? 24 : 20} color={colors.white} />
        </View>
        {/* 0.6 : les noms espagnols (« Reloj de arena ») sont plus longs que les français */}
        <Text
          style={[styles.tileTitle, tall && styles.tileTitleTall]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.6}
        >
          {title}
        </Text>
      </Gradient>
    </Pressable>
  );
}

/**
 * Premier pas, tant qu'aucune routine n'a été menée au bout : lancer celle du matin (ou du soir),
 * gommette à la clé. C'est le cœur de l'app ; le reste se découvre ensuite. Un seul enfant : sa routine
 * s'ouvre directement ; plusieurs : on choisit d'abord l'enfant, chacun a les siennes.
 */
function FirstStep({ kids, now }: { kids: Member[]; now: Date }) {
  const t = useT();
  const { engagement, loaded, hideFirstStep } = useEngagement();
  const { routinesOf, loaded: routinesLoaded } = useRoutines();
  const { premium, loaded: premiumLoaded } = usePremium();
  if (!loaded || !routinesLoaded || !premiumLoaded || !showFirstStep(engagement)) return null;
  const ready = kids
    .flatMap((k, child) => routinesOf(k.id).filter((_, i) => !isRoutineLocked(child, i, premium)))
    .filter((r) => r.steps.length > 0);
  const routine = ready.find((r) => r.id === firstStepRoutineId(now)) ?? ready[0];
  if (!routine) return null;
  const only = kids.length === 1 ? kids[0] : null;
  const start = () =>
    only
      ? router.push({ pathname: '/routines/run', params: { enfant: only.id, id: routine.id } })
      : router.push('/routines');
  return (
    <Pressable
      onPress={start}
      accessibilityRole="button"
      accessibilityHint={
        only ? t({ fr: 'Lance la routine', es: 'Empieza la rutina' }) : t({ fr: 'Ouvre les routines', es: 'Abre las rutinas' })
      }
    >
      <Card style={[shadow.raised, styles.firstStep]}>
        <Row gap={12}>
          <IconBadge icon={routine.icon} gradient={routine.gradient} size={44} />
          <View style={{ flex: 1, gap: 2 }}>
            <T variant="h3">{t({ fr: 'Premier pas', es: 'Primer paso' })}</T>
            <T variant="caption" numberOfLines={3}>
              {only
                ? t({
                    fr: `Lancez la routine « ${routine.title} » avec ${only.name} : une gommette à la fin !`,
                    es: `Empieza la rutina «${routine.title}» con ${only.name}: ¡pegatina al final!`,
                  })
                : t({
                    fr: 'Choisissez un enfant et lancez sa routine : une gommette à la fin !',
                    es: 'Elige a un peque y empieza su rutina: ¡pegatina al final!',
                  })}
            </T>
          </View>
          <IconButton
            icon="close"
            size={32}
            onPress={hideFirstStep}
            accessibilityLabel={t({ fr: 'Masquer ce conseil', es: 'Ocultar este consejo' })}
          />
        </Row>
      </Card>
    </Pressable>
  );
}

/**
 * Accueil : tout tient sur un écran de téléphone, sans défiler.
 * La place libre se partage entre les tuiles du quotidien et la carte des jeux (icônes plus grandes) ;
 * sur un très petit écran (ou avec une très grande police), la page défile au lieu de tasser les éléments.
 */
export default function Home() {
  const insets = useSafeAreaInsets();
  const { events, members, loaded } = useAgenda();
  const premium = usePremium();
  const t = useT();
  const lang = useLang();
  const now = useToday();
  const today = eventsOn(events, now);
  const dateLabel = dayLabel(now, lang);
  const games = GAME_LIST.filter((g) => isGameInSeason(g.id, now));
  const { width } = useWindowDimensions();
  // cases de jeux : 3 par rangée ; icônes à la taille de la hauteur donnée à la carte, sans dépasser la case
  const gameCell = (width - GAMES_SIDE) / GAMES_PER_ROW;
  const iconMax = Math.min(GAME_ICON_MAX, Math.floor(gameCell - 16));
  const [gamesH, setGamesH] = useState(0);
  const gameIcon = Math.round(
    Math.max(GAME_ICON_MIN, Math.min(iconMax, (gamesH - GAMES_CHROME) / GAME_ROWS - GAME_CELL_CHROME)),
  );
  // hauteur donnée aux tuiles par la place libre : grand format si elles sont assez hautes
  const [tilesH, setTilesH] = useState(0);
  const tall = (tilesH - (space.md - 4)) / 2 >= TILE_TALL;
  // avis Google Play demandé au retour ici, après un bon moment (routine finie, tableau rempli)
  useReviewPrompt();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ flexGrow: 1, paddingBottom: insets.bottom + space.md }}
      showsVerticalScrollIndicator={false}
      overScrollMode="never"
    >
      {/* ---------- en-tête ---------- */}
      <Gradient name="brand" style={[styles.hero, { paddingTop: insets.top + 14 }]}>
        <View style={[styles.bubble, { width: 200, height: 200, top: -70, right: -60 }]} />
        <View style={[styles.bubble, { width: 100, height: 100, top: 60, right: 70, opacity: 0.08 }]} />
        <View style={styles.heroRow}>
          <Text style={styles.heroTitle} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
            {dateLabel}
          </Text>
          <Pressable
            onPress={() => router.push('/reglages')}
            hitSlop={10}
            accessibilityLabel={t({ fr: 'Réglages et sauvegarde', es: 'Ajustes y copia de seguridad' })}
            style={({ pressed }) => [styles.heroBtn, { opacity: pressed ? 0.7 : 1 }]}
          >
            <Ionicons name="settings-outline" size={20} color={colors.white} />
          </Pressable>
        </View>
      </Gradient>

      <View style={styles.body}>
        {/* ---------- aujourd'hui (ouvre l'agenda) ---------- */}
        <Pressable
          onPress={() => router.push('/agenda')}
          accessibilityRole="button"
          accessibilityHint={t({ fr: 'Ouvre l’agenda', es: 'Abre la agenda' })}
        >
          <Card style={[shadow.float, styles.today]}>
            <Row between>
              <Row gap={10} style={{ flex: 1 }}>
                <IconBadge icon="today" gradient="agenda" size={32} />
                <T variant="h2">{t({ fr: 'Aujourd’hui', es: 'Hoy' })}</T>
                {/* agenda pas encore lu : pas de « Rien de prévu » trompeur */}
                {loaded && today.length === 0 && (
                  <T variant="caption" style={{ flex: 1, textAlign: 'right' }} numberOfLines={1}>
                    {t({ fr: 'Rien de prévu', es: 'Nada previsto' })}
                  </T>
                )}
              </Row>
              <Ionicons name="chevron-forward" size={20} color={colors.muted} />
            </Row>
            {loaded && today.length > 0 && (
              <View style={{ gap: 6 }}>
                {today.slice(0, TODAY_MAX).map((e) => {
                  const who = members.filter((m) => e.memberIds.includes(m.id));
                  return (
                    <Row key={e.id} gap={12}>
                      {/* une ligne : « Todo el día » est plus long que « Journée » */}
                      <Text style={styles.time} numberOfLines={1} adjustsFontSizeToFit>
                        {e.time ?? t({ fr: 'Journée', es: 'Todo el día' })}
                      </Text>
                      <View style={[styles.bar, { backgroundColor: who[0]?.color ?? colors.primary }]} />
                      <T variant="h3" style={{ flex: 1 }} numberOfLines={1}>
                        {e.title}
                      </T>
                    </Row>
                  );
                })}
                {today.length > TODAY_MAX && <T variant="caption">+ {today.length - TODAY_MAX}</T>}
              </View>
            )}
          </Card>
        </Pressable>

        {/* ---------- premier pas (disparaît après la première routine finie) ---------- */}
        <FirstStep kids={members} now={now} />

        {/* ---------- outils du quotidien : une part de la place libre (les jeux en ont deux) ---------- */}
        <View style={styles.tiles} onLayout={(e) => setTilesH(Math.round(e.nativeEvent.layout.height))}>
          {[DAILY.slice(0, 2), DAILY.slice(2)].map((row, r) => (
            <Row key={r} gap={space.md - 4} style={{ flex: 1, alignItems: 'stretch' }}>
              {row.map((d) => (
                <Tile key={d.gradient} {...d} title={t(d.title)} tall={tall} />
              ))}
            </Row>
          ))}
        </View>

        {/* ---------- jeux : 2 rangées, la plus grande part de la place libre ; lien discret vers Tribukit Famille ---------- */}
        <View
          style={{ flex: 2, minHeight: gamesHeight(GAME_ICON_MIN), maxHeight: gamesHeight(iconMax) }}
          onLayout={(e) => setGamesH(Math.round(e.nativeEvent.layout.height))}
        >
          <Card style={styles.games}>
            <Row between>
              <T variant="overline">{t({ fr: 'Jeux', es: 'Juegos' })}</T>
              {premium.loaded && !premium.premium && (
                <Pressable
                  onPress={openPremium}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel={t({ fr: 'Tribukit Famille : tout débloquer', es: 'Tribukit Familia: desbloquear todo' })}
                >
                  <Row gap={4}>
                    <Ionicons name="sparkles" size={14} color={colors.primaryText} />
                    <T variant="label" color={colors.primaryText}>
                      {t({ fr: 'Tout débloquer', es: 'Desbloquear todo' })}
                    </T>
                    <Ionicons name="chevron-forward" size={14} color={colors.primaryText} />
                  </Row>
                </Pressable>
              )}
            </Row>
            {Array.from({ length: GAME_ROWS }, (_, r) => {
              const row = games.slice(r * GAMES_PER_ROW, (r + 1) * GAMES_PER_ROW);
              return (
                <Row key={r} gap={4} style={{ alignItems: 'flex-start', justifyContent: 'center' }}>
                  {row.map((g) => {
                    // un jeu verrouillé s'ouvre quand même : il affiche sa propre invitation
                    const locked = premium.loaded && isGameLocked(g.id, premium.premium);
                    const title = t(g.title);
                    return (
                      <Pressable
                        key={g.id}
                        accessibilityRole="button"
                        accessibilityLabel={
                          locked
                            ? t({ fr: `${title}, réservé à Tribukit Famille`, es: `${title}, reservado a Tribukit Familia` })
                            : title
                        }
                        onPress={() => router.push(g.href)}
                        style={({ pressed }) => [
                          styles.game,
                          { width: gameCell },
                          pressed && { backgroundColor: colors.surfaceAlt },
                        ]}
                      >
                        <View>
                          <IconBadge icon={g.icon} gradient={g.gradient} size={gameIcon} />
                          {locked && <LockBadge size={24} style={styles.gameLock} />}
                        </View>
                        <Text style={styles.gameTitle} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
                          {t(g.short ?? g.title)}
                        </Text>
                      </Pressable>
                    );
                  })}
                </Row>
              );
            })}
          </Card>
        </View>

        {/* ---------- veilleuse : grande carte de hauteur fixe ---------- */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t({ fr: 'Veilleuse', es: 'Luz quitamiedos' })}
          onPress={() => router.push('/veilleuse')}
          style={({ pressed }) => [styles.nightPress, { transform: [{ scale: pressed ? 0.98 : 1 }] }, shadow.float]}
        >
          <Gradient name="night" style={styles.night}>
            {STARS.map(([l, t], i) => (
              <View
                key={i}
                style={[
                  styles.star,
                  { left: `${l}%`, top: `${t}%`, opacity: 0.35 + (i % 3) * 0.2 },
                  i % 4 === 0 && { width: 4, height: 4 },
                ]}
              />
            ))}
            <View style={[styles.bubble, { width: 160, height: 160, bottom: -70, right: -40, opacity: 0.06 }]} />
            <Gradient name="veilleuse" style={styles.moon}>
              <Ionicons name="moon" size={28} color={colors.white} />
            </Gradient>
            <View style={{ flex: 1, gap: 2 }}>
              {/* une ligne : « Luz quitamiedos » est plus long que « Veilleuse » */}
              <Text style={styles.nightTitle} numberOfLines={1} adjustsFontSizeToFit>
                {t({ fr: 'Veilleuse', es: 'Luz quitamiedos' })}
              </Text>
              <Text style={styles.nightSub} numberOfLines={2}>
                {t({
                  fr: 'Berceuses, lumière douce et feu vert du réveil',
                  es: 'Nanas, luz suave y luz verde del despertar',
                })}
              </Text>
            </View>
            <View style={styles.play}>
              <Ionicons name="play" size={22} color="#2A1A47" style={{ marginLeft: 2 }} />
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
    paddingBottom: 54,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
  },
  bubble: { position: 'absolute', borderRadius: 999, backgroundColor: colors.white, opacity: 0.12 },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroTitle: { flex: 1, fontFamily: fonts.black, fontSize: 28, color: colors.white, letterSpacing: -0.5 },
  heroBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, paddingHorizontal: space.md, marginTop: -40, gap: space.md - 4 },
  today: { paddingVertical: 12, gap: 10 },
  firstStep: { paddingVertical: 12, paddingRight: 10, borderWidth: 2, borderColor: colors.border },
  time: { width: 58, fontFamily: fonts.extrabold, fontSize: 14, color: colors.muted, fontVariant: ['tabular-nums'] },
  bar: { width: 4, height: 20, borderRadius: 2 },
  // les tuiles prennent la place libre : pas de vide en bas de l'écran
  tiles: { flex: 1, minHeight: TILE_MIN * 2 + space.md - 4, gap: space.md - 4 },
  tile: {
    flex: 1,
    minHeight: TILE_MIN,
    borderRadius: radius.lg,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    overflow: 'hidden',
  },
  tileTall: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    padding: 14,
  },
  tileIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileIconTall: { width: 44, height: 44, borderRadius: 15 },
  tileTitle: { flex: 1, fontFamily: fonts.black, fontSize: 17, color: colors.white },
  tileTitleTall: { flex: 0, alignSelf: 'stretch', fontSize: 19 },
  games: { flex: 1, paddingVertical: 12, paddingHorizontal: 8, gap: 10 },
  game: { alignItems: 'center', gap: 6, paddingVertical: 4, paddingHorizontal: 4, borderRadius: radius.md },
  gameTitle: {
    alignSelf: 'stretch',
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 17,
    color: colors.text,
    textAlign: 'center',
  },
  gameLock: { position: 'absolute', top: -6, right: -8, borderWidth: 2, borderColor: colors.surface },
  nightPress: { height: NIGHT_HEIGHT, borderRadius: radius.xl },
  night: {
    flex: 1,
    borderRadius: radius.xl,
    paddingHorizontal: space.lg - 4,
    paddingVertical: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    overflow: 'hidden',
  },
  star: { position: 'absolute', width: 3, height: 3, borderRadius: 2, backgroundColor: '#FFF3D6' },
  moon: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  nightTitle: { fontFamily: fonts.black, fontSize: 24, color: colors.white },
  nightSub: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 17, color: 'rgba(255,255,255,0.78)' },
  play: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFE3B8',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
