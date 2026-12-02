import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, HostInstance, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { celebrateSticker } from '@/components/Celebration';
import { Button, EmptyState, Gradient, Screen, T } from '@/components/ui';
import {
  ADVENT_EMPTY,
  ADVENT_GIFTS,
  AdventState,
  CHRISTMAS,
  TREE,
  adventDay,
  adventHeadline,
  missedDoors,
  openDoor,
  openedDays,
} from '@/data/avent';
import { useSfx } from '@/hooks/useSfx';
import { useToday } from '@/hooks/useToday';
import { useLang, useT } from '@/i18n';
import { useStoredState } from '@/storage/useStoredState';
import { GradientName, colors, fonts, radius, shadow, space } from '@/theme';

/** Espace entre les cases. */
const GAP = 6;
/** Taille de l'étoile et hauteur du tronc, en tailles de case. */
const STAR = 1.4;
const TRUNK = 0.6;
/** Plus petite case acceptée : en dessous, l'écran défile plutôt que de rapetisser les cases. */
const MIN_DOOR = 40;
/** Rangée la plus large du sapin. */
const WIDEST = Math.max(...TREE.map((row) => row.length));
/** Retournement d'une case (ms) : l'objet apparaît à mi-course. */
const FLIP_MS = 360;
/** Après l'ouverture, la fiche de l'objet attend un peu : le temps de voir la case et les confettis. */
const CARD_DELAY = 900;
/** Durée d'affichage du message « Patience ! » (ms). */
const HINT_MS = 2600;
const STAR_GOLD = '#F5B83D';
const STAR_PALE = '#FFE7A8';
const STAR_TEXT = '#7A4A00';

type Status = 'locked' | 'ready' | 'today' | 'open';
type Point = { x: number; y: number };

/**
 * Calendrier de l'Avent, du 1er au 25 décembre : un sapin de 24 cases surmonté d'une étoile, la case de Noël.
 * Chaque case s'ouvre à partir de son jour : elle se retourne et révèle un objet de Noël.
 * Hors de la période (dès le 26), l'écran n'est plus proposé.
 */
