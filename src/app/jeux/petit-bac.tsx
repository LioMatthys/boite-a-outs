import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { PlayersEditor, usePlayers } from '@/components/PlayersEditor';
import { TimerRing } from '@/components/TimerRing';
import {
  Avatar,
  Button,
  Card,
  Chip,
  Gradient,
  IconName,
  Input,
  Row,
  Screen,
  Section,
  Stepper,
  T,
  ToggleRow,
  formatTime,
} from '@/components/ui';
import { BAC_CATEGORIES, BAC_DEFAULT, HARD_LETTERS, LETTERS, bacKey, bacLabel } from '@/data/games';
import { useConfirmLeave } from '@/hooks/useConfirmLeave';
import { useCountdown } from '@/hooks/useCountdown';
import { useSfx } from '@/hooks/useSfx';
import { L, useLang, useT } from '@/i18n';
import { useStoredState } from '@/storage/useStoredState';
import { colors, fonts, personColor, radius, shadow } from '@/theme';

type Phase = 'setup' | 'draw' | 'play' | 'score';
const MEDALS = ['🥇', '🥈', '🥉'];

const RULES: { icon: IconName; text: L }[] = [
  { icon: 'text', text: { fr: 'Une lettre est tirée au sort.', es: 'Se sortea una letra.' } },
  { icon: 'create', text: { fr: 'Chacun écrit sur papier un mot par catégorie.', es: 'Cada uno escribe en un papel una palabra por categoría.' } },
  {
    icon: 'hand-left',
    text: { fr: 'Le premier qui a fini crie STOP… ou le chrono s’en charge !', es: '¡El primero que acaba grita STOP… o lo hace el cronómetro!' },
  },
];

