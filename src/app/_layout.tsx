import { Nunito_400Regular } from '@expo-google-fonts/nunito/400Regular';
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { Nunito_900Black } from '@expo-google-fonts/nunito/900Black';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import { ErrorBoundaryProps, Stack, router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Platform, Pressable, Text, View } from 'react-native';
import { AppHeader } from '@/components/AppHeader';
import { CelebrationHost } from '@/components/Celebration';
import { DialogHost } from '@/components/Dialog';
import { StudioIntro, studioIntroPending } from '@/components/StudioIntro';
import { useAgenda } from '@/data/agenda';
import { REMINDER_KIND, useReminderSync } from '@/data/reminders';
import { useLangSetting, useT } from '@/i18n';
import { usePremiumSync } from '@/premium/usePremium';
import { clearAll } from '@/storage/useStoredState';
import { GradientName, colors } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/** Dégradé d'en-tête par écran : repère visuel de chaque outil. */
const HEADER_GRADIENT: Record<string, GradientName> = {
  'agenda/index': 'agenda',
  'agenda/edit': 'agenda',
  sablier: 'sablier',
  'routines/index': 'routines',
  'routines/edit': 'routines',
  'routines/run': 'routines',
  gommettes: 'gommettes',
  reglages: 'brand',
  premium: 'brand',
  charger: 'brand',
  'jeux/petit-bac': 'petitBac',
  'jeux/times-up/index': 'timesUp',
  'jeux/devine-qui': 'devine',
  'jeux/des': 'des',
  'jeux/histoires': 'histoires',
  'jeux/voiture': 'voiture',
  'jeux/avent': 'avent',
};

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
    Nunito_900Black,
  });

  // la langue choisie est lue avant d'afficher quoi que ce soit : pas d'écran qui change de langue au démarrage
  const [, , langLoaded] = useLangSetting();
  const t = useT();
  // les enfants aussi : sans eux, seul l'écran de bienvenue est ouvert (pas d'accueil qui s'affiche une fraction de seconde)
  const { members, loaded: familyLoaded } = useAgenda();
  const hasKids = members.length > 0;
  const ready = (loaded || !!error) && langLoaded && familyLoaded;

  // intro Grabuge Studio : l'écran de démarrage lui laisse la place dès sa première image,
  // et l'appli se charge dessous ; sans intro (déjà jouée), il attend que l'appli soit prête
  const [intro, setIntro] = useState(studioIntroPending);
  const hideSplash = useCallback(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);
  useEffect(() => {
    if (ready && !intro) hideSplash();
  }, [ready, intro, hideSplash]);
  const endIntro = useCallback(() => setIntro(false), []);

  // rappels de l'agenda reprogrammés à chaque lancement et à chaque modification
  useReminderSync();
  // Tribukit Famille recalé sur Google Play (achat remboursé, paiement en attente validé)
  usePremiumSync();

  // toucher un rappel de l'agenda ouvre l'agenda (aussi au démarrage depuis la notification)
  const response = Notifications.useLastNotificationResponse();
  useEffect(() => {
    if (!loaded || !response) return;
    if (response.notification.request.content.data?.kind !== REMINDER_KIND) return;
    if (response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    router.push('/agenda');
    Notifications.clearLastNotificationResponseAsync().catch(() => {});
  }, [loaded, response]);

  useEffect(() => {
    if (Platform.OS === 'android') {
      Notifications.setNotificationChannelAsync('sablier', {
        name: t({ fr: 'Sablier', es: 'Reloj de arena' }),
        // eslint-disable-next-line import/namespace -- enum ré-exporté, présent à l'exécution
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 400, 200, 400],
        sound: 'default',
      }).catch(() => {});
    }
  }, [t]);

  if (!ready && !intro) return null;

  return (
    <>
      <StatusBar style={intro ? 'dark' : 'light'} />
      {ready && (
        <>
          <Stack
            screenOptions={{
              contentStyle: { backgroundColor: colors.bg },
              animation: 'slide_from_right',
              header: ({ options, route, back }) => (
                <AppHeader
                  title={typeof options.title === 'string' ? options.title : ''}
                  gradient={HEADER_GRADIENT[route.name] ?? 'brand'}
                  back={!!back}
                />
              ),
            }}
          >
            {/* au moins un enfant enregistré : toute l'appli ; sinon, seulement l'écran de bienvenue */}
            <Stack.Protected guard={hasKids} redirectTo="/bienvenue">
              <Stack.Screen name="index" options={{ headerShown: false }} />
              <Stack.Screen name="agenda/index" options={{ title: t({ fr: 'Agenda', es: 'Agenda' }) }} />
              <Stack.Screen name="agenda/edit" options={{ title: t({ fr: 'Événement', es: 'Evento' }), animation: 'slide_from_bottom' }} />
              <Stack.Screen name="sablier" options={{ title: t({ fr: 'Sablier', es: 'Reloj de arena' }) }} />
              <Stack.Screen name="veilleuse" options={{ headerShown: false, animation: 'fade' }} />
              <Stack.Screen name="jeux/petit-bac" options={{ title: t({ fr: 'Petit bac', es: 'Stop' }) }} />
              <Stack.Screen name="jeux/times-up/index" options={{ title: t({ fr: 'Trois manches', es: 'Tres rondas' }) }} />
              <Stack.Screen name="jeux/devine-qui" options={{ title: t({ fr: 'Devine qui', es: 'Adivina' }) }} />
              <Stack.Screen name="jeux/des" options={{ title: t({ fr: 'Dés & tirage', es: 'Dados y sorteo' }) }} />
              <Stack.Screen name="jeux/histoires" options={{ title: t({ fr: 'Histoires du soir', es: 'Cuentos' }) }} />
              <Stack.Screen name="jeux/voiture" options={{ title: t({ fr: 'En voiture', es: 'En el coche' }) }} />
              <Stack.Screen name="jeux/avent" options={{ title: t({ fr: 'Calendrier de l’Avent', es: 'Calendario de Adviento' }) }} />
              <Stack.Screen name="routines/index" options={{ title: t({ fr: 'Routines', es: 'Rutinas' }) }} />
              <Stack.Screen name="routines/edit" options={{ title: t({ fr: 'Routine', es: 'Rutina' }), animation: 'slide_from_bottom' }} />
              <Stack.Screen name="routines/run" options={{ title: t({ fr: 'Routine', es: 'Rutina' }) }} />
              <Stack.Screen name="gommettes" options={{ title: t({ fr: 'Gommettes', es: 'Pegatinas' }) }} />
              <Stack.Screen name="reglages" options={{ title: t({ fr: 'Réglages', es: 'Ajustes' }) }} />
              <Stack.Screen name="premium" options={{ title: t({ fr: 'Tribukit Famille', es: 'Tribukit Familia' }), animation: 'slide_from_bottom' }} />
            </Stack.Protected>
            <Stack.Protected guard={!hasKids} redirectTo="/">
              <Stack.Screen name="bienvenue" options={{ headerShown: false, animation: 'fade' }} />
            </Stack.Protected>
            {/* fichier « Partager famille » ouvert depuis une autre appli : avec ou sans enfant enregistré */}
            <Stack.Screen name="charger" options={{ title: t({ fr: 'Charger famille', es: 'Cargar familia' }), animation: 'fade' }} />
          </Stack>
          {/* au-dessus de tous les écrans : confettis / danse des gommettes, fenêtres de confirmation */}
          <CelebrationHost />
          <DialogHost />
        </>
      )}
      {intro && <StudioIntro ready={ready} onShown={hideSplash} onDone={endIntro} />}
    </>
  );
}

