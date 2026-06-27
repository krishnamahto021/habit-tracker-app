# Streaks Habit Tracker

Mobile habit tracker built with Expo Router. Create habits with daily or weekly local reminders, track streaks, and receive push notifications from a server via Expo Push Service.

## Features

- Create, edit, and delete habits with emoji, reminder time, and frequency
- Local notification scheduling with persisted notification IDs
- Streak tracking with automatic reset when a day is missed
- Unified deep-link handling for local and push notification taps
- Permission-aware notification flow with denied state and system settings link
- Expo Push Token registration and copy (requires development build)

## Getting started

```bash
npm install
npx expo start
```

Local reminders work in Expo Go. Push notifications require a development build.

## Development build (push testing)

Push notifications do not work in Expo Go on Android (SDK 53+) and require a physical device with a dev client.

1. Install EAS CLI: `npm i -g eas-cli`
2. Log in: `eas login`
3. Initialize project: `eas init` (sets `extra.eas.projectId` in `app.config.ts`)
4. **Android FCM setup** (two different Firebase files):
   - `google-services.json` → project root, referenced in `app.config.ts` (local dev). Gitignored; upload to EAS as a file env var (see below).
   - Service account JSON (`firebase-adminsdk-....json`) → upload to [expo.dev Credentials → Android → FCM v1](https://expo.dev) only. Never commit this file.
5. Upload `google-services.json` to EAS (once per environment):

```bash
eas env:create --name GOOGLE_SERVICES_JSON --type file --value ./google-services.json --environment development --visibility secret
```

6. Build dev client:

```bash
eas build --profile development --platform android
```

7. Install the APK on a device, open the app, go to Settings, and register for push.

### Ignore files

| File | Git | EAS upload | Purpose |
|------|-----|------------|---------|
| `.gitignore` | controls git | also respected by EAS | keeps secrets out of GitHub |
| `.easignore` | ignored by git | excludes extra files from build tarball | trims upload size |
| `google-services.json` | gitignored | provided via `GOOGLE_SERVICES_JSON` env var | Android Firebase app config |
| `*-firebase-adminsdk-*.json` | gitignored | excluded via `.easignore` | FCM v1 credentials (EAS Credentials only) |

## Send a test push

Replace placeholders with your token from Settings and a habit ID from the app.

```bash
curl -H "Content-Type: application/json" \
  -X POST https://exp.host/--/api/v2/push/send \
  -d '{"to":"EXPO_PUSH_TOKEN","title":"Streak nudge","body":"Tap to log your habit","data":{"screen":"/habit","habitId":"HABIT_ID"}}'
```

Or use `scripts/send-push.example.sh`.

You can also send from [expo.dev/notifications](https://expo.dev/notifications).

## Project structure

```
src/
  app/                 Expo Router stack screens
  lib/habits/          Types, storage, streak logic
  lib/notifications/   Setup, schedule, push, navigation parsing
  hooks/               use-habits, use-push-notifications, use-notification-navigation
```

## Conceptual notes (writeup)

### Local vs push notifications

**Local notifications** are scheduled on the device by `expo-notifications`. They fire at the configured daily or weekly time even when the app is closed. This app uses them for habit reminders and stores returned notification IDs in AsyncStorage so they can be cancelled on edit or delete.

**Push notifications** are sent from a server to Expo Push Service, which forwards them to the device using the Expo Push Token. They are used for streak nudges, announcements, or server-driven reminders. Sending is not implemented in the app; use cURL, expo.dev/notifications, or a backend.

### Foreground vs background behavior

When the app is **foreground**, `setNotificationHandler` in `setup.ts` controls whether banners and sounds appear.

When the app is **background** or **killed**, the OS displays the notification. Tapping it is handled by `addNotificationResponseReceivedListener` and `getLastNotificationResponseAsync` on cold start, both routed through the same parser in `navigation.ts`.

### Android notification channel

On Android 13+, the system permission prompt appears only after at least one notification channel exists. This app creates the high-importance `habit-reminders` channel in `initNotifications()` before requesting permission or fetching a push token. The channel sets importance, sound, and vibration for scheduled reminders.

### Expo Go limitation

Push notification delivery is unavailable in Expo Go for Android from SDK 53 onward. Use an EAS development build to test push registration and receipt.

### Push ticket vs receipt

When you send a push via the Expo Push API, the immediate response is a **ticket** per message (accepted or rejected). A **receipt** is fetched later and reports final delivery outcome (for example `ok` or `DeviceNotRegistered`). Tickets confirm the request was accepted; receipts confirm what happened on the device side.

### DeviceNotRegistered

If a push receipt returns `DeviceNotRegistered`, the Expo Push Token is no longer valid (app uninstalled, token rotated, etc.). A production server should remove that token from its database and stop sending to it.

## Demo checklist

- [ ] Create daily and weekly habits
- [ ] Edit habit and confirm reminders reschedule
- [ ] Delete habit and confirm only its notifications cancel
- [ ] Mark habit done and verify streak
- [ ] Miss a day and verify streak resets on next open
- [ ] Tap local notification (foreground, background, killed)
- [ ] Register push token in dev build
- [ ] Send push with habit deep link data
- [ ] Deny permission and verify app still works with settings link

## License

Private cohort project.