export default function PetitBac() {
  useKeepAwake();
  const t = useT();
  const lang = useLang();
  const [players, setPlayers] = usePlayers();
  // catégories enregistrées par leur nom : nom français pour une catégorie intégrée (voir bacKey)
  const [cats, setCats] = useStoredState<string[]>('bac.categories', BAC_DEFAULT);
  const [extraCats, setExtraCats] = useStoredState<string[]>('bac.extra', []);
  const [duration, setDuration] = useStoredState('bac.duration', 120);
  const [easy, setEasy] = useStoredState('bac.easy', true);

  const [phase, setPhase] = useState<Phase>('setup');
  const [letter, setLetter] = useState('?');
  const [used, setUsed] = useState<string[]>([]);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [roundPts, setRoundPts] = useState<Record<string, number>>({});
  const [round, setRound] = useState(0);
  const [newCat, setNewCat] = useState('');
  // tirage de la lettre en cours (animation) : on ne peut ni relancer ni démarrer
  const [drawing, setDrawing] = useState(false);
  const drawTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const buzz = useSfx('buzz');

  useConfirmLeave(phase !== 'setup');
  useEffect(
    () => () => {
      if (drawTimer.current) clearInterval(drawTimer.current);
    },
    [],
  );

  const timer = useCountdown(duration, () => {
    buzz();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    setPhase('score');
  });

  // identifiants des catégories proposées (intégrées puis ajoutées), sans doublon
  const allCats = [...new Set([...BAC_CATEGORIES.map((c) => c.fr), ...extraCats.map(bacKey)])];
  const selected = new Set(cats.map(bacKey));
  const letters = LETTERS[lang];
  const hardLetters = HARD_LETTERS[lang];

  const draw = () => {
    const pool = letters.filter((l) => !used.includes(l) && (!easy || !hardLetters.includes(l)));
    const source = pool.length ? pool : letters;
    const final = source[Math.floor(Math.random() * source.length)];
    if (drawTimer.current) clearInterval(drawTimer.current);
    setPhase('draw');
    setDrawing(true);
    let n = 0;
    drawTimer.current = setInterval(() => {
      setLetter(letters[Math.floor(Math.random() * letters.length)]);
      Haptics.selectionAsync().catch(() => {});
      if (++n >= 14) {
        if (drawTimer.current) clearInterval(drawTimer.current);
        drawTimer.current = null;
        setDrawing(false);
        setLetter(final);
        setUsed((u) => (pool.length ? [...u, final] : [final]));
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
      }
    }, 90);
  };

  const startRound = () => {
    setRoundPts({});
    setRound((r) => r + 1);
    setPhase('play');
    timer.start(duration);
  };

  const validateScores = () => {
    setScores((s) => {
      const next = { ...s };
      players.forEach((p) => (next[p] = (next[p] ?? 0) + (roundPts[p] ?? 0)));
      return next;
    });
    timer.reset(duration);
    draw();
  };

  const newGame = () => {
    Alert.alert(
      t({ fr: 'Nouvelle partie ?', es: '¿Nueva partida?' }),
      t({ fr: 'Les scores seront remis à zéro.', es: 'Los puntos volverán a cero.' }),
      [
        { text: t({ fr: 'Annuler', es: 'Cancelar' }), style: 'cancel' },
        {
          text: t({ fr: 'Nouvelle partie', es: 'Nueva partida' }),
          onPress: () => {
            if (drawTimer.current) clearInterval(drawTimer.current);
            drawTimer.current = null;
            setDrawing(false);
            setScores({});
            setUsed([]);
            setRound(0);
            timer.reset(duration);
            setPhase('setup');
          },
        },
      ],
    );
  };

  const toggleCat = (key: string) => setCats(selected.has(key) ? cats.filter((x) => bacKey(x) !== key) : [...cats, key]);

  const addCat = () => {
    const c = newCat.trim();
    // une catégorie intégrée est reconnue dans les deux langues
    if (!c || allCats.includes(bacKey(c))) return;
    setExtraCats([...extraCats, c]);
    setCats([...cats, c]);
    setNewCat('');
  };

  // ---------- réglages ----------
  if (phase === 'setup') {
    return (
      <Screen footer={<Button title={t({ fr: 'Tirer une lettre', es: 'Sacar una letra' })} icon="shuffle" size="lg" gradient="petitBac" onPress={draw} disabled={cats.length === 0} />}>
        <Card>
          {RULES.map((r, i) => (
            <Row key={i} gap={12}>
              <View style={styles.ruleNum}>
                <Text style={styles.ruleNumText}>{i + 1}</Text>
              </View>
              <T variant="body" style={{ flex: 1 }}>
                {t(r.text)}
              </T>
            </Row>
          ))}
        </Card>

        <PlayersEditor players={players} onChange={setPlayers} />

        <Section title={`${t({ fr: 'Catégories', es: 'Categorías' })} · ${cats.length}`}>
          <Row wrap gap={6}>
            {allCats.map((c) => (
              <Chip key={c} label={bacLabel(c, lang)} gradient="petitBac" selected={selected.has(c)} onPress={() => toggleCat(c)} />
            ))}
          </Row>
          <Input placeholder={t({ fr: '+ Ajouter une catégorie', es: '+ Añadir una categoría' })} value={newCat} onChangeText={setNewCat} onSubmitEditing={addCat} returnKeyType="done" />
        </Section>

        <Section title={t({ fr: 'Réglages', es: 'Ajustes' })}>
          <Card>
            <Row between>
              <T variant="h3">{t({ fr: 'Temps par manche', es: 'Tiempo por ronda' })}</T>
              <Stepper value={duration} onChange={setDuration} min={30} max={600} step={30} format={formatTime} />
            </Row>
            <ToggleRow
              label={t({ fr: 'Lettres faciles', es: 'Letras fáciles' })}
              hint={`${t({ fr: 'Sans', es: 'Sin' })} ${hardLetters.join(', ')}`}
              value={easy}
              onChange={setEasy}
            />
          </Card>
        </Section>
      </Screen>
    );
  }

  const ranking = [...players].sort((a, b) => (scores[b] ?? 0) - (scores[a] ?? 0));
  const footer =
    phase === 'draw' ? (
      <Row>
        <Button title={t({ fr: 'Autre', es: 'Otra' })} icon="shuffle" variant="secondary" size="lg" onPress={draw} disabled={drawing} />
        <Button
          title={t({ fr: 'C’est parti !', es: '¡Vamos!' })}
          icon="play"
          size="lg"
          gradient="petitBac"
          onPress={startRound}
          disabled={drawing}
          style={{ flex: 1 }}
        />
      </Row>
    ) : phase === 'play' ? (
      <Button
        title={t({ fr: 'STOP ! J’ai fini', es: '¡STOP! He acabado' })}
        icon="hand-left"
        size="lg"
        variant="danger"
        onPress={() => {
          buzz();
          timer.pause();
          setPhase('score');
        }}
      />
    ) : (
      <Button
        title={t({ fr: 'Valider · manche suivante', es: 'Aceptar · siguiente ronda' })}
        icon="checkmark"
        size="lg"
        gradient="petitBac"
        onPress={validateScores}
      />
    );

  return (
    <Screen footer={footer}>
      <View style={{ alignItems: 'center', gap: 6 }}>
        <T variant="overline">
          {t({ fr: 'Manche', es: 'Ronda' })} {Math.max(1, round + (phase === 'draw' ? 1 : 0))}
        </T>
        <TimerRing
          progress={phase === 'play' || phase === 'score' ? timer.progress : 0}
          size={210}
          gradient="petitBac"
          danger={phase === 'play' && timer.remainingSec < 10}
        >
          <Gradient name="petitBac" style={[styles.letter, shadow.raised]}>
            <Text style={styles.letterText}>{letter}</Text>
          </Gradient>
        </TimerRing>
        {phase === 'play' && (
          <Text style={[styles.time, timer.remainingSec < 10 && { color: colors.danger }]}>{formatTime(timer.remainingSec)}</Text>
        )}
        {phase === 'draw' && <T variant="body">{t({ fr: 'Prêts ? Sortez vos crayons ✏️', es: '¿Listos? ¡Lápiz en mano! ✏️' })}</T>}
      </View>

      {phase === 'play' && (
        <Card>
          {cats.map((c, i) => (
            <Row key={c} gap={12}>
              <View style={styles.ruleNum}>
                <Text style={styles.ruleNumText}>{i + 1}</Text>
              </View>
              <T variant="h3" style={{ flex: 1 }}>
                {bacLabel(c, lang)}
              </T>
              <Text style={styles.catLetter}>{letter}…</Text>
            </Row>
          ))}
        </Card>
      )}

      {phase === 'score' && (
        <Section title={t({ fr: 'Points de la manche', es: 'Puntos de la ronda' })}>
          <Card>
            <T variant="caption">
              {t({
                fr: '10 pts par mot unique · 5 si quelqu’un a le même · 0 si vide.',
                es: '10 pts por palabra única · 5 si alguien tiene la misma · 0 si está vacía.',
              })}
            </T>
            {players.map((p, i) => (
              <Row key={p} between>
                <Row gap={10}>
                  <Avatar name={p} color={personColor(i)} size={32} />
                  <T variant="h3">{p}</T>
                </Row>
                <Stepper value={roundPts[p] ?? 0} onChange={(v) => setRoundPts((r) => ({ ...r, [p]: v }))} min={0} max={cats.length * 20} step={5} />
              </Row>
            ))}
          </Card>
        </Section>
      )}

      {round > 0 && (
        <Section
          title={t({ fr: 'Classement', es: 'Clasificación' })}
          action={t({ fr: 'Nouvelle partie', es: 'Nueva partida' })}
          onAction={newGame}
        >
          <Card>
            {ranking.map((p, i) => (
              <Row key={p} between>
                <Row gap={10}>
                  <Text style={{ width: 26, fontSize: 18 }}>{MEDALS[i] ?? ''}</Text>
                  <Avatar name={p} color={personColor(players.indexOf(p))} size={30} />
                  <T variant="h3">{p}</T>
                </Row>
                <Text style={styles.score}>{scores[p] ?? 0}</Text>
              </Row>
            ))}
          </Card>
        </Section>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  ruleNum: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ruleNumText: { fontFamily: fonts.black, fontSize: 13, color: colors.primaryText },
  letter: { width: 140, height: 140, borderRadius: radius.xl + 8, alignItems: 'center', justifyContent: 'center' },
  letterText: { fontFamily: fonts.black, fontSize: 92, color: colors.white, lineHeight: 104 },
  time: { fontFamily: fonts.black, fontSize: 40, color: colors.text, fontVariant: ['tabular-nums'] },
  catLetter: { fontFamily: fonts.black, fontSize: 16, color: colors.primaryText },
  score: { fontFamily: fonts.black, fontSize: 20, color: colors.text },
});
