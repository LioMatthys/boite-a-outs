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
import { useEffect } from 'react';
import { Alert, Platform, Pressable, Text, View } from 'react-native';
import { AppHeader } from '@/components/AppHeader';
import { CelebrationHost } from '@/components/Celebration';
import { DialogHost } from '@/components/Dialog';
import { REMINDER_KIND, useReminderSync } from '@/data/reminders';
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
  'jeux/petit-bac': 'petitBac',
  'jeux/times-up/index': 'timesUp',
  'jeux/devine-qui': 'devine',
  'jeux/des': 'des',
  'jeux/histoires': 'histoires',
  'jeux/voiture': 'voiture',
};

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
    Nunito_900Black,
  });

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync().catch(() => {});
  }, [loaded, error]);

  // rappels de l'agenda reprogrammés à chaque lancement et à chaque modification
  useReminderSync();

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
        name: 'Sablier',
        // eslint-disable-next-line import/namespace -- enum ré-exporté, présent à l'exécution
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 400, 200, 400],
        sound: 'default',
      }).catch(() => {});
    }
  }, []);

  if (!loaded && !error) return null;

  return (
    <>
      <StatusBar style="light" />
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
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="agenda/index" options={{ title: 'Agenda' }} />
        <Stack.Screen name="agenda/edit" options={{ title: 'Événement', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="sablier" options={{ title: 'Sablier' }} />
        <Stack.Screen name="veilleuse" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="jeux/petit-bac" options={{ title: 'Petit bac' }} />
        <Stack.Screen name="jeux/times-up/index" options={{ title: 'Trois manches' }} />
        <Stack.Screen name="jeux/devine-qui" options={{ title: 'Devine qui' }} />
        <Stack.Screen name="jeux/des" options={{ title: 'Dés & tirage' }} />
        <Stack.Screen name="jeux/histoires" options={{ title: 'Histoires du soir' }} />
        <Stack.Screen name="jeux/voiture" options={{ title: 'En voiture' }} />
        <Stack.Screen name="routines/index" options={{ title: 'Routines' }} />
        <Stack.Screen name="routines/edit" options={{ title: 'Routine', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="routines/run" options={{ title: 'Routine' }} />
        <Stack.Screen name="gommettes" options={{ title: 'Gommettes' }} />
        <Stack.Screen name="reglages" options={{ title: 'Réglages' }} />
        <Stack.Screen name="premium" options={{ title: 'Tribukit Famille', animation: 'slide_from_bottom' }} />
      </Stack>
      {/* au-dessus de tous les écrans : confettis / danse des gommettes, fenêtres de confirmation */}
      <CelebrationHost />
      <DialogHost />
    </>
  );
}

/** Écran de secours si un écran plante : réessayer, ou en dernier recours repartir de zéro. */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  const reset = () =>
    Alert.alert(
      'Effacer toutes les données ?',
      'Agenda, routines, gommettes et réglages seront supprimés de ce téléphone. Une sauvegarde peut ensuite être restaurée depuis les réglages.',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Effacer', style: 'destructive', onPress: () => clearAll().then(retry, retry) },
      ],
    );
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16, backgroundColor: colors.bg }}>
      <Text style={{ fontSize: 22, fontWeight: '800', color: colors.text, textAlign: 'center' }}>Oups, un souci</Text>
      <Text style={{ fontSize: 16, color: colors.textSoft, textAlign: 'center' }}>
        Cet écran n’a pas pu s’afficher. Réessayez ; si le problème revient, une donnée est peut-être abîmée.
      </Text>
      <Pressable
        onPress={retry}
        accessibilityRole="button"
        style={{ backgroundColor: colors.primary, borderRadius: 999, paddingVertical: 14, paddingHorizontal: 28 }}
      >
        <Text style={{ color: colors.white, fontSize: 16, fontWeight: '800' }}>Réessayer</Text>
      </Pressable>
      <Pressable onPress={reset} accessibilityRole="button" hitSlop={10}>
        <Text style={{ color: colors.primaryText, fontSize: 14, fontWeight: '700' }}>Effacer les données et repartir de zéro</Text>
      </Pressable>
    </View>
  );
}
