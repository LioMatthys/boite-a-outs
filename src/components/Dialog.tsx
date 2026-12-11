import { useEffect, useState, useSyncExternalStore } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, View } from 'react-native';
import { makeParentQuestion } from '@/data/parentGate';
import { tr, useT } from '@/i18n';
import { GradientName, colors, radius, shadow, space } from '@/theme';
import { Button, IconBadge, IconName, T } from './ui';

/**
 * Fenêtres au style de l'app, à la place de l'Alert native d'Android :
 * `confirmDialog(...)` pour une question (deux boutons), `showMessage(...)` pour une simple information.
 * Elles s'ouvrent depuis n'importe où ; <DialogHost /> est monté une fois dans le layout racine.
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
  /** question à choix : confirmé seulement si on touche `choices[correct]` (barrière parentale) */
  quiz?: { choices: string[]; correct: number };
  /** simple information : un seul bouton (`confirmLabel`, « OK » par défaut) */
  info?: boolean;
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

export type MessageOptions = Pick<DialogOptions, 'title' | 'message' | 'confirmLabel' | 'icon' | 'gradient'>;

/** Information au style de l'app (remplace un Alert.alert à un seul bouton). Se résout à la fermeture. */
export function showMessage(options: MessageOptions): Promise<void> {
  return confirmDialog({ icon: 'information', ...options, info: true }).then(() => undefined);
}

/**
 * Barrière parentale avant un achat ou une sortie de l'app : une multiplication à choix.
 * Résout `true` seulement si la bonne réponse est touchée.
 */
export function confirmParent(): Promise<boolean> {
  const q = makeParentQuestion();
  return confirmDialog({
    title: tr({ fr: 'Réservé aux parents', es: 'Solo para padres' }),
    message: tr({ fr: `Combien font ${q.a} × ${q.b} ?`, es: `¿Cuánto es ${q.a} × ${q.b}?` }),
    icon: 'lock-closed',
    quiz: { choices: q.choices.map(String), correct: q.choices.indexOf(q.answer) },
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
          {d.quiz ? (
            <>
              <View style={styles.actions}>
                {d.quiz.choices.map((label, i) => (
                  <Button
                    key={label}
                    title={label}
                    variant="secondary"
                    size="lg"
                    onPress={() => close(d.id, i === d.quiz?.correct)}
                    style={{ flex: 1 }}
                  />
                ))}
              </View>
              <Button title={cancelLabel} variant="ghost" size="sm" onPress={cancel} />
            </>
          ) : d.info ? (
            <View style={styles.actions}>
              <Button
                title={d.confirmLabel ?? t({ fr: 'OK', es: 'Aceptar' })}
                gradient={d.gradient}
                onPress={() => close(d.id, true)}
                style={{ flex: 1 }}
              />
            </View>
          ) : (
            <View style={styles.actions}>
              <Button title={cancelLabel} variant="secondary" onPress={cancel} style={{ flex: 1 }} />
              <Button
                title={d.confirmLabel ?? t({ fr: 'OK', es: 'Aceptar' })}
                variant={d.destructive ? 'danger' : 'primary'}
                gradient={d.gradient}
                onPress={() => close(d.id, true)}
                style={{ flex: 1 }}
              />
            </View>
          )}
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
