import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { confirmDialog } from '@/components/Dialog';
import { TimerRing } from '@/components/TimerRing';
import { Button, Card, Chip, Gradient, Row, Screen, Segmented, T } from '@/components/ui';
import { shuffle } from '@/data/games';
import { BINGO, PLATES, RIDDLES, TRAP_QUESTIONS, bingoLines, newPlate, plateText } from '@/data/voiture';
import { useCountdown } from '@/hooks/useCountdown';
import { useSfx } from '@/hooks/useSfx';
import { L, Lang, useLang, useT } from '@/i18n';
import { PremiumGate } from '@/premium/PremiumGate';
import { useStoredState } from '@/storage/useStoredState';
import { colors, fonts, radius, shadow, space } from '@/theme';

type Tab = 'bingo' | 'devinettes' | 'plaques' | 'ouinon';
const TABS: { key: Tab; label: L }[] = [
  { key: 'bingo', label: { fr: 'Bingo', es: 'Bingo' } },
  { key: 'devinettes', label: { fr: 'Devinettes', es: 'Adivinanzas' } },
  { key: 'plaques', label: { fr: 'Plaques', es: 'Matrículas' } },
  { key: 'ouinon', label: { fr: 'Oui / non', es: 'Sí / no' } },
];

export default function Voiture() {
  const t = useT();
  return (
    <PremiumGate feature="game" title={t({ fr: 'En voiture', es: 'En el coche' })}>
      <VoitureGames />
    </PremiumGate>
  );
}

function VoitureGames() {
  const t = useT();
  const lang = useLang();
  const [tab, setTab] = useStoredState<Tab>('voiture.tab', 'bingo');
  return (
    <Screen contentStyle={{ gap: space.md }}>
      <Segmented options={TABS.map((o) => ({ key: o.key, label: t(o.label) }))} value={tab} onChange={setTab} />
      {tab === 'bingo' && <Bingo />}
      {/* langue changée : nouvelles listes (devinettes, questions) et plaque au format du pays */}
      {tab === 'devinettes' && <Devinettes key={lang} lang={lang} />}
      {tab === 'plaques' && <Plaques key={lang} lang={lang} />}
      {tab === 'ouinon' && <OuiNon key={lang} lang={lang} />}
    </Screen>
  );
}

// ---------------------------------------------------------------------------
// Bingo de la route
// ---------------------------------------------------------------------------
type Grid = { size: 3 | 4; ids: string[]; checked: number[] };
const newGrid = (size: 3 | 4): Grid => ({ size, ids: shuffle(BINGO).slice(0, size * size).map((b) => b.id), checked: [] });
const FIRST_GRID = newGrid(3);

