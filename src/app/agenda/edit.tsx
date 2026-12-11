import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { confirmDialog, showMessage } from '@/components/Dialog';
import { Button, Card, Chip, Gradient, IconButton, Input, Row, Screen, Section, Stepper, T, ToggleRow } from '@/components/ui';
import {
  AgendaEvent,
  DAYS,
  DAY_LETTERS,
  Reminder,
  addDays,
  dayLabel,
  fromKey,
  mondayOf,
  toKey,
  uid,
  useAgenda,
} from '@/data/agenda';
import { ensureNotificationPermission, reminderOptions } from '@/data/reminders';
import { useConfirmLeave } from '@/hooks/useConfirmLeave';
import { useToday } from '@/hooks/useToday';
import { L, useLang, useT } from '@/i18n';
import { colors, fonts, radius } from '@/theme';

const SUGGESTIONS: L<string[]> = {
  fr: ['École', 'Sport', 'Piscine', 'Musique', 'Anniversaire', 'Médecin', 'Goûter chez…', 'Courses'],
  es: ['Cole', 'Deporte', 'Piscina', 'Música', 'Cumpleaños', 'Médico', 'Merienda en casa de…', 'Compras'],
};
const QUICK_TIMES: [number, number][] = [[8, 30], [12, 0], [16, 30], [18, 0]];

export default function EditEvent() {
  const params = useLocalSearchParams<{ id?: string; date?: string }>();
  const agenda = useAgenda();
  if (!agenda.loaded) return null;
  const existing = params.id ? agenda.events.find((e) => e.id === params.id) : undefined;
  // clé = paramètre de route (et non l'événement) : une suppression ne remonte pas un formulaire vide
  return <EventForm key={params.id ?? 'new'} existing={existing} defaultDate={params.date} />;
}

