import { useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar, Button, Card, Gradient, IconButton, Input, KeyboardAvoid, Row, T } from '@/components/ui';
import { newMember, useAgenda } from '@/data/agenda';
import { useFamilyBackup } from '@/hooks/useFamilyBackup';
import { useT } from '@/i18n';
import { colors, fonts, personColor, radius, space } from '@/theme';

const LOGO = require('../../assets/brand/tribukit-monochrome-blanc.png');

/**
 * Premier lancement : on demande les prénoms des enfants (au moins un) pour les routines, les gommettes
 * et l'agenda. Tant qu'il n'y a aucun enfant, c'est le seul écran accessible (garde dans le layout racine) ;
 * dès qu'ils sont enregistrés, l'appli s'ouvre sur l'accueil.
 */
export default function Bienvenue() {
  const t = useT();
  const insets = useSafeAreaInsets();
  const { setMembers } = useAgenda();
  const { busy, load } = useFamilyBackup();
  const [names, setNames] = useState<string[]>([]);
  const [name, setName] = useState('');

  const add = () => {
    if (!name.trim()) return;
    setNames((list) => [...list, name.trim()]);
    setName('');
  };
  // un prénom tapé sans appuyer sur « + » compte aussi
  const all = name.trim() ? [...names, name.trim()] : names;
  const start = () => {
    if (all.length === 0) return;
    setMembers(all.map((n, i) => newMember(n, i)));
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <KeyboardAvoid>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingBottom: space.lg }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Gradient name="brand" style={[styles.hero, { paddingTop: insets.top + space.lg }]}>
            <View style={[styles.bubble, { width: 220, height: 220, top: -80, right: -70 }]} />
            <View style={[styles.bubble, { width: 120, height: 120, bottom: -40, left: -30, opacity: 0.08 }]} />
            <Image source={LOGO} style={styles.logo} resizeMode="contain" accessibilityIgnoresInvertColors />
            <Text style={styles.heroTitle} accessibilityRole="header">
              {t({ fr: 'Bienvenue dans Tribukit', es: 'Te damos la bienvenida a Tribukit' })}
            </Text>
            <Text style={styles.heroSub}>{t({ fr: 'Les petits outils de la famille', es: 'Las pequeñas herramientas de la familia' })}</Text>
          </Gradient>

          <View style={styles.body}>
            <Card style={{ gap: space.md }}>
              <View style={{ gap: 4 }}>
                <T variant="h2">{t({ fr: 'Qui sont vos enfants ?', es: '¿Quiénes son tus hijos?' })}</T>
                <T variant="caption">
                  {t({
                    fr: 'Leurs prénoms servent aux routines, aux gommettes et à l’agenda. Ajoutez-en au moins un ; vous pourrez en ajouter d’autres plus tard.',
                    es: 'Sus nombres se usan en las rutinas, las pegatinas y la agenda. Añade al menos uno; podrás añadir más después.',
                  })}
                </T>
              </View>
              {names.map((n, i) => (
                <Row key={`${i}-${n}`} between>
                  <Row gap={12} style={{ flex: 1 }}>
                    <Avatar name={n} color={personColor(i)} />
                    <T variant="h3" style={{ flex: 1 }} numberOfLines={1}>
                      {n}
                    </T>
                  </Row>
                  <IconButton
                    icon="close"
                    size={36}
                    onPress={() => setNames((list) => list.filter((_, j) => j !== i))}
                    accessibilityLabel={t({ fr: `Retirer ${n}`, es: `Quitar a ${n}` })}
                  />
                </Row>
              ))}
              <Row>
                <Input
                  style={{ flex: 1 }}
                  placeholder={t({ fr: 'Prénom (ex. Léa)', es: 'Nombre (p. ej. Lucía)' })}
                  value={name}
                  onChangeText={setName}
                  onSubmitEditing={add}
                  // le clavier reste ouvert pour enchaîner les prénoms
                  submitBehavior="submit"
                  returnKeyType="next"
                  autoCapitalize="words"
                  accessibilityLabel={t({ fr: 'Prénom d’un enfant', es: 'Nombre de un niño' })}
                />
                <IconButton
                  icon="add"
                  onPress={add}
                  disabled={!name.trim()}
                  bg={colors.primary}
                  color={colors.white}
                  size={46}
                  accessibilityLabel={t({ fr: 'Ajouter', es: 'Añadir' })}
                />
              </Row>
            </Card>

            <View style={styles.restore}>
              <T variant="caption" center>
                {t({
                  fr: 'Tribukit est déjà sur le téléphone de l’autre parent ? Ouvrez avec Tribukit le fichier « Partager famille » reçu, ou chargez-le ici.',
                  es: '¿Tribukit ya está en el teléfono del otro progenitor? Abre con Tribukit el archivo «Compartir familia» que has recibido, o cárgalo aquí.',
                })}
              </T>
              <Row gap={8}>
                <Button
                  title={t({ fr: 'Charger famille', es: 'Cargar familia' })}
                  icon="folder-open-outline"
                  variant="secondary"
                  size="sm"
                  disabled={busy !== null}
                  onPress={() => void load({ confirm: false })}
                />
                {busy === 'restore' && <ActivityIndicator color={colors.primary} />}
              </Row>
            </View>
          </View>
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: insets.bottom + space.md }]}>
          <Button
            title={t({ fr: 'C’est parti !', es: '¡Vamos!' })}
            icon="arrow-forward"
            size="lg"
            disabled={all.length === 0 || busy !== null}
            onPress={start}
          />
        </View>
      </KeyboardAvoid>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    paddingHorizontal: space.lg,
    paddingBottom: space.xl,
    gap: 6,
    overflow: 'hidden',
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  bubble: { position: 'absolute', borderRadius: 999, backgroundColor: colors.white, opacity: 0.12 },
  logo: { width: 84, height: 84, marginBottom: space.sm },
  heroTitle: { fontFamily: fonts.black, fontSize: 28, lineHeight: 34, color: colors.white, textAlign: 'center' },
  heroSub: { fontFamily: fonts.semibold, fontSize: 15, color: 'rgba(255,255,255,0.92)', textAlign: 'center' },
  body: { padding: space.md, paddingTop: space.lg, gap: space.lg },
  restore: { alignItems: 'center', gap: space.sm, paddingHorizontal: space.md },
  footer: { paddingHorizontal: space.md, paddingTop: space.sm, backgroundColor: colors.bg },
});