/** Écran de secours si un écran plante : réessayer, ou en dernier recours repartir de zéro. */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  const t = useT();
  const reset = () =>
    Alert.alert(
      t({ fr: 'Effacer toutes les données ?', es: '¿Borrar todos los datos?' }),
      t({
        fr: 'Agenda, routines, gommettes et réglages seront supprimés de ce téléphone. Une sauvegarde peut ensuite être restaurée depuis les réglages.',
        es: 'La agenda, las rutinas, las pegatinas y los ajustes se borrarán de este teléfono. Después podrás restaurar una copia de seguridad desde los ajustes.',
      }),
      [
        { text: t({ fr: 'Annuler', es: 'Cancelar' }), style: 'cancel' },
        { text: t({ fr: 'Effacer', es: 'Borrar' }), style: 'destructive', onPress: () => clearAll().then(retry, retry) },
      ],
    );
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16, backgroundColor: colors.bg }}>
      <Text style={{ fontSize: 22, fontWeight: '800', color: colors.text, textAlign: 'center' }}>{t({ fr: 'Oups, un souci', es: 'Vaya, algo ha fallado' })}</Text>
      <Text style={{ fontSize: 16, color: colors.textSoft, textAlign: 'center' }}>
        {t({
          fr: 'Cet écran n’a pas pu s’afficher. Réessayez ; si le problème revient, une donnée est peut-être abîmée.',
          es: 'Esta pantalla no se ha podido mostrar. Vuelve a intentarlo; si el problema continúa, puede que haya un dato dañado.',
        })}
      </Text>
      <Pressable
        onPress={retry}
        accessibilityRole="button"
        style={{ backgroundColor: colors.primary, borderRadius: 999, paddingVertical: 14, paddingHorizontal: 28 }}
      >
        <Text style={{ color: colors.white, fontSize: 16, fontWeight: '800' }}>{t({ fr: 'Réessayer', es: 'Reintentar' })}</Text>
      </Pressable>
      <Pressable onPress={reset} accessibilityRole="button" hitSlop={10}>
        <Text style={{ color: colors.primaryText, fontSize: 14, fontWeight: '700' }}>
          {t({ fr: 'Effacer les données et repartir de zéro', es: 'Borrar los datos y empezar de cero' })}
        </Text>
      </Pressable>
    </View>
  );
}