function EventForm({ existing: found, defaultDate }: { existing?: AgendaEvent; defaultDate?: string }) {
  const { members, saveEvent, deleteEvent } = useAgenda();
  const t = useT();
  const lang = useLang();
  const today = useToday();
  // figé à l'ouverture : l'écran ne change pas pendant sa fermeture après une suppression
  const [existing] = useState(found);
  const [h0, m0] = existing?.time ? existing.time.split(':').map(Number) : [17, 0];

  const [title, setTitle] = useState(existing?.title ?? '');
  const [date, setDate] = useState(() => existing?.date ?? defaultDate ?? toKey(new Date()));
  const [allDay, setAllDay] = useState(existing ? !existing.time : false);
  const [hour, setHour] = useState(h0);
  const [minute, setMinute] = useState(m0);
  const [memberIds, setMemberIds] = useState<string[]>(existing?.memberIds ?? []);
  const [weekly, setWeekly] = useState(existing?.weekly ?? false);
  const [note, setNote] = useState(existing?.note ?? '');
  const [reminder, setReminder] = useState<Reminder | undefined>(existing?.reminder);

  // modifications non enregistrées → confirmation avant de quitter
  const draft = JSON.stringify([title, date, allDay, hour, minute, memberIds, weekly, note, reminder]);
  const [initialDraft] = useState(draft);
  const [leaving, setLeaving] = useState(false);
  useConfirmLeave(
    !leaving && draft !== initialDraft,
    t({ fr: 'Quitter sans enregistrer ?', es: '¿Salir sin guardar?' }),
    t({ fr: 'Vos modifications seront perdues.', es: 'Se perderán los cambios.' }),
  );
  // on ne quitte qu'une fois la protection levée (après le rendu), sinon la confirmation s'afficherait
  useEffect(() => {
    if (leaving) router.back();
  }, [leaving]);

  const time = allDay ? undefined : `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  const reminders = reminderOptions(time);
  // un rappel qui n'a plus de sens (ex. « 15 min avant » passé en journée entière) est ignoré
  const activeReminder = reminders.some((r) => r.key === reminder) ? reminder : undefined;

  const pickReminder = async (r: Reminder | undefined) => {
    if (r && !(await ensureNotificationPermission())) {
      void showMessage({
        title: t({ fr: 'Notifications désactivées', es: 'Notificaciones desactivadas' }),
        message: t({
          fr: 'Autorisez les notifications de l’app dans les réglages du téléphone pour recevoir les rappels.',
          es: 'Permite las notificaciones de la app en los ajustes del teléfono para recibir los recordatorios.',
        }),
        icon: 'notifications-off-outline',
      });
      return;
    }
    setReminder(r);
  };

  const d = fromKey(date);
  const monday = mondayOf(d);
  const week = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const todayKey = toKey(today);

  const save = () => {
    if (!title.trim()) {
      void showMessage({
        title: t({ fr: 'Il manque un titre', es: 'Falta un título' }),
        message: t({ fr: 'Par exemple « Piscine » ou « Anniversaire de Tom ».', es: 'Por ejemplo, «Piscina» o «Cumpleaños de Hugo».' }),
        icon: 'create-outline',
      });
      return;
    }
    saveEvent({
      id: existing?.id ?? uid(),
      title: title.trim(),
      date,
      time,
      memberIds,
      weekly,
      note: note.trim() || undefined,
      reminder: activeReminder,
    });
    setLeaving(true);
  };

  const remove = () => {
    if (!existing) return;
    void confirmDialog({
      title: t({ fr: 'Supprimer cet événement ?', es: '¿Eliminar este evento?' }),
      message: existing.weekly ? t({ fr: 'Il sera retiré de toutes les semaines.', es: 'Se quitará de todas las semanas.' }) : undefined,
      confirmLabel: t({ fr: 'Supprimer', es: 'Eliminar' }),
      icon: 'trash-outline',
      destructive: true,
    }).then((ok) => {
      if (!ok) return;
      deleteEvent(existing.id);
      setLeaving(true);
    });
  };

  return (
    <Screen
      footer={
        <Row>
          {existing && (
            <IconButton
              icon="trash-outline"
              color={colors.danger}
              size={54}
              onPress={remove}
              accessibilityLabel={t({ fr: 'Supprimer', es: 'Eliminar' })}
            />
          )}
          <Button title={t({ fr: 'Enregistrer', es: 'Guardar' })} icon="checkmark" size="lg" onPress={save} style={{ flex: 1 }} />
        </Row>
      }
    >
      <Stack.Screen
        options={{ title: existing ? t({ fr: 'Modifier', es: 'Editar' }) : t({ fr: 'Nouvel événement', es: 'Nuevo evento' }) }}
      />

      <Section title={t({ fr: 'Quoi ?', es: '¿Qué?' })}>
        <Input
          placeholder={t({ fr: 'Judo, dentiste, goûter…', es: 'Judo, dentista, merienda…' })}
          value={title}
          onChangeText={setTitle}
          autoFocus={!existing}
          accessibilityLabel={t({ fr: 'Titre de l’événement', es: 'Título del evento' })}
          style={{ fontSize: 20, fontFamily: fonts.bold, paddingVertical: 14 }}
        />
        {!existing && (
          <Row wrap gap={6}>
            {SUGGESTIONS[lang].map((s) => (
              <Chip key={s} label={s} selected={title === s} gradient="agenda" onPress={() => setTitle(s)} />
            ))}
          </Row>
        )}
      </Section>

      <Section title={t({ fr: 'Quand ?', es: '¿Cuándo?' })}>
        <Card>
          <Row between>
            <IconButton
              icon="chevron-back"
              size={36}
              onPress={() => setDate(toKey(addDays(d, -7)))}
              accessibilityLabel={t({ fr: 'Semaine précédente', es: 'Semana anterior' })}
            />
            <T variant="h3">{dayLabel(d, lang)}</T>
            <IconButton
              icon="chevron-forward"
              size={36}
              onPress={() => setDate(toKey(addDays(d, 7)))}
              accessibilityLabel={t({ fr: 'Semaine suivante', es: 'Semana siguiente' })}
            />
          </Row>
          <Row gap={6}>
            {week.map((wd, i) => {
              const key = toKey(wd);
              const on = key === date;
              const inner = (
                <>
                  <Text style={[styles.wdLetter, on && { color: 'rgba(255,255,255,0.9)' }]}>{DAY_LETTERS[lang][i]}</Text>
                  <Text style={[styles.wdNum, on && { color: colors.white }, key === todayKey && !on && { color: colors.primaryText }]}>
                    {wd.getDate()}
                  </Text>
                </>
              );
              return (
                <Pressable
                  key={key}
                  onPress={() => setDate(key)}
                  style={{ flex: 1 }}
                  accessibilityRole="button"
                  accessibilityLabel={`${DAYS[lang][i]} ${wd.getDate()}`}
                  accessibilityState={{ selected: on }}
                >
                  {on ? (
                    <Gradient name="agenda" style={styles.wd}>
                      {inner}
                    </Gradient>
                  ) : (
                    <View style={[styles.wd, { backgroundColor: colors.surfaceAlt }]}>{inner}</View>
                  )}
                </Pressable>
              );
            })}
          </Row>
          <ToggleRow
            icon="repeat"
            label={t({ fr: 'Toutes les semaines', es: 'Cada semana' })}
            value={weekly}
            onChange={setWeekly}
          />
        </Card>
      </Section>

      <Section title={t({ fr: 'À quelle heure ?', es: '¿A qué hora?' })}>
        <Card>
          <ToggleRow
            icon="sunny-outline"
            label={t({ fr: 'Toute la journée', es: 'Todo el día' })}
            value={allDay}
            onChange={setAllDay}
          />
          {!allDay && (
            <>
              <Row style={{ justifyContent: 'space-around' }}>
                <Stepper
                  value={hour}
                  onChange={setHour}
                  min={0}
                  max={23}
                  format={(v) => `${v} h`}
                  label={t({ fr: 'l’heure', es: 'la hora' })}
                />
                <Stepper
                  value={minute}
                  onChange={setMinute}
                  min={0}
                  max={55}
                  step={5}
                  format={(v) => String(v).padStart(2, '0')}
                  label={t({ fr: 'les minutes', es: 'los minutos' })}
                />
              </Row>
              <Row gap={6} style={{ justifyContent: 'center' }}>
                {QUICK_TIMES.map(([h, m]) => (
                  <Chip
                    key={`${h}${m}`}
                    label={`${h}:${String(m).padStart(2, '0')}`}
                    selected={hour === h && minute === m}
                    gradient="agenda"
                    onPress={() => {
                      setHour(h);
                      setMinute(m);
                    }}
                  />
                ))}
              </Row>
            </>
          )}
        </Card>
      </Section>

      <Section title={t({ fr: 'Rappel', es: 'Recordatorio' })}>
        <Row wrap gap={6}>
          <Chip
            label={t({ fr: 'Aucun', es: 'Ninguno' })}
            icon="notifications-off-outline"
            selected={!activeReminder}
            gradient="agenda"
            onPress={() => pickReminder(undefined)}
          />
          {reminders.map((r) => (
            <Chip
              key={r.key}
              label={t(r.label)}
              icon="notifications-outline"
              selected={activeReminder === r.key}
              gradient="agenda"
              onPress={() => pickReminder(r.key)}
            />
          ))}
        </Row>
      </Section>

      <Section title={t({ fr: 'Pour qui ?', es: '¿Para quién?' })}>
        <Row wrap gap={6}>
          {members.map((m) => (
            <Chip
              key={m.id}
              label={m.name}
              color={m.color}
              selected={memberIds.includes(m.id)}
              onPress={() => setMemberIds((ids) => (ids.includes(m.id) ? ids.filter((x) => x !== m.id) : [...ids, m.id]))}
            />
          ))}
        </Row>
      </Section>

      <Section title={t({ fr: 'Note', es: 'Nota' })}>
        <Input
          placeholder={t({ fr: 'Apporter le maillot, adresse…', es: 'Llevar el bañador, dirección…' })}
          value={note}
          onChangeText={setNote}
          multiline
          accessibilityLabel={t({ fr: 'Note', es: 'Nota' })}
          style={{ minHeight: 70 }}
        />
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wd: { alignItems: 'center', paddingVertical: 8, borderRadius: radius.md },
  wdLetter: { fontFamily: fonts.extrabold, fontSize: 11, color: colors.muted },
  wdNum: { fontFamily: fonts.black, fontSize: 16, color: colors.text },
});

