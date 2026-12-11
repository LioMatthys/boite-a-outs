import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { confirmDialog, showMessage } from '@/components/Dialog';
import { PlayersEditor, usePlayers } from '@/components/PlayersEditor';
import { TimerRing } from '@/components/TimerRing';
import { Button, Card, Chip, Gradient, IconName, Input, Row, Screen, Section, Segmented, T, formatTime } from '@/components/ui';
import { TIMESUP_WORDS, shuffle } from '@/data/games';
import { useConfirmLeave } from '@/hooks/useConfirmLeave';
import { useCountdown } from '@/hooks/useCountdown';
import { useSfx } from '@/hooks/useSfx';
import { L, useLang, useT } from '@/i18n';
import { PremiumGate } from '@/premium/PremiumGate';
import { useStoredState } from '@/storage/useStoredState';
import { colors, fonts, personColor, radius, shadow, space } from '@/theme';

type Phase = 'setup' | 'ready' | 'turn' | 'roundEnd' | 'end';
const ROUNDS: { short: L; title: L; rule: L; icon: IconName }[] = [
  {
    short: { fr: 'Manche 1', es: 'Ronda 1' },
    title: { fr: 'Décrire', es: 'Describir' },
    rule: {
      fr: 'Faites deviner avec autant de mots que vous voulez, sauf le mot lui-même !',
      es: 'Haz adivinar con todas las palabras que quieras, ¡menos la de la carta!',
    },
    icon: 'chatbubbles',
  },
  {
    short: { fr: 'Manche 2', es: 'Ronda 2' },
    title: { fr: 'Un seul mot', es: 'Una sola palabra' },
    rule: {
      fr: 'Un seul mot pour faire deviner. Ce sont les mêmes cartes : souvenez-vous !',
      es: 'Solo una palabra para hacer adivinar. Son las mismas cartas: ¡haz memoria!',
    },
    icon: 'chatbox-ellipses',
  },
  {
    short: { fr: 'Manche 3', es: 'Ronda 3' },
    title: { fr: 'Mime', es: 'Mímica' },
    rule: { fr: 'Plus aucun mot, plus aucun son : on mime !', es: 'Ni palabras ni sonidos: ¡solo mímica!' },
    icon: 'body',
  },
];

/** Équipes créées au premier lancement, affichées dans la langue courante tant qu'on ne les renomme pas. */
const DEFAULT_TEAMS: L<string[]> = { fr: ['Équipe soleil', 'Équipe lune'], es: ['Equipo sol', 'Equipo luna'] };

/** Trois manches (route et clés de stockage « times-up » inchangées). */
export default function TroisManches() {
  const t = useT();
  return (
    <PremiumGate feature="game" title={t({ fr: 'Trois manches', es: 'Tres rondas' })}>
      <TroisManchesGame />
    </PremiumGate>
  );
}

