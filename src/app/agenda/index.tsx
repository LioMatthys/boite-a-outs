import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, ScrollViewInstance, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FamilyEditor } from '@/components/FamilyEditor';
import { Avatar, Button, Card, Gradient, IconButton, KeyboardAvoid, Row, T } from '@/components/ui';
import {
  AgendaEvent,
  DAYS,
  DAYS_SHORT,
  MONTHS,
  Member,
  addDays,
  eventsOn,
  fromKey,
  mondayOf,
  toKey,
  useAgenda,
  weekdayIndex,
} from '@/data/agenda';
import { useToday } from '@/hooks/useToday';
import { colors, fonts, radius, shadow, space } from '@/theme';

/** Mois abrégés (usage typographique français). */
const MONTHS_SHORT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

export default function Agenda() {
  const { events, members, setMembers } = useAgenda();
  const today = useToday();
  const [monday, setMonday] = useState(() => mondayOf(new Date()));
  const [selected, setSelected] = useState(() => toKey(new Date()));
  const [showFamily, setShowFamily] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);
  const listY = useRef(0);
  const dayY = useRef<Record<string, number>>({});
  const todayKey = toKey(today);
  const thisMonday = mondayOf(today);

  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(monday, i)), [monday]);
  const sunday = days[6];
  const weekTitle =
    monday.getMonth() === sunday.getMonth()
      ? `${monday.getDate()} – ${sunday.getDate()} ${MONTHS[sunday.getMonth()]}`
      : `${monday.getDate()} ${MONTHS_SHORT[monday.getMonth()]} – ${sunday.getDate()} ${MONTHS_SHORT[sunday.getMonth()]}`;
  const isThisWeek = toKey(monday) === toKey(thisMonday);

  const goWeek = (d: Date) => {
    setMonday(d);
    // semaine en cours → aujourd'hui ; sinon le même jour de la semaine que celui sélectionné
    const isCurrent = toKey(thisMonday) === toKey(d);
    setSelected(isCurrent ? todayKey : toKey(addDays(d, weekdayIndex(fromKey(selected)))));
    scroll.current?.scrollTo({ y: 0, animated: true });
  };

  const jump = (key: string) => {
    setSelected(key);
    const y = dayY.current[key];
    if (y != null) scroll.current?.scrollTo({ y: listY.current + y - 8, animated: true });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['bottom', 'left', 'right']}>
      {/* le prénom saisi dans « Famille » reste visible au-dessus du clavier */}
      <KeyboardAvoid>
        <ScrollView
          ref={scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* semaine */}
          <Row between>
            <IconButton icon="chevron-back" onPress={() => goWeek(addDays(monday, -7))} accessibilityLabel="Semaine précédente" />
            <View style={{ alignItems: 'center', flex: 1 }}>
              <T variant="h2">{weekTitle}</T>
              {isThisWeek ? (
                <T variant="caption">Cette semaine</T>
              ) : (
                <Pressable onPress={() => goWeek(thisMonday)} hitSlop={12} accessibilityRole="button">
                  <T variant="label" color={colors.primaryText}>
                    Revenir à aujourd’hui
                  </T>
                </Pressable>
              )}
            </View>
            <IconButton icon="chevron-forward" onPress={() => goWeek(addDays(monday, 7))} accessibilityLabel="Semaine suivante" />
          </Row>

          {/* bandeau des jours */}
          <View style={styles.strip}>
            {days.map((d, i) => {
              const key = toKey(d);
              const on = key === selected;
              const isToday = key === todayKey;
              const dots = Array.from(
                new Set(eventsOn(events, d).map((e) => members.find((m) => e.memberIds.includes(m.id))?.color ?? colors.primary)),
              ).slice(0, 3);
              const inner = (
                <>
                  <Text style={[styles.stripDay, on && { color: 'rgba(255,255,255,0.9)' }]}>{DAYS_SHORT[i].charAt(0)}</Text>
                  <Text style={[styles.stripNum, on && { color: colors.white }, isToday && !on && { color: colors.primaryText }]}>
                    {d.getDate()}
                  </Text>
                  <View style={styles.dots}>
                    {dots.map((c) => (
                      <View key={c} style={[styles.dot, { backgroundColor: on ? colors.white : c }]} />
                    ))}
                  </View>
                </>
              );
              return (
                <Pressable
                  key={key}
                  onPress={() => jump(key)}
                  style={{ flex: 1 }}
                  accessibilityRole="button"
                  accessibilityLabel={`${DAYS[i]} ${d.getDate()}${isToday ? ', aujourd’hui' : ''}`}
                  accessibilityState={{ selected: on }}
                >
                  {on ? (
                    <Gradient name="agenda" style={[styles.stripCell, shadow.raised]}>
                      {inner}
                    </Gradient>
                  ) : (
                    <View style={[styles.stripCell, isToday && styles.stripToday]}>{inner}</View>
                  )}
                </Pressable>
              );
            })}
          </View>

          {/* famille */}
          <Row between>
            <Row gap={0}>
              {members.slice(0, 6).map((m, i) => (
                <View key={m.id} style={[styles.avatarRing, i > 0 && { marginLeft: -8 }]}>
                  <Avatar name={m.name} color={m.color} size={30} />
                </View>
              ))}
            </Row>
            <Button
              title={showFamily ? 'Fermer' : 'Famille'}
              icon={showFamily ? 'close' : 'people'}
              variant="soft"
              size="sm"
              onPress={() => setShowFamily((s) => !s)}
            />
          </Row>
          {showFamily && <FamilyEditor members={members} onChange={setMembers} />}

          {/* liste de la semaine */}
          <View style={{ gap: space.sm + 2 }} onLayout={(e) => (listY.current = e.nativeEvent.layout.y)}>
            {days.map((d, i) => {
              const key = toKey(d);
              const list = eventsOn(events, d);
              const isToday = key === todayKey;
              return (
                <View key={key} onLayout={(e) => (dayY.current[key] = e.nativeEvent.layout.y)}>
                  <Card style={[styles.dayCard, key === selected && styles.daySelected]}>
                    <View style={styles.dayCol}>
                      <Text style={styles.dayShort}>{DAYS_SHORT[i]}</Text>
                      {isToday ? (
                        <Gradient name="agenda" style={styles.todayNum}>
                          <Text style={[styles.dayNum, { color: colors.white }]}>{d.getDate()}</Text>
                        </Gradient>
                      ) : (
                        <Text style={styles.dayNum}>{d.getDate()}</Text>
                      )}
                    </View>
                    <View style={{ flex: 1, gap: 10, justifyContent: 'center' }}>
                      {list.length === 0 ? (
                        <Pressable
                          onPress={() => router.push({ pathname: '/agenda/edit', params: { date: key } })}
                          accessibilityRole="button"
                          accessibilityLabel={`${DAYS[i]} ${d.getDate()} : libre. Ajouter un événement`}
                          style={styles.free}
                        >
                          <T variant="caption">Libre · toucher pour ajouter</T>
                        </Pressable>
                      ) : (
                        list.map((e) => <EventRow key={e.id} ev={e} members={members} />)
                      )}
                    </View>
                  </Card>
                </View>
              );
            })}
          </View>
          <View style={{ height: 72 }} />
        </ScrollView>
      </KeyboardAvoid>

      {/* bouton flottant */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ajouter un événement"
        onPress={() => router.push({ pathname: '/agenda/edit', params: { date: selected } })}
        style={({ pressed }) => [styles.fab, shadow.raised, { transform: [{ scale: pressed ? 0.94 : 1 }] }]}
      >
        <Gradient name="brand" style={styles.fabInner}>
          <Ionicons name="add" size={30} color={colors.white} />
        </Gradient>
      </Pressable>
    </SafeAreaView>
  );
}