export default function Avent() {
  const t = useT();
  const lang = useLang();
  const now = useToday();
  const day = adventDay(now);
  const year = now.getFullYear();
  const [stored, setStored, loaded] = useStoredState<AdventState>('avent.opened', ADVENT_EMPTY);
  const opened = useMemo(() => openedDays(stored, year), [stored, year]);
  // place disponible pour le sapin, mesurée une fois : le sapin s'y ajuste pour tenir sans défiler
  const [area, setArea] = useState<{ w: number; h: number } | null>(null);
  const [shown, setShown] = useState<number | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const ding = useSfx('ding');
  const cardTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(cardTimer.current), []);
  useEffect(() => {
    if (!hint) return;
    const t = setTimeout(() => setHint(null), HINT_MS);
    return () => clearTimeout(t);
  }, [hint]);

  const onOpen = useCallback(
    (door: number, at?: Point) => {
      if (day === null) return;
      setStored((s) => openDoor(s, year, door, day));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      ding();
      celebrateSticker(at);
      clearTimeout(cardTimer.current);
      cardTimer.current = setTimeout(() => setShown(door), CARD_DELAY);
    },
    [day, year, setStored, ding],
  );

  const onLocked = useCallback(
    (door: number) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      setHint(
        door === CHRISTMAS
          ? t({
              fr: 'Patience ! L’étoile s’ouvrira le jour de Noël.',
              es: '¡Paciencia! La estrella se abrirá el día de Navidad.',
            })
          : t({
              fr: `Patience ! La case ${door} s’ouvrira le ${door} décembre.`,
              es: `¡Paciencia! La casilla ${door} se abrirá el ${door} de diciembre.`,
            }),
      );
    },
    [t],
  );

  if (day === null) {
    return (
      <Screen>
        <EmptyState
          icon="gift"
          title={t({
            fr: 'Le calendrier de l’Avent revient le 1er décembre',
            es: 'El calendario de Adviento vuelve el 1 de diciembre',
          })}
          hint={t({ fr: 'Une case à ouvrir chaque jour jusqu’à Noël.', es: 'Una casilla para abrir cada día hasta Navidad.' })}
        />
      </Screen>
    );
  }

  const missed = missedDoors(day, opened);
  const caption =
    hint ??
    (missed.length === 1
      ? t({ fr: 'Une case oubliée peut encore s’ouvrir.', es: 'Una casilla olvidada aún se puede abrir.' })
      : missed.length > 1
        ? t({
            fr: `${missed.length} cases oubliées peuvent encore s’ouvrir.`,
            es: `${missed.length} casillas olvidadas aún se pueden abrir.`,
          })
        : t({
            fr: `${opened.length} surprise${opened.length > 1 ? 's' : ''} sur ${CHRISTMAS}`,
            es: `${opened.length} ${opened.length === 1 ? 'sorpresa' : 'sorpresas'} de ${CHRISTMAS}`,
          }));
  const status = (door: number): Status =>
    opened.includes(door) ? 'open' : door > day ? 'locked' : door === day ? 'today' : 'ready';
  // taille d'une case : la rangée la plus large tient en largeur, et tout le sapin (étoile, rangées, tronc) en hauteur
  const size = area
    ? Math.floor(
        Math.min(
          (area.w - GAP * (WIDEST - 1)) / WIDEST,
          Math.max(MIN_DOOR, (area.h - GAP * (TREE.length + 1)) / (STAR + TREE.length + TRUNK)),
        ),
      )
    : 0;
  const close = () => setShown(null);

  return (
    <Screen contentStyle={{ flexGrow: 1 }}>
      <View style={{ gap: 4 }}>
        <T variant="h2" center>
          {adventHeadline(day, opened, lang)}
        </T>
        <T
          variant="caption"
          center
          numberOfLines={2}
          // place pour deux lignes : le message « Patience ! » ne pousse pas le sapin
          style={{ minHeight: 36 }}
          color={hint ? colors.primaryText : undefined}
          accessibilityLiveRegion="polite"
        >
          {caption}
        </T>
      </View>

      <View
        style={styles.area}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          setArea((a) => a ?? { w: width, h: height });
        }}
      >
        {loaded && size > 0 && (
          <View style={styles.tree}>
            <Door
              door={CHRISTMAS}
              star
              status={status(CHRISTMAS)}
              size={Math.round(size * STAR)}
              onOpen={onOpen}
              onShow={setShown}
              onLocked={onLocked}
            />
            {TREE.map((row, r) => (
              <View key={r} style={styles.row}>
                {row.map((door) => (
                  <Door
                    key={door}
                    door={door}
                    status={status(door)}
                    size={size}
                    // un sapin vert, avec des cases rouges comme des boules
                    gradient={door % 3 === 0 ? 'avent' : 'sapin'}
                    onOpen={onOpen}
                    onShow={setShown}
                    onLocked={onLocked}
                  />
                ))}
              </View>
            ))}
            <Gradient name="tronc" style={[styles.trunk, { width: size, height: Math.round(size * TRUNK) }]} />
          </View>
        )}
      </View>

      <Modal visible={shown !== null} transparent animationType="fade" onRequestClose={close}>
        <Pressable style={styles.backdrop} onPress={close} accessibilityLabel={t({ fr: 'Fermer', es: 'Cerrar' })}>
          {shown !== null && <GiftCard key={shown} door={shown} onClose={close} />}
        </Pressable>
      </Modal>
    </Screen>
  );
}

/**
 * Une case du sapin, ou l'étoile (case de Noël). Fermée : verte, rouge ou dorée, avec son numéro ;
 * la case du jour respire doucement ; une case trop tôt est pâlie et tremble quand on la touche.
 * Ouverte : l'objet de Noël.
 */