function Bingo() {
  const t = useT();
  const [grid, setGrid] = useStoredState<Grid>('voiture.bingo', FIRST_GRID);
  const ding = useSfx('ding');
  const lines = bingoLines(grid.size);
  const countLines = (checked: number[]) => lines.filter((l) => l.every((i) => checked.includes(i))).length;
  const done = countLines(grid.checked);
  const full = grid.checked.length === grid.ids.length;

  const toggle = (i: number) => {
    const checked = grid.checked.includes(i) ? grid.checked.filter((x) => x !== i) : [...grid.checked, i];
    if (countLines(checked) > done) {
      ding();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else {
      Haptics.selectionAsync().catch(() => {});
    }
    setGrid({ ...grid, checked });
  };

  // nouvelle grille : confirmation si des cases sont déjà cochées
  const renew = (size: 3 | 4) => {
    if (grid.checked.length === 0) {
      setGrid(newGrid(size));
      return;
    }
    void confirmDialog({
      title: t({ fr: 'Nouvelle grille ?', es: '¿Nuevo cartón?' }),
      message: t({ fr: 'Les cases cochées seront effacées.', es: 'Se borrarán las casillas marcadas.' }),
      confirmLabel: t({ fr: 'Nouvelle grille', es: 'Nuevo cartón' }),
      icon: 'refresh',
      gradient: 'voiture',
    }).then((ok) => ok && setGrid(newGrid(size)));
  };

  const rows = Array.from({ length: grid.size }, (_, r) => grid.ids.slice(r * grid.size, (r + 1) * grid.size));

  return (
    <>
      {done > 0 && (
        <Gradient name="voiture" horizontal style={styles.banner}>
          <Ionicons name={full ? 'trophy' : 'star'} size={22} color={colors.white} />
          <Text style={styles.bannerText}>
            {/* au bingo espagnol, on crie « ¡Línea! » pour une ligne et « ¡Bingo! » pour le carton plein */}
            {full
              ? t({ fr: 'Carton plein !', es: '¡Bingo!' })
              : done > 1
                ? t({ fr: `Bingo × ${done} !`, es: `¡${done} líneas!` })
                : t({ fr: 'Bingo !', es: '¡Línea!' })}
          </Text>
        </Gradient>
      )}
      <View style={{ gap: 8 }}>
        {rows.map((row, r) => (
          <View key={r} style={{ flexDirection: 'row', gap: 8 }}>
            {row.map((id, c) => {
              const i = r * grid.size + c;
              const item = BINGO.find((b) => b.id === id) ?? BINGO[0];
              const on = grid.checked.includes(i);
              const inner = (
                <>
                  <Text style={{ fontSize: grid.size === 3 ? 34 : 26 }}>{item.emoji}</Text>
                  <Text
                    style={[styles.cellLabel, grid.size === 4 && { fontSize: 10 }, on && { color: colors.white }]}
                    numberOfLines={2}
                  >
                    {t(item.label)}
                  </Text>
                  {on && (
                    <View style={styles.check}>
                      <Ionicons name="checkmark" size={14} color={colors.primaryText} />
                    </View>
                  )}
                </>
              );
              return (
                <Pressable
                  key={id}
                  onPress={() => toggle(i)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={t(item.label)}
                  style={({ pressed }) => [{ flex: 1, transform: [{ scale: pressed ? 0.95 : 1 }] }]}
                >
                  {on ? (
                    <Gradient name="voiture" style={styles.cell}>
                      {inner}
                    </Gradient>
                  ) : (
                    <View style={[styles.cell, { backgroundColor: colors.surface }, shadow.card]}>{inner}</View>
                  )}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
      <Row gap={6} style={{ justifyContent: 'center' }}>
        {([3, 4] as const).map((n) => (
          <Chip key={n} label={`${n} × ${n}`} selected={grid.size === n} gradient="voiture" onPress={() => grid.size !== n && renew(n)} />
        ))}
      </Row>
      <Button
        title={t({ fr: 'Nouvelle grille', es: 'Nuevo cartón' })}
        icon="shuffle"
        gradient="voiture"
        onPress={() => renew(grid.size)}
      />
    </>
  );
}

// ---------------------------------------------------------------------------
// Devinettes
// ---------------------------------------------------------------------------
const riddleOrder = (lang: Lang) => shuffle(RIDDLES[lang].map((_, i) => i));

function Devinettes({ lang }: { lang: Lang }) {
  const t = useT();
  const [order, setOrder] = useState(() => riddleOrder(lang));
  const [pos, setPos] = useState(0);
  const [shown, setShown] = useState(false);
  const r = RIDDLES[lang][order[pos]];

  const next = () => {
    Haptics.selectionAsync().catch(() => {});
    if (pos + 1 >= order.length) {
      setOrder(riddleOrder(lang));
      setPos(0);
    } else {
      setPos(pos + 1);
    }
    setShown(false);
  };

  return (
    <>
      <Card style={{ paddingVertical: space.lg, gap: space.md }}>
        <T variant="overline" center>
          {t({ fr: 'Devinette', es: 'Adivinanza' })} {pos + 1} / {order.length}
        </T>
        <T variant="title" center>
          {r.q}
        </T>
        {shown ? (
          <Gradient name="voiture" horizontal style={styles.answer}>
            <Text style={styles.answerText}>{r.a}</Text>
          </Gradient>
        ) : (
          <Button
            title={t({ fr: 'Voir la réponse', es: 'Ver la respuesta' })}
            icon="eye"
            variant="soft"
            onPress={() => setShown(true)}
          />
        )}
      </Card>
      <Button
        title={t({ fr: 'Devinette suivante', es: 'Siguiente adivinanza' })}
        icon="arrow-forward"
        gradient="voiture"
        size="lg"
        onPress={next}
      />
    </>
  );
}

// ---------------------------------------------------------------------------
// Plaques d'immatriculation
// ---------------------------------------------------------------------------
/** Plaque au format du pays de la langue : AA-123-AA en France, 1234 BCD en Espagne (voir `PLATES`). */
function Plaques({ lang }: { lang: Lang }) {
  const t = useT();
  const [plate, setPlate] = useState(() => newPlate(lang));
  const [sumShown, setSumShown] = useState(false);
  const sum = plate.digits.reduce((a, b) => a + b, 0);

  return (
    <>
      <View style={[styles.plate, shadow.float]}>
        <View style={styles.band}>
          <Text style={styles.stars}>★</Text>
          <Text style={styles.bandText}>{PLATES[lang].country}</Text>
        </View>
        <Text style={styles.plateText} adjustsFontSizeToFit numberOfLines={1}>
          {plateText(lang, plate)}
        </Text>
        {/* bande régionale à droite sur les plaques françaises seulement */}
        {lang === 'fr' && <View style={styles.band} />}
      </View>

      <Card>
        <Row gap={10}>
          <Ionicons name="chatbubble-ellipses" size={20} color={colors.primaryText} />
          <T variant="h3" style={{ flex: 1 }}>
            {t({
              fr: 'Invente une phrase dont les mots commencent par',
              es: 'Inventa una frase cuyas palabras empiecen por',
            })}
          </T>
        </Row>
        <Row gap={8} style={{ justifyContent: 'center' }}>
          {plate.letters.map((l, i) => (
            <Gradient key={i} name="voiture" style={styles.letter}>
              <Text style={styles.letterText}>{l}</Text>
            </Gradient>
          ))}
        </Row>
      </Card>

      <Pressable onPress={() => setSumShown((s) => !s)}>
        <Card>
          <Row between>
            <Row gap={10}>
              <Ionicons name="calculator" size={20} color={colors.primaryText} />
              <T variant="h3">
                {plate.digits.join(' + ')} = {sumShown ? sum : '?'}
              </T>
            </Row>
            <T variant="caption">
              {sumShown ? t({ fr: 'Cacher', es: 'Ocultar' }) : t({ fr: 'Réponse', es: 'Respuesta' })}
            </T>
          </Row>
        </Card>
      </Pressable>

      <Button
        title={t({ fr: 'Nouvelle plaque', es: 'Nueva matrícula' })}
        icon="shuffle"
        gradient="voiture"
        size="lg"
        onPress={() => {
          Haptics.selectionAsync().catch(() => {});
          setPlate(newPlate(lang));
          setSumShown(false);
        }}
      />
    </>
  );
}

// ---------------------------------------------------------------------------
// Ni oui ni non
// ---------------------------------------------------------------------------
const GOAL_SEC = 60;

/** Garde l'écran allumé tant qu'il est affiché (seulement pendant le chrono). */
function KeepAwake() {
  useKeepAwake();
  return null;
}

function OuiNon({ lang }: { lang: Lang }) {
  const t = useT();
  const [best, setBest] = useStoredState('voiture.ouinonBest', 0);
  const buzz = useSfx('buzz');
  const ding = useSfx('ding');
  const [questions, setQuestions] = useState(() => shuffle(TRAP_QUESTIONS[lang]));
  const [q, setQ] = useState(0);
  const [result, setResult] = useState<{ held: number; won: boolean } | null>(null);
  const timer = useCountdown(GOAL_SEC, () => {
    ding();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setResult({ held: GOAL_SEC, won: true });
    setBest(GOAL_SEC);
  });
  const running = timer.status === 'running';

  const start = () => {
    setResult(null);
    timer.start(GOAL_SEC);
  };
  const lost = () => {
    const held = Math.floor(GOAL_SEC - timer.remainingSec);
    timer.pause();
    buzz();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    setResult({ held, won: false });
    setBest((b) => Math.max(b, held));
  };
  const nextQuestion = () => {
    if (q + 1 >= questions.length) {
      setQuestions(shuffle(TRAP_QUESTIONS[lang]));
      setQ(0);
    } else {
      setQ(q + 1);
    }
  };

  return (
    <>
      {running && <KeepAwake />}
      <T variant="caption" center>
        {t({ fr: 'Tiens 1 minute sans dire « oui » ni « non » !', es: '¡Aguanta 1 minuto sin decir «sí» ni «no»!' })}
      </T>
      <View style={{ alignItems: 'center' }}>
        <TimerRing progress={timer.progress} size={190} gradient="voiture" danger={result?.won === false}>
          <Text style={styles.ringBig}>
            {result ? (result.won ? '🏆' : `${result.held} s`) : `${Math.ceil(timer.remainingSec)}`}
          </Text>
          <Text style={styles.ringSmall}>
            {result
              ? result.won
                ? t({ fr: 'Gagné !', es: '¡Has ganado!' })
                : t({ fr: 'Perdu !', es: '¡Has perdido!' })
              : t({ fr: 'secondes', es: 'segundos' })}
          </Text>
        </TimerRing>
      </View>

      <Pressable onPress={nextQuestion}>
        <Card>
          <T variant="overline">{t({ fr: 'Question piège', es: 'Pregunta trampa' })}</T>
          <T variant="h2">{questions[q]}</T>
          <Row gap={4} style={{ alignSelf: 'flex-end' }}>
            <T variant="label" color={colors.primaryText}>
              {t({ fr: 'Autre question', es: 'Otra pregunta' })}
            </T>
            <Ionicons name="chevron-forward" size={14} color={colors.primaryText} />
          </Row>
        </Card>
      </Pressable>

      {running ? (
        // l'adulte appuie dès que l'enfant laisse échapper un « oui » ou un « non »
        <Button title={t({ fr: 'Perdu !', es: '¡Pillado!' })} icon="close" variant="danger" size="lg" onPress={lost} />
      ) : (
        <Button
          title={result ? t({ fr: 'Rejouer', es: 'Otra vez' }) : t({ fr: 'Go !', es: '¡Vamos!' })}
          icon="play"
          gradient="voiture"
          size="lg"
          onPress={start}
        />
      )}
      {best > 0 && (
        <T variant="caption" center>
          {t({ fr: 'Record : ', es: 'Récord: ' })}
          {best >= GOAL_SEC ? t({ fr: '1 minute', es: '1 minuto' }) : `${best} s`}
        </T>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  banner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 12, borderRadius: radius.lg },
  bannerText: { fontFamily: fonts.black, fontSize: 20, color: colors.white },
  cell: {
    aspectRatio: 1,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
    gap: 2,
  },
  cellLabel: { fontFamily: fonts.bold, fontSize: 11, lineHeight: 13, color: colors.textSoft, textAlign: 'center' },
  check: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  answer: { alignSelf: 'center', paddingHorizontal: 20, paddingVertical: 12, borderRadius: radius.pill },
  answerText: { fontFamily: fonts.black, fontSize: 20, color: colors.white, textAlign: 'center' },
  plate: {
    flexDirection: 'row',
    alignItems: 'stretch',
    height: 78,
    borderRadius: 10,
    borderWidth: 3,
    borderColor: '#1F2433',
    backgroundColor: colors.white,
    overflow: 'hidden',
  },
  band: { width: 36, backgroundColor: '#2C5AD6', alignItems: 'center', justifyContent: 'center', gap: 2 },
  stars: { color: '#FFD84A', fontSize: 14 },
  bandText: { fontFamily: fonts.black, fontSize: 16, color: colors.white },
  plateText: {
    flex: 1,
    alignSelf: 'center',
    textAlign: 'center',
    fontFamily: fonts.black,
    fontSize: 40,
    letterSpacing: 1,
    color: '#1F2433',
    paddingHorizontal: 6,
  },
  letter: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  letterText: { fontFamily: fonts.black, fontSize: 28, color: colors.white },
  ringBig: { fontFamily: fonts.black, fontSize: 44, color: colors.text, fontVariant: ['tabular-nums'] },
  ringSmall: { fontFamily: fonts.bold, fontSize: 13, color: colors.muted },
});
