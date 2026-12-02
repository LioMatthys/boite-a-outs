import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { L, Lang, useLang, useT } from '@/i18n';
import { useStoredState } from '@/storage/useStoredState';
import { colors, fonts, personColor, radius } from '@/theme';
import { Avatar, Card, IconButton, Input, Row, T } from './ui';

const DEFAULT_PLAYERS: L<string[]> = { fr: ['Joueur 1', 'Joueur 2'], es: ['Jugador 1', 'Jugador 2'] };

/**
 * Noms par défaut affichés dans la langue courante : un nom encore égal à celui que l'appli a créé
 * (en français ou en espagnol) est remplacé par sa version dans `lang`. Les noms saisis ne changent pas.
 */
export function localizeNames(names: string[], defaults: L<string[]>, lang: Lang): string[] {
  if (!Array.isArray(names)) return names;
  const out = names.map((n) => {
    const i = defaults.fr.indexOf(n) >= 0 ? defaults.fr.indexOf(n) : defaults.es.indexOf(n);
    const target = i >= 0 ? defaults[lang][i] : undefined;
    // pas de doublon si l'utilisateur a déjà saisi ce nom à la main
    return target && target !== n && !names.includes(target) ? target : n;
  });
  return out.some((n, i) => n !== names[i]) ? out : names;
}

/**
 * Liste de noms enregistrée (joueurs, équipes, entrées de la roue…).
 * `initial` peut être donné dans chaque langue (`{ fr: [...], es: [...] }`) : ces noms par défaut
 * s'affichent alors dans la langue courante tant que l'utilisateur ne les a pas changés.
 */
export function usePlayers(
  key = 'jeux.players',
  initial: string[] | L<string[]> = DEFAULT_PLAYERS,
): [string[], (next: string[] | ((prev: string[]) => string[])) => void, boolean] {
  const lang = useLang();
  const localized = !Array.isArray(initial);
  // sérialisé : une valeur littérale passée à chaque rendu garde des dépendances stables
  const defaults = localized ? JSON.stringify(initial) : '';
  const [stored, setStored, loaded] = useStoredState<string[]>(key, localized ? initial[lang] : initial);
  const names = useMemo(
    () => (defaults ? localizeNames(stored, JSON.parse(defaults) as L<string[]>, lang) : stored),
    [stored, defaults, lang],
  );
  return [names, setStored, loaded];
}

/** Comparaison des noms : sans espaces autour, sans tenir compte des majuscules. */
const sameName = (a: string, b: string) => a.trim().toLocaleLowerCase('fr') === b.trim().toLocaleLowerCase('fr');

export function PlayersEditor({
  players,
  onChange,
  title,
  placeholder,
  min = 1,
  disabled = false,
}: {
  players: string[];
  onChange: (p: string[]) => void;
  /** déjà traduit ; par défaut « Joueurs » */
  title?: string;
  /** déjà traduit ; par défaut « Prénom » */
  placeholder?: string;
  min?: number;
  /** lecture seule (ex. pendant que la roue tourne) */
  disabled?: boolean;
}) {
  const t = useT();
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
        <T variant="h3">{title ?? t({ fr: 'Joueurs', es: 'Jugadores' })}</T>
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
                accessibilityLabel={t({ fr: `Retirer ${p}`, es: `Quitar a ${p}` })}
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
          placeholder={placeholder ?? t({ fr: 'Prénom', es: 'Nombre' })}
          value={name}
          editable={!disabled}
          onChangeText={(v) => {
            setName(v);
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
          accessibilityLabel={t({ fr: 'Ajouter', es: 'Añadir' })}
        />
      </Row>
      {dup && (
        <T variant="caption" color={colors.danger} accessibilityLiveRegion="polite">
          {t({ fr: `« ${name.trim()} » est déjà dans la liste.`, es: `«${name.trim()}» ya está en la lista.` })}
        </T>
      )}
    </Card>
  );
}
