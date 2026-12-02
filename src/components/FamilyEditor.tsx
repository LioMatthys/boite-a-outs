import { useState } from 'react';
import { Alert, Pressable } from 'react-native';
import { Member, newMember } from '@/data/agenda';
import { useT } from '@/i18n';
import { colors, personColor } from '@/theme';
import { Avatar, Card, IconButton, Input, Row, T } from './ui';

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
  const [name, setName] = useState('');
  const add = () => {
    if (!name.trim()) return;
    onChange([...members, newMember(name, members.length)]);
    setName('');
  };
  const cycleColor = (m: Member) => {
    const i = colors.people.indexOf(m.color);
    onChange(members.map((x) => (x.id === m.id ? { ...x, color: personColor(i + 1) } : x)));
  };
  // retrait irréversible : on demande confirmation
  const remove = (m: Member) => {
    Alert.alert(
      t({ fr: `Retirer ${m.name} ?`, es: `¿Quitar a ${m.name}?` }),
      t({
        fr: 'Son tableau de gommettes et sa place dans l’agenda seront perdus.',
        es: 'Se perderán su tabla de pegatinas y su lugar en la agenda.',
      }),
      [
        { text: t({ fr: 'Annuler', es: 'Cancelar' }), style: 'cancel' },
        {
          text: t({ fr: 'Retirer', es: 'Quitar' }),
          style: 'destructive',
          onPress: () => onChange(members.filter((x) => x.id !== m.id)),
        },
      ],
    );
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
      <Row>
        <Input
          style={{ flex: 1 }}
          placeholder={t({ fr: 'Prénom (ex. Léa)', es: 'Nombre (p. ej. Lucía)' })}
          value={name}
          onChangeText={setName}
          onSubmitEditing={add}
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
    </Card>
  );
}
