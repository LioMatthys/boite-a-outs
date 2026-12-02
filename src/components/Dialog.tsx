import { useEffect, useState, useSyncExternalStore } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useT } from '@/i18n';
import { GradientName, colors, radius, shadow, space } from '@/theme';
import { Button, IconBadge, IconName, T } from './ui';

/**
 * Fenêtre de confirmation au style de l'app (remplace l'Alert native d'Android).
 * `confirmDialog(...)` l'ouvre depuis n'importe où ; <DialogHost /> est monté une fois dans le layout racine.
 * Les textes passés sont déjà traduits par l'appelant ; seuls les boutons par défaut le sont ici.
 */
export type DialogOptions = {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  icon?: IconName;
  gradient?: GradientName;
  /** action qui fait perdre quelque chose : bouton rouge */
  destructive?: boolean;
};

type Pending = DialogOptions & { id: number; resolve: (ok: boolean) => void };

let current: Pending | null = null;
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

/** Ouvre la fenêtre ; résout `true` si l'utilisateur confirme, `false` sinon. */
export function confirmDialog(options: DialogOptions): Promise<boolean> {
  return new Promise((resolve) => {
    // une seule fenêtre à la fois : la précédente vaut « annuler »
    current?.resolve(false);
    current = { ...options, id: nextId++, resolve };
    emit();
  });
}

function close(id: number, ok: boolean) {
  if (!current || current.id !== id) return;
  const { resolve } = current;
  current = null;
  emit();
  resolve(ok);
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export function DialogHost() {
  const d = useSyncExternalStore(subscribe, () => current);
  const scale = useState(() => new Animated.Value(0.9))[0];
  const t = useT();

  // la carte arrive en rebondissant à chaque nouvelle fenêtre
  useEffect(() => {
    if (!d) return;
    scale.setValue(0.9);
    const anim = Animated.timing(scale, { toValue: 1, duration: 220, easing: Easing.out(Easing.back(1.6)), useNativeDriver: true });
    anim.start();
    return () => anim.stop();
  }, [d, scale]);

  if (!d) return null;
  const cancel = () => close(d.id, false);
  const cancelLabel = d.cancelLabel ?? t({ fr: 'Annuler', es: 'Cancelar' });
  return (
    <Modal
      visible
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      supportedOrientations={['portrait', 'landscape']}
      onRequestClose={cancel}
    >
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={cancel} accessibilityLabel={cancelLabel} />
        <Animated.View style={[styles.card, shadow.float, { transform: [{ scale }] }]} accessibilityViewIsModal>
          <IconBadge
            icon={d.icon ?? (d.destructive ? 'exit-outline' : 'help')}
            gradient={d.gradient ?? (d.destructive ? 'danger' : 'brand')}
            size={56}
          />
          <T variant="title" center>
            {d.title}
          </T>
          {d.message ? (
            <T variant="body" center>
              {d.message}
            </T>
          ) : null}
          <View style={styles.actions}>
            <Button
              title={cancelLabel}
              variant="secondary"
              onPress={cancel}
              style={{ flex: 1 }}
            />
            <Button
              title={d.confirmLabel ?? t({ fr: 'OK', es: 'Aceptar' })}
              variant={d.destructive ? 'danger' : 'primary'}
              gradient={d.gradient}
              onPress={() => close(d.id, true)}
              style={{ flex: 1 }}
            />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay, alignItems: 'center', justifyContent: 'center', padding: space.lg },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: space.lg,
    alignItems: 'center',
    gap: space.sm + 2,
  },
  actions: { flexDirection: 'row', gap: space.sm + 2, alignSelf: 'stretch', marginTop: space.sm },
});