function TroisManchesGame() {
  useKeepAwake();
  const t = useT();
  const lang = useLang();
  const [teams, setTeams] = usePlayers('timesup.teams', DEFAULT_TEAMS);
  const [nbCards, setNbCards] = useStoredState('timesup.nbCards', 30);
  const [turnSec, setTurnSec] = useStoredState('timesup.turnSec', 30);
  const [custom, setCustom] = useStoredState<string[]>('timesup.custom', []);
  const [onlyCustom, setOnlyCustom] = useState(false);
  const [newWord, setNewWord] = useState('');

  const [phase, setPhase] = useState<Phase>('setup');
  const [deck, setDeck] = useState<string[]>([]);
  const [pool, setPool] = useState<string[]>([]);
  const [round, setRound] = useState(0);
  const [team, setTeam] = useState(0);
  const [scores, setScores] = useState<number[][]>([[], [], []]);
  const [turnFound, setTurnFound] = useState<string[]>([]);

  const buzz = useSfx('buzz');
  const tick = useSfx('tick');

  useConfirmLeave(phase !== 'setup' && phase !== 'end');

  const endTurn = (remainingPool: string[]) => {
    setPool(shuffle(remainingPool));
    setTeam((tm) => (tm + 1) % teams.length);
    setPhase('ready');
  };

  const timer = useCountdown(turnSec, () => {
    buzz();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    endTurn(pool);
  });

  // « Seulement les miens » n'est proposé qu'à partir de 5 mots : sinon on l'ignore
  const only = onlyCustom && custom.length >= 5;

  const start = () => {
    const source = only ? custom : [...custom, ...shuffle(TIMESUP_WORDS[lang])];
    // sans doublons (un mot perso peut déjà exister dans la liste intégrée)
    const seen = new Set<string>();
    const unique = source.filter((w) => {
      const k = w.trim().toLocaleLowerCase(lang);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
    const cards = shuffle(unique.slice(0, Math.min(unique.length, nbCards)));
    if (cards.length < 5) {
      void showMessage({
        title: t({ fr: 'Pas assez de cartes', es: 'No hay suficientes cartas' }),
        message: t({ fr: 'Ajoutez au moins 5 mots.', es: 'Añade al menos 5 palabras.' }),
        icon: 'create-outline',
        gradient: 'timesUp',
      });
      return;
    }
    setDeck(cards);
    setPool(shuffle(cards));
    setRound(0);
    setTeam(0);
    setScores([teams.map(() => 0), teams.map(() => 0), teams.map(() => 0)]);
    setPhase('ready');
  };

  const go = () => {
    setTurnFound([]);
    setPhase('turn');
    timer.start(turnSec);
  };

  const found = () => {
    tick();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    const [card, ...rest] = pool;
    setTurnFound((f) => [...f, card]);
    setScores((s) => s.map((r, i) => (i === round ? r.map((v, tm) => (tm === team ? v + 1 : v)) : r)));
    if (rest.length === 0) {
      timer.reset(turnSec);
      setPool([]);
      setTeam((tm) => (tm + 1) % teams.length);
      setPhase(round >= 2 ? 'end' : 'roundEnd');
    } else {
      setPool(rest);
    }
  };

  const pass = () => {
    Haptics.selectionAsync().catch(() => {});
    if (pool.length > 1) setPool([...pool.slice(1), pool[0]]);
  };

  const nextRound = () => {
    setRound((r) => r + 1);
    setPool(shuffle(deck));
    setPhase('ready');
  };

  const addWord = () => {
    const w = newWord.trim();
    const k = w.toLocaleLowerCase(lang);
    if (w && !custom.some((x) => x.toLocaleLowerCase(lang) === k)) setCustom([...custom, w]);
    setNewWord('');
  };

  const stop = () => {
    void confirmDialog({
      title: t({ fr: 'Arrêter la partie ?', es: '¿Parar la partida?' }),
      message: t({ fr: 'Les scores seront perdus.', es: 'Se perderán los puntos.' }),
      confirmLabel: t({ fr: 'Arrêter', es: 'Parar' }),
      cancelLabel: t({ fr: 'Continuer', es: 'Seguir' }),
      destructive: true,
    }).then((ok) => ok && setPhase('setup'));
  };

  const totals = teams.map((_, tm) => scores.reduce((a, r) => a + (r[tm] ?? 0), 0));

  // ---------- réglages ----------
  if (phase === 'setup') {
    return (
      <Screen
        footer={
          <Button title={t({ fr: 'Commencer la partie', es: 'Empezar la partida' })} icon="play" size="lg" gradient="timesUp" onPress={start} />
        }
      >
        <Card>
          {ROUNDS.map((r, i) => (
            <Row key={r.icon} gap={12}>
              <Gradient name="timesUp" style={styles.roundIcon}>
                <Ionicons name={r.icon} size={16} color={colors.white} />
              </Gradient>
              <View style={{ flex: 1 }}>
                <T variant="h3">
                  {i + 1}. {t(r.title)}
                </T>
                <T variant="caption">{t(r.rule)}</T>
              </View>
            </Row>
          ))}
        </Card>

        <PlayersEditor
          players={teams}
          onChange={setTeams}
          title={t({ fr: 'Équipes', es: 'Equipos' })}
          placeholder={t({ fr: 'Nom d’équipe', es: 'Nombre del equipo' })}
          min={2}
        />

        <Section title={t({ fr: 'Nombre de cartes', es: 'Número de cartas' })}>
          <Segmented
            value={String(nbCards)}
            onChange={(v) => setNbCards(Number(v))}
            options={[20, 30, 40, 50].map((n) => ({ key: String(n), label: String(n) }))}
          />
        </Section>
        <Section title={t({ fr: 'Durée d’un tour', es: 'Duración de un turno' })}>
          <Segmented
            value={String(turnSec)}
            onChange={(v) => setTurnSec(Number(v))}
            options={[30, 45, 60].map((n) => ({ key: String(n), label: `${n} s` }))}
          />
        </Section>

        <Section title={`${t({ fr: 'Vos mots', es: 'Tus palabras' })} · ${custom.length}`}>
          <Card>
            <T variant="caption">
              {t({
                fr: 'Ajoutez des personnes ou des choses que toute la famille connaît : le chat, tonton Marc…',
                es: 'Añade personas o cosas que conozca toda la familia: el gato, el tío Paco…',
              })}
            </T>
            {custom.length > 0 && (
              <Row wrap gap={6}>
                {custom.map((w) => (
                  <Chip key={w} label={w} icon="close" onPress={() => setCustom(custom.filter((x) => x !== w))} />
                ))}
              </Row>
            )}
            <Input
              placeholder={t({ fr: '+ Ajouter un mot', es: '+ Añadir una palabra' })}
              value={newWord} onChangeText={setNewWord} submitBehavior="submit" onSubmitEditing={addWord} />
            {custom.length >= 5 && (
              <Row wrap gap={6}>
                <Chip
                  label={t({ fr: 'Intégrés + les miens', es: 'Incluidas + las mías' })}
                  gradient="timesUp"
                  selected={!only}
                  onPress={() => setOnlyCustom(false)}
                />
                <Chip
                  label={t({ fr: 'Seulement les miens', es: 'Solo las mías' })}
                  gradient="timesUp"
                  selected={only}
                  onPress={() => setOnlyCustom(true)}
                />
              </Row>
            )}
          </Card>
        </Section>
      </Screen>
    );
  }

  const R = ROUNDS[round];

  // ---------- avant un tour ----------
  if (phase === 'ready') {
    return (
      <Screen
        footer={<Button title={`${t({ fr: 'Go !', es: '¡Ya!' })} · ${turnSec} s`} icon="play" size="lg" gradient="timesUp" onPress={go} />}
      >
        <Gradient name="timesUp" style={[styles.roundCard, shadow.raised]}>
          <View style={styles.bigIcon}>
            <Ionicons name={R.icon} size={30} color={colors.white} />
          </View>
          <Text style={styles.roundOver}>{t(R.short)}</Text>
          <Text style={styles.roundTitle}>{t(R.title)}</Text>
          <Text style={styles.roundRule}>{t(R.rule)}</Text>
          <Text style={styles.roundOver}>
            {pool.length}{' '}
            {pool.length > 1
              ? t({ fr: 'cartes restantes', es: 'cartas restantes' })
              : t({ fr: 'carte restante', es: 'carta restante' })}
          </Text>
        </Gradient>
        <View style={{ alignItems: 'center', gap: 2 }}>
          <T variant="overline">{t({ fr: 'Au tour de', es: 'Turno de' })}</T>
          <Text style={[styles.teamName, { color: personColor(team) }]}>{teams[team]}</Text>
          <T variant="caption">
            {t({ fr: 'Passez le téléphone à la personne qui fait deviner.', es: 'Pasa el móvil a quien va a hacer adivinar.' })}
          </T>
        </View>
        <Scoreboard teams={teams} scores={scores} totals={totals} />
        <Button title={t({ fr: 'Arrêter la partie', es: 'Parar la partida' })} variant="ghost" onPress={stop} />
      </Screen>
    );
  }

  // ---------- tour en cours ----------
  if (phase === 'turn') {
    const danger = timer.remainingSec < 6;
    return (
      <Screen
        scroll={false}
        footer={
          <Row>
            <Button
              title={t({ fr: 'Passer', es: 'Pasar' })}
              icon="play-skip-forward"
              variant="secondary"
              size="lg"
              onPress={pass}
              disabled={pool.length < 2}
              style={{ flex: 1 }}
            />
            <Button
              title={t({ fr: 'Trouvé', es: 'Acertada' })}
              icon="checkmark"
              gradient="success"
              size="lg"
              onPress={found}
              style={{ flex: 1.4 }}
            />
          </Row>
        }
      >
        <Row between>
          <View>
            <T variant="overline">{t(R.short)}</T>
            <T variant="h2">{t(R.title)}</T>
          </View>
          <TimerRing progress={timer.progress} size={74} stroke={7} gradient="timesUp" danger={danger}>
            <Text style={[styles.ringTime, danger && { color: colors.danger }]}>{formatTime(timer.remainingSec)}</Text>
          </TimerRing>
        </Row>
        <View style={[styles.card, shadow.float]}>
          <Gradient name="timesUp" horizontal style={styles.cardStripe} />
          <Text style={styles.cardWord} adjustsFontSizeToFit numberOfLines={3}>
            {pool[0]}
          </Text>
          <T variant="caption" style={{ position: 'absolute', bottom: 16 }}>
            {t({
              fr: `Trouvées : ${turnFound.length} · Restantes : ${pool.length}`,
              es: `Acertadas: ${turnFound.length} · Quedan: ${pool.length}`,
            })}
          </T>
        </View>
      </Screen>
    );
  }

  // ---------- fin de manche / partie ----------
  const best = Math.max(...totals);
  const winners = teams.filter((_, i) => totals[i] === best);
  return (
    <Screen
      footer={
        phase === 'roundEnd' ? (
          <Button
            title={t({
              fr: `${ROUNDS[round + 1].short.fr} : ${ROUNDS[round + 1].title.fr}`,
              es: `${ROUNDS[round + 1].short.es}: ${ROUNDS[round + 1].title.es}`,
            })}
            icon="arrow-forward"
            size="lg"
            gradient="timesUp"
            onPress={nextRound}
          />
        ) : (
          <Button title={t({ fr: 'Rejouer', es: 'Otra partida' })} icon="refresh" size="lg" gradient="timesUp" onPress={() => setPhase('setup')} />
        )
      }
    >
      <Card style={{ alignItems: 'center', paddingVertical: space.lg }}>
        <Text style={{ fontSize: 52 }}>{phase === 'end' ? '🏆' : '🎉'}</Text>
        <T variant="title" center>
          {phase === 'end'
            ? t({
                fr: `${winners.join(' & ')} ${winners.length > 1 ? 'à égalité !' : 'gagne !'}`,
                es: winners.length > 1 ? `¡Empate: ${winners.join(' & ')}!` : `¡${winners[0]} gana!`,
              })
            : t({ fr: `Fin de la ${R.short.fr.toLowerCase()}`, es: `Fin de la ${R.short.es.toLowerCase()}` })}
        </T>
        {phase === 'roundEnd' && (
          <T variant="body" center>
            {t({ fr: 'On garde les mêmes cartes pour la suite.', es: 'Seguimos con las mismas cartas.' })}
          </T>
        )}
      </Card>
      <Scoreboard teams={teams} scores={scores} totals={totals} />
    </Screen>
  );
}

function Scoreboard({ teams, scores, totals }: { teams: string[]; scores: number[][]; totals: number[] }) {
  const t = useT();
  return (
    <Card>
      <Row>
        <T variant="overline" style={{ flex: 1 }}>
          {t({ fr: 'Scores', es: 'Puntos' })}
        </T>
        {/* M = manche, R = ronda */}
        {t({ fr: ['M1', 'M2', 'M3', 'Total'], es: ['R1', 'R2', 'R3', 'Total'] }).map((h) => (
          <T key={h} variant="overline" style={{ width: 46, textAlign: 'center' }}>
            {h}
          </T>
        ))}
      </Row>
      {teams.map((name, i) => (
        <Row key={name}>
          <Row gap={8} style={{ flex: 1 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: personColor(i) }} />
            <T variant="h3" numberOfLines={1} style={{ flex: 1 }}>
              {name}
            </T>
          </Row>
          {[0, 1, 2].map((r) => (
            <Text key={r} style={styles.cell}>
              {scores[r]?.[i] ?? 0}
            </Text>
          ))}
          <Text style={[styles.cell, { fontFamily: fonts.black, color: colors.text }]}>{totals[i]}</Text>
        </Row>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  roundIcon: { width: 32, height: 32, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  roundCard: { borderRadius: radius.xl, padding: space.lg, alignItems: 'center', gap: 4 },
  bigIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  roundOver: { fontFamily: fonts.extrabold, fontSize: 12, letterSpacing: 1.2, textTransform: 'uppercase', color: 'rgba(255,255,255,0.85)' },
  roundTitle: { fontFamily: fonts.black, fontSize: 30, color: colors.white },
  roundRule: { fontFamily: fonts.semibold, fontSize: 15, color: 'rgba(255,255,255,0.95)', textAlign: 'center', marginVertical: 6 },
  teamName: { fontFamily: fonts.black, fontSize: 30 },
  ringTime: { fontFamily: fonts.black, fontSize: 18, color: colors.text, fontVariant: ['tabular-nums'] },
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.lg,
    overflow: 'hidden',
  },
  cardStripe: { position: 'absolute', top: 0, left: 0, right: 0, height: 8 },
  cardWord: { fontFamily: fonts.black, fontSize: 40, textAlign: 'center', color: colors.text },
  cell: { width: 46, textAlign: 'center', fontFamily: fonts.bold, fontSize: 15, color: colors.textSoft },
});
