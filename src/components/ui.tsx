import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { HeaderHeightContext } from 'expo-router/react-navigation';
import { ComponentProps, ReactNode, Ref, use, useState } from 'react';
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  ScrollViewInstance,
  StyleProp,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TextInputProps,
  TextProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useT } from '@/i18n';
import { GradientName, TypeVariant, colors, fonts, gradients, radius, shadow, space, type } from '@/theme';
import { Picto, PictoName } from './Picto';

export type IconName = ComponentProps<typeof Ionicons>['name'];

const tap = () => Haptics.selectionAsync().catch(() => {});

// ---------------------------------------------------------------------------
// Texte
// ---------------------------------------------------------------------------
export function T({
  variant = 'body',
  color,
  center,
  style,
  ...rest
}: TextProps & { variant?: TypeVariant; color?: string; center?: boolean }) {
  return (
    <Text
      {...rest}
      style={[type[variant], color ? { color } : null, center ? { textAlign: 'center' } : null, style]}
    />
  );
}

// ---------------------------------------------------------------------------
// Mise en page
// ---------------------------------------------------------------------------

/**
 * Remonte le contenu au-dessus du clavier : en Android edge-to-edge, la fenêtre ne se redimensionne plus.
 * Le clavier est mesuré depuis le haut de l'écran, d'où la hauteur de l'en-tête en décalage.
 */
export function KeyboardAvoid({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const headerHeight = use(HeaderHeightContext) ?? 0;
  return (
    <KeyboardAvoidingView style={[{ flex: 1 }, style]} behavior="padding" keyboardVerticalOffset={headerHeight}>
      {children}
    </KeyboardAvoidingView>
  );
}

export function Screen({
  children,
  scroll = true,
  style,
  contentStyle,
  footer,
  scrollRef,
}: {
  children: ReactNode;
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  /** zone fixée en bas (bouton principal), hors du défilement */
  footer?: ReactNode;
  /** pour faire défiler l'écran par le code (ex. jusqu'au tableau qui vient de gagner une gommette) */
  scrollRef?: Ref<ScrollViewInstance>;
}) {
  return (
    <SafeAreaView style={[styles.screen, style]} edges={['bottom', 'left', 'right']}>
      {/* champs et pied de page restent visibles au-dessus du clavier */}
      <KeyboardAvoid>
        {scroll ? (
          <ScrollView
            ref={scrollRef}
            style={{ flex: 1 }}
            contentContainerStyle={[styles.content, contentStyle]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.content, { flex: 1 }, contentStyle]}>{children}</View>
        )}
        {footer && <View style={styles.footer}>{footer}</View>}
      </KeyboardAvoid>
    </SafeAreaView>
  );
}