const Door = memo(function Door({
  door,
  status,
  size,
  gradient = 'sapin',
  star = false,
  onOpen,
  onShow,
  onLocked,
}: {
  door: number;
  status: Status;
  size: number;
  gradient?: GradientName;
  star?: boolean;
  onOpen: (door: number, at?: Point) => void;
  onShow: (door: number) => void;
  onLocked: (door: number) => void;
}) {
  const t = useT();
  const ref = useRef<HostInstance>(null);
  const opening = useRef(false);
  const flip = useState(() => new Animated.Value(0))[0];
  const pulse = useState(() => new Animated.Value(0))[0];
  const shake = useState(() => new Animated.Value(0))[0];

  // case du jour : une seule animation en boucle, répétée par le téléphone (voir Hourglass)
  useEffect(() => {
    if (status !== 'today') return;
    const anim = Animated.loop(
      Animated.timing(pulse, { toValue: 1, duration: 1400, easing: Easing.linear, useNativeDriver: true }),
    );
    anim.start();
    return () => {
      anim.stop();
      pulse.setValue(0);
    };
  }, [status, pulse]);

  const motion = useMemo(
    () => ({
      flex: 1,
      transform: [
        { translateX: shake.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, -6, 6, -4, 0] }) },
        { scale: pulse.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [1, 1.04, 1.08, 1.04, 1] }) },
        // retournement : la case s'aplatit, puis revient ouverte
        { scaleX: flip.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0.02, 1] }) },
      ],
    }),
    [shake, pulse, flip],
  );

  const press = () => {
    if (opening.current) return;
    if (status === 'open') return onShow(door);
    if (status === 'locked') {
      shake.setValue(0);
      Animated.timing(shake, { toValue: 1, duration: 360, useNativeDriver: true }).start();
      return onLocked(door);
    }
    opening.current = true;
    flip.setValue(0);
    Animated.timing(flip, { toValue: 1, duration: FLIP_MS, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start();
    // à mi-course, la case est de profil : on l'ouvre, les confettis partent de son centre
    setTimeout(() => {
      opening.current = false;
      const view = ref.current;
      if (!view) return onOpen(door);
      view.measureInWindow((x, y, w, h) => onOpen(door, w > 0 ? { x: x + w / 2, y: y + h / 2 } : undefined));
    }, FLIP_MS / 2);
  };

  const gift = ADVENT_GIFTS[door - 1];
  const name = star ? t({ fr: 'Étoile de Noël', es: 'Estrella de Navidad' }) : t({ fr: `Case ${door}`, es: `Casilla ${door}` });
  const label =
    status === 'open'
      ? t({ fr: `${name} : ${gift.name.fr}`, es: `${name}: ${gift.name.es}` })
      : status === 'locked'
        ? star
          ? t({ fr: `${name}, s’ouvrira le jour de Noël`, es: `${name}, se abrirá el día de Navidad` })
          : t({ fr: `${name}, s’ouvrira le ${door} décembre`, es: `${name}, se abrirá el ${door} de diciembre` })
        : t({ fr: `${name}, à ouvrir`, es: `${name}, por abrir` });
  const open = status === 'open';

  return (
    <Pressable onPress={press} accessibilityRole="button" accessibilityLabel={label} style={{ width: size, height: size }}>
      <Animated.View ref={ref} style={motion}>
        {star ? (
          <View style={[styles.starBox, status === 'locked' && styles.locked]}>
            <Ionicons name="star" size={size} color={open ? STAR_PALE : STAR_GOLD} />
            <View style={[styles.starCenter, { paddingTop: Math.round(size * 0.08) }]}>
              {open ? (
                <Text style={{ fontSize: Math.round(size * 0.32) }} allowFontScaling={false}>
                  {gift.emoji}
                </Text>
              ) : (
                <Text style={[styles.num, { fontSize: Math.round(size * 0.24), color: STAR_TEXT }]} allowFontScaling={false}>
                  {door}
                </Text>
              )}
            </View>
          </View>
        ) : open ? (
          <View style={[styles.door, styles.open]}>
            <Text style={styles.openNum} allowFontScaling={false}>
              {door}
            </Text>
            <Text style={{ fontSize: Math.round(size * 0.5) }} allowFontScaling={false}>
              {gift.emoji}
            </Text>
          </View>
        ) : (
          <Gradient
            name={gradient}
            style={[styles.door, status === 'today' && styles.today, status === 'locked' && styles.locked]}
          >
            <View style={styles.frame} />
            <Text style={[styles.num, { fontSize: Math.round(size * 0.4) }]} allowFontScaling={false}>
              {door}
            </Text>
            {status === 'locked' && (
              <Ionicons name="lock-closed" size={11} color="rgba(255,255,255,0.9)" style={styles.lock} />
            )}
          </Gradient>
        )}
      </Animated.View>
    </Pressable>
  );
});

