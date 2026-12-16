# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

Tribukit: an Android-first Expo app (SDK 58, React Native 0.88, Expo Router, typed routes) that bundles small family tools: agenda, routines, sticker charts, hourglass timer, party games and a night light. It has no backend and no accounts. All data lives on the device in AsyncStorage.

The app speaks French and Spanish (see Languages below). Code comments, docs and commit messages are in French. Keep it that way. Commits use a short French title, then a bulleted body. The roadmap and current status (store release, billing, open issues) are in [docs/PRODUCTISATION.md](docs/PRODUCTISATION.md).

## Commands

The project uses npm (`package-lock.json`). Run `npm install` first, because `node_modules` is not committed.

```bash
npm test                                         # jest-expo, all unit tests
npx jest src/data/__tests__/agenda.test.ts       # a single test file
npx jest -t "reminderDate"                       # tests whose name matches
npm run typecheck                                # tsc --noEmit
npx eslint .                                     # lint; `expo lint` can fail when the path contains accents
npx expo-doctor
```

Tests are only picked up under `src/**/__tests__/**/*.test.ts(x)`. They import from `@jest/globals`. `jest.setup.js` swaps AsyncStorage for its in-memory mock. Tests of pure data modules mock `@/storage/useStoredState` or `expo-notifications` as needed. Storage tests call `__resetStoreForTests()`.

Expo Go is enough for most work. The night light's background or lock-screen audio needs a development build (EAS profile `development`, then `npx expo start --dev-client`). The EAS profiles in `eas.json` build an APK for `development` and `preview`, and an AAB for `production` and `closed-test`.

CI (`.github/workflows/ci.yml`) runs typecheck, `npx eslint .` and jest on every push to `main` and on pull requests. It never builds or publishes anything.

Over-the-air updates (expo-updates, EAS Update) exist only in preview APKs:

- `app.json` keeps `updates.enabled: false`. `app.config.ts` turns it on only when `TRIBUKIT_OTA=1`, which only the `preview` profile sets, along with the `preview` channel. The Play Store build never contacts Expo's servers. With updates on, the app sends an installation ID and launch errors to Expo, which the Play Data safety form would have to declare, while the listing says « aucune donnée collectée ». Turning it on in `production` therefore means changing the Data safety form, the privacy policy, the listing and the Réglages « À propos » text first.
- Publish with `npx eas-cli@latest update --channel preview --environment preview --platform android --message "…"`. `--environment` is required in non-interactive mode. The update downloads at launch and applies at the next cold start. On Android, going back to the home screen and reopening is not a cold start: swipe the app away from recent apps. Never call `Updates.reloadAsync()`: a forced restart crashed natively in Filia, our other Expo app.
- `runtimeVersion` follows the app version (`appVersion` policy). After a native change (new module, config plugin, permission, icon or splash), install a new preview build before publishing updates that need it. Older preview APKs of the same version would receive the update too.
- An update is bundled locally, outside the build profile, so its `env` does not apply. Preview-only behavior reads `Updates.channel === 'preview'` at runtime instead of a build-time variable.
- Réglages › À propos shows the running update and a pending one, in preview APKs only.

`android.blockedPermissions` in `app.json` strips permissions that native modules or the Expo template add but the app does not use: activity recognition, system settings, external storage and overlay. The Play Store declarations and the privacy policy rely on that short list. A feature that needs one of these permissions must remove it from the list, and the policy must be updated. Store release steps are in [docs/play-store.md](docs/play-store.md). The website is published on https://tribukit.com from the `gh-pages` branch (custom domain; how to update it: docs/politique-confidentialite.md). It holds the brand home page from `site/index.html` (FR/ES, illustrated « moments »), the tester sign-up page from `site/testeurs/` (a static page: testers join the Google group `testeurs-tribukit@googlegroups.com` themselves, then opt in on Google Play; see docs/play-store.md, section 6 bis, which also explains why an earlier automatic sign-up through a Workspace group was dropped), and the privacy policy in `confidentialite/`, whose only source is that branch. None of it is part of the app bundle. The old address liomatthys.github.io/boite-a-outs/ redirects to tribukit.com, keeping the path: builds up to versionCode 8 open the home page from Réglages, not the policy.

