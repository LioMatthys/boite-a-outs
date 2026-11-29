import { useState } from 'react';
import { Alert, Pressable } from 'react-native';
import { Member, uid } from '@/data/agenda';
import { colors, personColor } from '@/theme';
import { Avatar, Card, IconButton, Input, Row, T } from './ui';

/** Membres de la famille (agenda, routines, gommettes). */
export function FamilyEditor({
  members,
  onChange,
  title = 'Membres de la famille',
}: {
  members: Member[];
  onChange: (m: Member[]) => void;
  title?: string;
}) {
  const [name, setName] = useState('');
  const add = () => {
    if (!name.trim()) return;
    onChange([...members, { id: uid(), name: name.trim(), color: personColor(members.length) }]);
    setName('');
  };
  const cycleColor = (m: Member) => {
    const i = colors.people.indexOf(m.color);
    onChange(members.map((x) => (x.id === m.id ? { ...x, color: personColor(i + 1) } : x)));
  };
  // retrait irréversible : on demande confirmation
  const remove = (m: Member) => {
    Alert.alert(`Retirer ${m.name} ?`, 'Son tableau de gommettes et sa place dans l’agenda seront perdus.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Retirer', style: 'destructive', onPress: () => onChange(members.filter((x) => x.id !== m.id)) },
    ]);
  };
  return (
    <Card>
      <T variant="h3">{title}</T>
      <T variant="caption">Touchez un avatar pour changer sa couleur.</T>
      {members.map((m) => (
        <Row key={m.id} between>
          <Row gap={12} style={{ flex: 1 }}>
            <Pressable
              onPress={() => cycleColor(m)}
              hitSlop={4}
              accessibilityRole="button"
              accessibilityLabel={`Changer la couleur de ${m.name}`}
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
              accessibilityLabel={`Retirer ${m.name}`}
            />
          )}
        </Row>
      ))}
      <Row>
        <Input
          style={{ flex: 1 }}
          placeholder="Prénom (ex. Léa)"
          value={name}
          onChangeText={setName}
          onSubmitEditing={add}
          returnKeyType="done"
          accessibilityLabel="Prénom du nouveau membre"
        />
        <IconButton icon="add" onPress={add} bg={colors.primary} color={colors.white} size={46} accessibilityLabel="Ajouter" />
      </Row>
    </Card>
  );
}
