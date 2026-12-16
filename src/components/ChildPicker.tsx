import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';
import { Member } from '@/data/agenda';
import { useT } from '@/i18n';
import { LockBadge } from '@/premium/PremiumGate';
import { colors, radius, space } from '@/theme';
import { Avatar, T } from './ui';

const AVATAR = 56;

/** Choix d'un enfant par son avatar, avec une dernière pastille « + » pour en ajouter un. */
export function ChildPicker({
  members,
  value,
  onChange,
  isLocked,
  adding,
  onAdd,
}: {
  members: Member[];
  /** identifiant de l'enfant choisi */
  value: string | undefined;
  onChange: (id: string) => void;
  /** enfant réservé à Tribukit Famille, d'après sa place dans la famille : un cadenas sur son avatar */
  isLocked?: (index: number) => boolean;
  /** le formulaire d'ajout est ouvert : la pastille « + » sert à le fermer */
  adding: boolean;
  onAdd: () => void;
}) {
  const t = useT();
  return (
    <View style={styles.row}>
      {members.map((m, i) => {
        const on = m.id === value;
        const locked = !!isLocked?.(i);
        return (
          <Pressable
            key={m.id}
            accessibilityRole="button"
            accessibilityLabel={
              locked ? t({ fr: `${m.name}, réservé à Tribukit Famille`, es: `${m.name}, solo con Tribukit Familia` }) : m.name
            }
            accessibilityState={{ selected: on }}
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              onChange(m.id);
            }}
            style={({ pressed }) => [styles.item, { transform: [{ scale: pressed ? 0.95 : 1 }] }]}
          >
            <View style={[styles.ring, on && { borderColor: m.color }]}>
              <Avatar name={m.name} color={m.color} size={AVATAR} />
              {locked && <LockBadge style={styles.lock} />}
            </View>
            <T variant="label" numberOfLines={1} color={on ? colors.text : colors.textSoft}>
              {m.name}
            </T>
          </Pressable>
        );
      })}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          adding ? t({ fr: 'Fermer l’ajout d’un enfant', es: 'Cerrar' }) : t({ fr: 'Ajouter un enfant', es: 'Añadir un niño' })
        }
        accessibilityState={{ expanded: adding }}
        onPress={onAdd}
        style={({ pressed }) => [styles.item, { transform: [{ scale: pressed ? 0.95 : 1 }] }]}
      >
        <View style={styles.ring}>
          <View style={styles.add}>
            <Ionicons name={adding ? 'close' : 'add'} size={26} color={colors.primaryText} />
          </View>
        </View>
        <T variant="label" numberOfLines={1} color={colors.primaryText}>
          {adding ? t({ fr: 'Fermer', es: 'Cerrar' }) : t({ fr: 'Enfant', es: 'Niño' })}
        </T>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  item: { width: 76, alignItems: 'center', gap: 4 },
  ring: { padding: 3, borderRadius: radius.pill, borderWidth: 3, borderColor: 'transparent' },
  lock: { position: 'absolute', top: 0, right: 0 },
  add: {
    width: AVATAR,
    height: AVATAR,
    borderRadius: AVATAR / 2,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.primaryText,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
