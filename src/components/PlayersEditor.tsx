import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useStoredState } from '@/storage/useStoredState';
import { colors, fonts, personColor, radius } from '@/theme';
import { Avatar, Card, IconButton, Input, Row, T } from './ui';

export function usePlayers(key = 'jeux.players', initial = ['Joueur 1', 'Joueur 2']) {
  return useStoredState<string[]>(key, initial);
}

/** Comparaison des noms : sans espaces autour, sans tenir compte des majuscules. */
const sameName = (a: string, b: string) => a.trim().toLocaleLowerCase('fr') === b.trim().toLocaleLowerCase('fr');

export function PlayersEditor({
  players,
  onChange,
  title = 'Joueurs',
  placeholder = 'Prénom',
  min = 1,
  disabled = false,
}: {
  players: string[];
  onChange: (p: string[]) => void;
  title?: string;
  placeholder?: string;
  min?: number;
  /** lecture seule (ex. pendant que la roue tourne) */
  disabled?: boolean;
}) {
  const [name, setName] = useState('');
  const [dup, setDup] = useState(false);
  const add = () => {
    const n = name.trim();
    if (!n || disabled) return;
    // doublon : on n'ajoute pas et on garde le texte pour le corriger
    if (players.some((p) => sameName(p, n))) {
      setDup(true);
      return;
    }
    onChange([...players, n]);
    setName('');
    setDup(false);
  };
  const canRemove = !disabled && players.length > min;
  return (
    <Card style={disabled ? { opacity: 0.6 } : undefined}>
      <Row between>
        <T variant="h3">{title}</T>
        <T variant="caption">{players.length}</T>
      </Row>
      <Row wrap gap={8}>
        {players.map((p, i) => (
          <View
            key={`${p}-${i}`}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              paddingLeft: 4,
              paddingRight: canRemove ? 4 : 12,
              paddingVertical: 4,
              borderRadius: radius.pill,
              backgroundColor: colors.surfaceAlt,
            }}
          >
            <Avatar name={p} color={personColor(i)} size={28} />
            <Text style={{ fontFamily: fonts.bold, fontSize: 14, color: colors.text }}>{p}</Text>
            {canRemove && (
              <Pressable
                // 24 + 2 × 10 = 44 dp de zone tactile
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel={`Retirer ${p}`}
                onPress={() => onChange(players.filter((_, j) => j !== i))}
                style={{ width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }}
              >
                <Ionicons name="close" size={16} color={colors.muted} />
              </Pressable>
            )}
          </View>
        ))}
      </Row>
      <Row>
        <Input
          style={{ flex: 1 }}
          placeholder={placeholder}
          value={name}
          editable={!disabled}
          onChangeText={(t) => {
            setName(t);
            setDup(false);
          }}
          onSubmitEditing={add}
          returnKeyType="done"
          submitBehavior="submit"
        />
        <IconButton
          icon="add"
          onPress={add}
          bg={colors.primary}
          color={colors.white}
          size={46}
          disabled={disabled}
          accessibilityLabel="Ajouter"
        />
      </Row>
      {dup && (
        <T variant="caption" color={colors.danger} accessibilityLiveRegion="polite">
          « {name.trim()} » est déjà dans la liste.
        </T>
      )}
    </Card>
  );
}