/** Fiche de l'objet trouvé : il arrive en tournoyant. */
function GiftCard({ door, onClose }: { door: number; onClose: () => void }) {
  const t = useT();
  const gift = ADVENT_GIFTS[door - 1];
  const pop = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    Animated.spring(pop, { toValue: 1, friction: 5, tension: 80, useNativeDriver: true }).start();
  }, [pop]);
  const popStyle = useMemo(
    () => ({
      transform: [
        { scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) },
        { rotate: pop.interpolate({ inputRange: [0, 1], outputRange: ['-25deg', '0deg'] }) },
      ],
    }),
    [pop],
  );
  return (
    // touche sur la fiche : elle reste ouverte (seul le fond la ferme)
    <View style={styles.sheet} onStartShouldSetResponder={() => true}>
      <T variant="overline" center>
        {door === CHRISTMAS
          ? t({ fr: 'Étoile de Noël', es: 'Estrella de Navidad' })
          : t({ fr: `Case ${door}`, es: `Casilla ${door}` })}
      </T>
      <Gradient name={door === CHRISTMAS ? 'noel' : 'brandSoft'} style={styles.halo}>
        <Animated.Text style={[styles.giftEmoji, popStyle]} allowFontScaling={false}>
          {gift.emoji}
        </Animated.Text>
      </Gradient>
      <T variant="title" center>
        {t(gift.name)}
      </T>
      <T center>{t(gift.line)}</T>
      <Button title={t({ fr: 'Fermer', es: 'Cerrar' })} gradient="avent" onPress={onClose} style={{ alignSelf: 'stretch' }} />
    </View>
  );
}

const styles = StyleSheet.create({
  area: { flex: 1, justifyContent: 'center' },
  tree: { alignItems: 'center', gap: GAP },
  row: { flexDirection: 'row', gap: GAP },
  trunk: { marginTop: -GAP, borderBottomLeftRadius: 8, borderBottomRightRadius: 8 },
  door: {
    flex: 1,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  /** liseré intérieur : un air de petite porte */
  frame: {
    position: 'absolute',
    top: 3,
    left: 3,
    right: 3,
    bottom: 3,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  num: { fontFamily: fonts.black, color: colors.white },
  lock: { position: 'absolute', bottom: 4, right: 5 },
  today: { borderWidth: 3, borderColor: '#FFD978' },
  locked: { opacity: 0.55 },
  open: { backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.border },
  openNum: { position: 'absolute', top: 2, left: 5, fontFamily: fonts.extrabold, fontSize: 10, color: colors.muted },
  starBox: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  starCenter: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.lg,
  },
  sheet: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: space.lg,
    gap: space.md,
    alignItems: 'center',
    ...shadow.float,
  },
  halo: { width: 140, height: 140, borderRadius: 70, alignItems: 'center', justifyContent: 'center' },
  giftEmoji: { fontSize: 80, lineHeight: 100, textAlign: 'center' },
});