export function Row({
  children,
  style,
  gap = space.sm,
  wrap,
  between,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  gap?: number;
  wrap?: boolean;
  between?: boolean;
}) {
  return (
    <View
      style={[
        { flexDirection: 'row', alignItems: 'center', gap },
        wrap && { flexWrap: 'wrap' },
        between && { justifyContent: 'space-between' },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Gradient({
  name = 'brand',
  style,
  children,
  horizontal,
}: {
  name?: GradientName;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  horizontal?: boolean;
}) {
  return (
    <LinearGradient
      colors={gradients[name]}
      start={{ x: 0, y: 0 }}
      end={horizontal ? { x: 1, y: 0 } : { x: 1, y: 1 }}
      style={style}
    >
      {children}
    </LinearGradient>
  );
}

export function Card({
  children,
  style,
  padded = true,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
}) {
  return <View style={[styles.card, padded && { padding: space.md }, style]}>{children}</View>;
}

/** Titre de section discret + action optionnelle à droite. */
export function Section({
  title,
  action,
  onAction,
  children,
  style,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[{ gap: space.sm + 2 }, style]}>
      <Row between>
        <T variant="overline">{title}</T>
        {action && (
          <Pressable onPress={onAction} hitSlop={10} accessibilityRole="button">
            <T variant="label" color={colors.primaryText}>
              {action}
            </T>
          </Pressable>
        )}
      </Row>
      {children}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Boutons
// ---------------------------------------------------------------------------
type BtnVariant = 'primary' | 'secondary' | 'soft' | 'ghost' | 'danger';

export function Button({
  title,
  onPress,
  variant = 'primary',
  gradient = 'brand',
  icon,
  disabled,
  size = 'md',
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: BtnVariant;
  gradient?: GradientName;
  icon?: IconName;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
}) {
  const pad = { sm: 9, md: 14, lg: 18 }[size];
  const fs = { sm: 14, md: 16, lg: 18 }[size];
  const fg =
    variant === 'primary' || variant === 'danger'
      ? colors.white
      : variant === 'ghost'
        ? colors.primaryText
        : variant === 'soft'
          ? colors.primaryText
          : colors.text;
  const inner = (
    <Row gap={8} style={{ justifyContent: 'center', paddingVertical: pad, paddingHorizontal: pad + 6 }}>
      {icon && <Ionicons name={icon} size={fs + 3} color={fg} />}
      <Text style={{ fontFamily: fonts.extrabold, fontSize: fs, color: fg }} numberOfLines={1}>
        {title}
      </Text>
    </Row>
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [
        { borderRadius: radius.pill, opacity: disabled ? 0.45 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
        variant === 'primary' && !disabled && shadow.raised,
        style,
      ]}
    >
      {variant === 'primary' || variant === 'danger' ? (
        <Gradient name={variant === 'danger' ? 'danger' : gradient} horizontal style={styles.btnShape}>
          {inner}
        </Gradient>
      ) : (
        <View
          style={[
            styles.btnShape,
            variant === 'secondary' && { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border },
            variant === 'soft' && { backgroundColor: colors.surfaceAlt },
          ]}
        >
          {inner}
        </View>
      )}
    </Pressable>
  );
}

export function IconButton({
  icon,
  onPress,
  size = 44,
  color = colors.text,
  bg = colors.surfaceAlt,
  disabled,
  style,
  accessibilityLabel,
}: {
  icon: IconName;
  onPress: () => void;
  size?: number;
  color?: string;
  bg?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      hitSlop={6}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: bg,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.35 : 1,
          transform: [{ scale: pressed ? 0.92 : 1 }],
        },
        style,
      ]}
    >
      <Ionicons name={icon} size={size * 0.5} color={color} />
    </Pressable>
  );
}

/** Pastille ronde en dégradé avec une icône (identité de chaque outil). */
export function IconBadge({
  icon,
  gradient = 'brand',
  size = 52,
  style,
}: {
  icon: PictoName;
  gradient?: GradientName;
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Gradient
      name={gradient}
      style={[{ width: size, height: size, borderRadius: size * 0.34, alignItems: 'center', justifyContent: 'center' }, style]}
    >
      <Picto name={icon} size={size * 0.5} color={colors.white} />
    </Gradient>
  );
}

// ---------------------------------------------------------------------------
// Sélection
// ---------------------------------------------------------------------------
export function Chip({
  label,
  selected,
  onPress,
  gradient = 'brand',
  color,
  icon,
  style,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  gradient?: GradientName;
  /** couleur pleine (membres, joueurs) au lieu d'un dégradé */
  color?: string;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}) {
  const fg = selected ? colors.white : colors.textSoft;
  const content = (
    <Row gap={6} style={styles.chipInner}>
      {color && !selected && <View style={[styles.dot, { backgroundColor: color }]} />}
      {icon && <Ionicons name={icon} size={15} color={fg} />}
      <Text style={{ fontFamily: fonts.bold, fontSize: 14, color: fg }}>{label}</Text>
    </Row>
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      // pastille de ~37 dp : zone de toucher portée à 44 dp
      hitSlop={4}
      onPress={() => {
        tap();
        onPress?.();
      }}
      style={({ pressed }) => [{ borderRadius: radius.pill, transform: [{ scale: pressed ? 0.96 : 1 }] }, style]}
    >
      {selected ? (
        color ? (
          <View style={[styles.chip, { backgroundColor: color }]}>{content}</View>
        ) : (
          <Gradient name={gradient} horizontal style={styles.chip}>
            {content}
          </Gradient>
        )
      ) : (
        <View style={[styles.chip, { backgroundColor: colors.surfaceAlt }]}>{content}</View>
      )}
    </Pressable>
  );
}

/** Contrôle segmenté (onglets). */
export function Segmented<K extends string>({
  options,
  value,
  onChange,
}: {
  options: { key: K; label: string; icon?: IconName }[];
  value: K;
  onChange: (k: K) => void;
}) {
  return (
    <View style={styles.segmented}>
      {options.map((o) => {
        const on = o.key === value;
        return (
          <Pressable
            key={o.key}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => {
              tap();
              onChange(o.key);
            }}
            style={[styles.segment, on && styles.segmentOn]}
          >
            {o.icon && <Ionicons name={o.icon} size={16} color={on ? colors.primaryText : colors.muted} />}
            <Text style={{ fontFamily: fonts.extrabold, fontSize: 13, color: on ? colors.text : colors.muted }}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Input(props: TextInputProps) {
  const [focus, setFocus] = useState(false);
  return (
    <TextInput
      placeholderTextColor={colors.muted}
      {...props}
      onFocus={(e) => {
        setFocus(true);
        props.onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocus(false);
        props.onBlur?.(e);
      }}
      style={[styles.input, focus && { borderColor: colors.primary, backgroundColor: colors.surface }, props.style]}
    />
  );
}

/** Compteur − valeur + */
export function Stepper({
  value,
  onChange,
  min = 0,
  max = 99,
  step = 1,
  format = (v: number) => String(v),
  valueStyle,
  label,
  size = 38,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  format?: (v: number) => string;
  valueStyle?: StyleProp<TextStyle>;
  /** ce que l'on règle, déjà traduit, pour les lecteurs d'écran (« Diminuer les minutes ») */
  label?: string;
  /** diamètre des boutons − et + */
  size?: number;
}) {
  const t = useT();
  return (
    <Row gap={space.sm}>
      <IconButton
        icon="remove"
        size={size}
        onPress={() => onChange(Math.max(min, value - step))}
        disabled={value <= min}
        accessibilityLabel={
          label ? t({ fr: `Diminuer ${label}`, es: `Disminuir ${label}` }) : t({ fr: 'Moins', es: 'Menos' })
        }
      />
      <Text style={[type.h2, { minWidth: 56, textAlign: 'center', fontVariant: ['tabular-nums'] }, valueStyle]}>
        {format(value)}
      </Text>
      <IconButton
        icon="add"
        size={size}
        onPress={() => onChange(Math.min(max, value + step))}
        disabled={value >= max}
        accessibilityLabel={label ? t({ fr: `Augmenter ${label}`, es: `Aumentar ${label}` }) : t({ fr: 'Plus', es: 'Más' })}
      />
    </Row>
  );
}

export function ToggleRow({
  label,
  hint,
  value,
  onChange,
  icon,
}: {
  label: string;
  hint?: string;
  value: boolean;
  onChange: (v: boolean) => void;
  icon?: IconName;
}) {
  return (
    <Row between>
      <Row gap={10} style={{ flex: 1 }}>
        {icon && <Ionicons name={icon} size={20} color={colors.primaryText} />}
        <View style={{ flex: 1 }}>
          <T variant="h3">{label}</T>
          {hint && <T variant="caption">{hint}</T>}
        </View>
      </Row>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onChange}
        trackColor={{ true: colors.primary, false: colors.border }}
        thumbColor={colors.white}
      />
    </Row>
  );
}

/** Avatar rond avec initiale. */
export function Avatar({ name, color, size = 36 }: { name: string; color: string; size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ fontFamily: fonts.black, color: colors.white, fontSize: size * 0.42 }}>
        {name.trim().charAt(0).toUpperCase() || '?'}
      </Text>
    </View>
  );
}

export function EmptyState({ icon, title, hint }: { icon: IconName; title: string; hint?: string }) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: space.lg, gap: 6 }}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={26} color={colors.primary} />
      </View>
      <T variant="h3" center>
        {title}
      </T>
      {hint && (
        <T variant="caption" center>
          {hint}
        </T>
      )}
    </View>
  );
}

export function formatTime(totalSeconds: number) {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: space.md, paddingTop: space.lg, gap: space.lg, paddingBottom: space.xl },
  footer: {
    paddingHorizontal: space.md,
    paddingTop: space.sm,
    paddingBottom: space.md,
    backgroundColor: colors.bg,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    gap: space.sm + 4,
    ...shadow.card,
  },
  btnShape: { borderRadius: radius.pill, overflow: 'hidden' },
  chip: { borderRadius: radius.pill },
  chipInner: { paddingHorizontal: 14, paddingVertical: 9 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    padding: 4,
  },
  segment: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: radius.pill,
  },
  segmentOn: { backgroundColor: colors.surface, ...shadow.card },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1.5,
    borderColor: 'transparent',
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: fonts.semibold,
    color: colors.text,
  },
  emptyIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
});
