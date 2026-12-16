import { useState } from 'react';
import { Pressable } from 'react-native';
import { Member, newMember } from '@/data/agenda';
import { useT } from '@/i18n';
import { colors, personColor } from '@/theme';
import { confirmDialog } from './Dialog';
import { Avatar, Card, IconButton, Input, Row, T } from './ui';

/** Champ « prénom » et bouton « + » : ajoute un enfant à la famille (Réglages, gommettes, agenda, routines). */
export function AddChildRow({
  members,
  onChange,
  onAdded,
  autoFocus,
}: {
  members: Member[];
  onChange: (m: Member[]) => void;
  onAdded?: (m: Member) => void;
  autoFocus?: boolean;
}) {
  const t = useT();
  const [name, setName] = useState('');
  const add = () => {
    if (!name.trim()) return;
    const child = newMember(name, members.length);
    onChange([...members, child]);
    setName('');
    onAdded?.(child);
  };
  return (
    <Row>
      <Input
        style={{ flex: 1 }}
        placeholder={t({ fr: 'Prénom (ex. Léa)', es: 'Nombre (p. ej. Lucía)' })}
        value={name}
        onChangeText={setName}
        onSubmitEditing={add}
        autoFocus={autoFocus}
        autoCapitalize="words"
        returnKeyType="done"
        accessibilityLabel={t({ fr: 'Prénom du nouvel enfant', es: 'Nombre del nuevo niño' })}
      />
      <IconButton
        icon="add"
        onPress={add}
        bg={colors.primary}
        color={colors.white}
        size={46}
        accessibilityLabel={t({ fr: 'Ajouter', es: 'Añadir' })}
      />
    </Row>
  );
}

/**
 * Enfants de la famille (agenda, routines, gommettes). `title` : déjà traduit par l'appelant.
 * Il en reste toujours au moins un : le dernier ne peut pas être retiré.
 */
export function FamilyEditor({
  members,
  onChange,
  title,
}: {
  members: Member[];
  onChange: (m: Member[]) => void;
  title?: string;
}) {
  const t = useT();
  const cycleColor = (m: Member) => {
    const i = colors.people.indexOf(m.color);
    onChange(members.map((x) => (x.id === m.id ? { ...x, color: personColor(i + 1) } : x)));
  };
  // retrait irréversible : on demande confirmation
  const remove = (m: Member) => {
    void confirmDialog({
      title: t({ fr: `Retirer ${m.name} ?`, es: `¿Quitar a ${m.name}?` }),
      message: t({
        fr: 'Ses routines, son tableau de gommettes et sa place dans l’agenda seront perdus.',
        es: 'Se perderán sus rutinas, su tabla de pegatinas y su lugar en la agenda.',
      }),
      confirmLabel: t({ fr: 'Retirer', es: 'Quitar' }),
      icon: 'person-remove-outline',
      destructive: true,
    }).then((ok) => ok && onChange(members.filter((x) => x.id !== m.id)));
  };
  return (
    <Card>
      <T variant="h3">{title ?? t({ fr: 'Vos enfants', es: 'Tus hijos' })}</T>
      <T variant="caption">{t({ fr: 'Touchez un avatar pour changer sa couleur.', es: 'Toca un avatar para cambiar su color.' })}</T>
      {members.map((m) => (
        <Row key={m.id} between>
          <Row gap={12} style={{ flex: 1 }}>
            <Pressable
              onPress={() => cycleColor(m)}
              hitSlop={4}
              accessibilityRole="button"
              accessibilityLabel={t({ fr: `Changer la couleur de ${m.name}`, es: `Cambiar el color de ${m.name}` })}
            >
              <Avatar name={m.name} color={m.color} />
            </Pressable>
            <T variant="h3" style={{ flex: 1 }} numberOfLines={1}>
              {m.name}
            </T>
          </Row>
          {members.length > 1 && (
            <IconButton
              icon="trash-outline"
              size={36}
              color={colors.danger}
              onPress={() => remove(m)}
              accessibilityLabel={t({ fr: `Retirer ${m.name}`, es: `Quitar a ${m.name}` })}
            />
          )}
        </Row>
      ))}
      <AddChildRow members={members} onChange={onChange} />
    </Card>
  );
}