function EventRow({ ev, members }: { ev: AgendaEvent; members: Member[] }) {
  const who = members.filter((m) => ev.memberIds.includes(m.id));
  const color = who[0]?.color ?? colors.primary;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/agenda/edit', params: { id: ev.id } })}
      style={({ pressed }) => [styles.event, { opacity: pressed ? 0.6 : 1 }]}
    >
      <View style={[styles.eventBar, { backgroundColor: color }]} />
      <View style={{ flex: 1 }}>
        <Row gap={6}>
          <Text style={styles.eventTime}>{ev.time ?? 'Journée'}</Text>
          {ev.weekly && <Ionicons name="repeat" size={13} color={colors.muted} />}
          {ev.reminder && <Ionicons name="notifications" size={12} color={colors.muted} />}
        </Row>
        <T variant="h3" numberOfLines={2}>
          {ev.title}
        </T>
        {who.length > 0 && (
          <Row gap={8} wrap style={{ marginTop: 2 }}>
            {/* couleur sur la pastille, texte foncé : lisible même pour les teintes claires (jaune…) */}
            {who.map((m) => (
              <Row key={m.id} gap={4}>
                <View style={[styles.dot, { width: 7, height: 7, backgroundColor: m.color }]} />
                <Text style={styles.who}>{m.name}</Text>
              </Row>
            ))}
          </Row>
        )}
        {!!ev.note && <T variant="caption">{ev.note}</T>}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.md, paddingTop: space.lg, gap: space.md },
  strip: { flexDirection: 'row', gap: 6 },
  stripCell: {
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    gap: 2,
  },
  stripToday: { borderWidth: 1.5, borderColor: colors.primary },
  stripDay: { fontFamily: fonts.extrabold, fontSize: 12, color: colors.muted },
  stripNum: { fontFamily: fonts.black, fontSize: 18, color: colors.text },
  dots: { flexDirection: 'row', gap: 3, height: 6, alignItems: 'center' },
  dot: { width: 5, height: 5, borderRadius: 3 },
  avatarRing: { borderWidth: 2, borderColor: colors.bg, borderRadius: 20 },
  dayCard: { flexDirection: 'row', gap: space.md, paddingVertical: 14 },
  daySelected: { borderWidth: 1.5, borderColor: '#FFC9B8' },
  dayCol: { width: 44, alignItems: 'center', gap: 2 },
  dayShort: { fontFamily: fonts.extrabold, fontSize: 12, color: colors.muted, textTransform: 'uppercase' },
  dayNum: { fontFamily: fonts.black, fontSize: 20, color: colors.text },
  todayNum: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  event: { flexDirection: 'row', gap: 10 },
  eventBar: { width: 4, borderRadius: 2 },
  eventTime: { fontFamily: fonts.extrabold, fontSize: 13, color: colors.muted, fontVariant: ['tabular-nums'] },
  who: { fontFamily: fonts.bold, fontSize: 12, color: colors.text },
  // zone de toucher d'au moins 44 dp
  free: { minHeight: 44, justifyContent: 'center' },
  fab: { position: 'absolute', right: 20, bottom: 28, borderRadius: 32 },
  fabInner: { width: 62, height: 62, borderRadius: 31, alignItems: 'center', justifyContent: 'center' },
});