## Architecture

### Persistence: `src/storage/`

- `useStoredState(key, initial)` is the only persistence primitive. Each key is stored as JSON under the prefix `boite:v1:`, in a module-level store that every component using that key shares through `useSyncExternalStore`. Hooks that use the same key stay in sync with no context provider.
- A write that arrives before its key has finished loading waits for the load (`writeStored`). This guarantees a functional update applies to the real stored value, not to `initial`, and keeps startup from overwriting user data. Do not bypass this by writing to AsyncStorage directly.
- Domain hooks in `src/data/` wrap it: `useAgenda`, `useRoutines`, `useBoards`. They read defensively (`Array.isArray` and similar checks, with fallbacks to defaults) because stored data may be corrupt or come from a restored backup. Keep that pattern in new hooks.
- The family (`agenda.members`, read through `useAgenda().members`) holds only children; agenda, routines and sticker boards all use it. `readMembers` drops the `famille` member that early versions created by default. An event with no child is for the whole family. Change the family only through `useAgenda().setMembers`: it also updates a customized draw wheel (`wheelAfterFamilyChange` in `src/data/games.ts`); an untouched wheel already follows the family.
- Routines belong to a child. `useRoutines()` gives `routinesOf(childId)`, `saveRoutine(childId, r)` and `deleteRoutine(childId, id)`, stored in `routines.parEnfant` (a record by child id). A child with no entry there shows the shared list `routines.list` (the starter routines, or the family's list from before routines were per child), which is now read-only; the first change copies it for that child. The same starter routine keeps the same id for every child, so a route always passes `enfant` and `id`.
- Backup and restore ("Partager famille" / "Charger famille", in Réglages and on the welcome screen) go through `useFamilyBackup()` in `src/hooks/`, which calls `exportAll` / `importAll`. File reading and checks live in `src/storage/backupFile.ts`.
- A received file can also be opened straight from WhatsApp, e-mail or Drive ("Ouvrir avec Tribukit"):
  - an intent filter in `app.json` declares `content://` URIs of type `application/json`;
  - `src/app/+native-intent.tsx` redirects those URIs to `/charger?uri=…`, which shows the file's children and asks before replacing the data.
- Import runs every value through `sanitizeBackupData` in `validate.ts`:
  - A new key holding structured data needs a validator in `CHECKS`. Without one, only plain JSON values pass.
  - Key names must match `^[a-zA-Z]+(\.[a-zA-Z]+)*$`, i.e. dot-separated letters only. A key with a digit, hyphen or underscore is silently dropped on restore.
  - The `premium` and `engagement` keys are in `PRIVATE_KEYS` and are never exported or imported. `engagement` (`src/data/engagement.ts`) holds local usage markers, never sent anywhere: the home "Premier pas" card and the timing of the in-app review prompt (`useReviewPrompt`, on the home screen).
- `clearAll()` is the last resort offered by the root `ErrorBoundary`.

### Languages: `src/i18n/`

- Every user-facing string is written in place in both languages: `const t = useT(); t({ fr: '…', es: '…' })`. The type `L<T> = Record<'fr' | 'es', T>` makes TypeScript reject a text that lacks a language. This includes accessibility labels, alerts and notifications.
- Module-level constants with text are typed `L` (for example the `title` and `desc` fields of `GAMES`). Game content that differs between languages (word lists, riddles, categories) is `L<string[]>`, adapted for Spain rather than translated word for word.
- Outside React (notifications, defaults created at first launch), use `tr({ fr, es })` or `currentLang()`.
- The setting `reglages.langue` is `fr` (the default, whatever the phone's language), `es` or `auto`. `auto` follows the phone through `expo-localization` and falls back to French. The root layout keeps the splash screen up until the setting is loaded.
- Dates go through `DAYS[lang]`, `MONTHS[lang]`, `formatDay` and `dayLabel` in `src/data/agenda.ts`.
- Data the app creates by default, such as the starter routines, is displayed in the current language as long as the user has not edited it. User input is never translated.
- Spanish is Spain Spanish, addressing the user as *tú*. Keep to the established vocabulary, for example *pegatinas*, *luz quitamiedos* and *Tribukit Familia*.

### Free vs paid: `src/premium/`

- `features.ts` is the single source of truth: limits (`FREE_LIMITS`), paid games (`PREMIUM_GAMES`, using ids from `src/data/games.ts`), copy, price, and pure rule functions (`isGameLocked`, `isChildLocked`, `isRoutineLocked`, `isSongLocked`, `isWakeLocked`). Screens call these rules and never hard-code limits.
- Routines and stickers are free for the first `FREE_LIMITS.children` children, by order in the family; the agenda and the wheel take every child. Beyond `FREE_LIMITS.routinesPerChild`, a child's routines stay visible but greyed out. The plan is to lower that number to 1: changing the constant is enough in the app, then update the site, README and docs.
- `isSongLocked` works by index, so the order of `SONGS` in `src/data/sounds.ts` decides which lullabies are free.
- Paid-only screens wrap their content in `<PremiumGate>`. Partially locked screens use `LockBadge`, `LockedCard` and `openPremium()`.
- Billing goes through Google Play with `expo-iap` (`src/premium/billing.ts`). It sells one non-consumable product, `PRODUCT_ID`, and checks it on the device, with no server.
  - The stored `premium` value is only a cache. `usePremiumSync()`, mounted in the root layout, reconciles it with Google Play at launch (relocks a refunded purchase; keeps the cache when the store is unreachable).
  - A paid purchase must be acknowledged (`finishTransaction`, `isConsumable: false`), otherwise Google refunds it after 3 days.
  - Pure rules (`syncPremium`, `errorKind`, `findFamilyPurchase`) live in `purchases.ts` and are unit-tested; `billing-android.test.ts` drives the flow against a fake store.
  - The native module loads lazily, so importing expo-iap is safe in Expo Go, where every call answers `unavailable` and `/premium` shows "Achat bientôt disponible". The "mode test" unlock exists only when `TEST_UNLOCK`: in `__DEV__`, in preview APKs (`Updates.channel === 'preview'`), and in the closed-test AAB. That AAB comes from the `closed-test` profile, which sets `TRIBUKIT_CLOSED_TEST=1`; `app.config.ts` turns it into `extra.closedTest`, read as `CLOSED_TEST_BUILD`. It lets testers try the paid features before the in-app product exists. Never give the `production` profile that channel or that variable, and never promote a closed-test build to production (docs/play-store.md, section 8 bis). `src/premium/__tests__/closed-test.test.ts` checks that only `closed-test` sets the variable.
  - Step G (family account) will switch to RevenueCat and pick up existing purchases with `syncPurchases`; see docs/PRODUCTISATION.md, steps D and G.
- Anything that buys or leaves the app (purchase, browser, e-mail, Play Store) goes through `confirmParent()` from `src/components/Dialog.tsx`: a multiplication question, Google Play's parental gate for apps children use.

### Navigation and screens: `src/app/`

- The root `_layout.tsx` defines a single `Stack` with a custom `AppHeader`. A new screen needs a `<Stack.Screen>` entry for its title and an entry in `HEADER_GRADIENT`, keyed by route name, for its tool-colored header. Without that entry the header falls back to `brand`.
- Two `Stack.Protected` groups split the app on "at least one child is saved". Without a child, only `/bienvenue` is reachable: it asks for the children's first names, or loads a family file. Once one is saved, the guards switch and the app opens on the home screen. A new screen goes in the first group. `/charger` sits outside both groups, because a family file can be opened before any child is saved.
- The root layout also:
  - plays the Grabuge Studio intro (`<StudioIntro />`, timeline and geometry in `src/brand/grabugeIntro.ts`) once per cold start. The splash screen hides as soon as the intro is drawn, the app loads underneath, then the intro fades out; a tap skips it. `useStudioIntroOver()` holds back anything that would pop up over it (the review prompt);
  - loads the Nunito fonts, the language setting and the family; without the intro, it holds the splash screen until they are ready;
  - sets the notification handler;
  - creates the `sablier` Android channel;
  - mounts `useReminderSync()`;
  - routes taps on agenda notifications to `/agenda`;
  - mounts two global hosts above every screen: `<CelebrationHost />` (confetti via `celebrateSticker()`, the animal dance via `celebrateBoard()`) and `<DialogHost />` (`confirmDialog()` returns a `Promise<boolean>` and shows a confirmation in the app's style; `showMessage()` shows a one-button message). Use these instead of the native `Alert.alert`. Only the root `ErrorBoundary` keeps `Alert`, because `DialogHost` is not mounted once the app has crashed.
- Games in progress use `useConfirmLeave(active)` so that the Android back button or a swipe does not silently discard the game. Expo Router 58 vendors its own `usePreventRemove`: to let the navigation through, call the callback's `repeat()`. Re-dispatching `data.action` is blocked again, which is why the "Quitter" button used to do nothing.

### Notifications

There are two Android channels: `sablier` (the default in `app.json`) and `agenda`.

- **Agenda reminders** (`src/data/reminders.ts`) use a full resync. Every change to the agenda, and every return to the foreground, cancels all scheduled notifications whose `data.kind === 'agenda-reminder'` and reschedules them. The resync runs in a serialized queue. A weekly event that has already started gets a `WEEKLY` trigger. Otherwise up to 8 dated occurrences are scheduled.
- **The hourglass timer** schedules and cancels only its own notification id. Never call a cancel-all API, because it would wipe the agenda reminders.

### UI

- Design tokens are in `src/theme.ts`: the brand gradient, one gradient per tool, warm neutrals, AA-contrast text colors, the Nunito font family and spacing. Its colors come from `src/brand/palette.ts`, the single source shared with the site and the generated visuals. Add or change a color there, not in `theme.ts`. Usage and contrast rules are in [docs/marque.md](docs/marque.md).
- Shared components are in `src/components/ui.tsx`: `T` (text variants), `Screen`, `Card`, `Button`, `Chip`, `Segmented`, `Stepper`, `KeyboardAvoid` and others. Use these instead of raw `Text` or `View` styling.
- Icon-only controls need `accessibilityLabel`s, because TalkBack labels were part of the last review pass.
- Routine step icons are `PictoName`s (`src/components/Picto.tsx`): any Ionicons name, or a custom `tk-…` picto (a MaterialCommunityIcons glyph or a hand-drawn SVG). `IconBadge` accepts both. Stored routines keep their old icon names, so `upgradeStepIcon` in `src/data/routines.ts` maps outdated ones when they are read.
- Animations use React Native's `Animated` with the native driver, not Reanimated. Create animated values with `useState(() => new Animated.Value(0))[0]`, because the lint rules reject reading `useRef(...).current` during render.

### Generated assets

Logos, app icons, splash, store visuals, lullabies and sound effects are all generated by scripts in `scripts/`, which ESLint ignores. The heavy devDependencies `@resvg/resvg-js`, `opentype.js` and `@breezystack/lamejs` exist only for those scripts. Regenerate the assets instead of editing them by hand:

- `npm run brand` reads `src/brand/palette.ts` and writes `assets/brand/` (logos, Play Store visuals, the palette sheet), the app icons in `assets/`, and the site kit in `site/assets/` (`tribukit.css` with `--tk-…` variables, self-hosted Nunito, favicons, share images). Site pages link that kit instead of defining their own colors or loading Google Fonts.
- `node scripts/generate-music.mjs` writes the MP3 lullabies.
- `node scripts/generate-sounds.js` writes the WAV sound effects.
- `node scripts/generate-grabuge.mjs` writes `src/brand/grabuge.ts`, the outlines of the Grabuge Studio intro (star, name, « studio »), from the Bricolage Grotesque fonts copied in `assets/grabuge/` from the studio's brand kit.
