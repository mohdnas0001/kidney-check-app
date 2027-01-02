# Kidney check

A mobile app for early detection of kidney disease in Hadejia and Jigawa, Nigeria.
A health worker registers a person, asks for agreement in Hausa, measures blood pressure, reads a urine test, gives the result and books the next visit. The app then makes sure nobody is forgotten.

> **Demo only.** Every person in the app is made up, the server is a mock, and the medical limits and the Hausa text are drafts. This is not an official app of the clinic it names. Read [Before real patients](#before-real-patients) first.

## Run it

You need Node 22.18 or newer.

```sh
npm install
npm run web        # opens the app in a browser
npm run android    # opens Expo Go or an emulator
```

The project uses Expo SDK 58. If the Expo Go in your app store does not support SDK 58 yet, build the app onto a phone or emulator instead. Android needs [Android Studio](https://developer.android.com/studio), and iPhone needs a Mac with Xcode:

```sh
npx expo run:android
npx expo run:ios       # on a Mac with Xcode
```

npm is the package manager this project uses. Yarn and pnpm work too, but use only one of them. After you pull new packages, run `npm install`, then `npx expo prebuild --clean` before you build again.

In a browser, everything works except the camera on some computers, fingerprint, and alerts while the app is closed.

### Demo account

| Phone number | Password | Code |
| --- | --- | --- |
| `0803 555 0142` | `kidney123` | shown on the screen |

Two switches in **Settings, For the demo** help when you present:

- **Short timers** makes the 5-minute rest 20 seconds.
- **Pretend there is no internet** keeps every record on the phone until you switch it off.

## What is in it

| Part | What it does |
| --- | --- |
| Sign-in | Phone and password, a code by text, PIN, fingerprint or face, lock, forgotten password, account request, lost phone |
| Start of day | Choose the place, check the equipment and the emergency contact |
| Queue | Up to 4 people open at once. The app always shows who needs you next |
| Visit | Agreement, danger check, health questions, blood pressure, urine test, result, booking, card with a QR code |
| Reasons | Each result shows the number next to its limit, what was not tested, and a way for the health worker to decide something else |
| Emergency | Call the doctor, words to read out, handover, and a check that the person arrived |
| Follow-up | Missed, due and coming visits, with calls and home visits recorded |
| Today | Totals, records not sent, and what is left before going home |
| Alerts | See below |
| Hausa voice | 19 phrases read aloud, with a screen to record them |

### Alerts

`src/domain/notificationPlan.ts` works out every alert from the records on the phone. `src/services/notifications.ts` makes the phone match that list, so a finished task never leaves an old alert behind.

- Alerts are planned on the phone, so they need no internet and work while the app is closed.
- There are five kinds: emergencies, timers, follow-up, records not sent, and supplies.
- Quiet hours hold back normal alerts. Emergencies and running timers always come through.
- The lock screen never shows a name or a health detail.
- Android 14 and newer deliver timers late unless the worker allows exact alarms. The app asks for this.

Messages sent from a server (push) are not connected yet.

## Hausa voice

The app plays the first one it finds: a recording made on this phone, a recording that ships with the app, then a Hausa voice installed on the phone. If there is none, the screen asks the worker to read the text aloud. No recordings ship with the app yet. There are three ways to add them:

1. **In the app:** Settings, Hausa voice, then record each phrase. These stay on that phone.
2. **From files:** put recordings in `assets/voice`, named after the phrase (for example `resultClinic.m4a`), then run `npm run voice -- --link`.
3. **From a computer voice:** the Eleven v4 model of ElevenLabs [lists Hausa](https://elevenlabs.io/docs/help-center/other/what-languages-do-you-support.md).

   ```sh
   ELEVENLABS_API_KEY=... ELEVENLABS_VOICE_ID=... npm run voice
   ```

Computer voices are saved as `resultClinic.ai.mp3`, and the app says "Computer voice" while it plays them. After a Hausa-speaking health worker approves a recording, add its phrase to `src/i18n/voiceApproved.ts`. Until then Settings shows it as not checked.

Keep the key on your computer. Never put it in the app or in this repository. The phrases are in `src/i18n/phrases.ts`.

## Connect a real server

Everything the app needs from a server is the `Api` interface in `src/api/types.ts`. Write one object with those methods and return it in `src/api/index.ts`. No screen has to change.

```
src/
  app/          screens (Expo Router)
  theme.ts      colours, text sizes and shapes. theme.test.ts checks that every pair is easy to read
  components/   buttons, cards, icons, timers, result scales and the logo
  domain/       medical rules, the words that explain them, visit steps, follow-up, alerts (no phone code, all tested)
  api/          server interface, mock server, made-up people
  services/     alerts, voice, PIN, fingerprint, sign-in
  store/        records on the phone
  i18n/         Hausa and English phrases
```

Text and icons follow one standard, and `type.test.ts` fails when a screen leaves it.

- **Text:** two typefaces and seven sizes, all in `type` in `src/theme.ts`. [Unbounded](https://fonts.google.com/specimen/Unbounded) is for titles, names and numbers to remember, [Google Sans Flex](https://fonts.google.com/specimen/Google+Sans+Flex) for everything to read. Both are free (SIL Open Font License) and have the Hausa letters ɓ ɗ ƙ ƴ. Check those letters first when you try another one. A screen picks a text with `<Text variant="title">` and never sets its own size.
- **Colour:** light blue (`sky`) marks where to go next and always has dark words on it. Navy (`act`) is what you can press and what is picked. Green, amber and red only say how a result is. All colours are in `src/theme.ts`, and `theme.test.ts` checks that the words stay easy to read.
- **Icons:** all from [Hugeicons](https://hugeicons.com) (free set, MIT licence), listed in `src/components/Icon.tsx`. To add one, import it there and give it a short name.
- **An icon with words:** use `IconText`, so both stand on the same centre line, also when the words wrap or the phone uses large text.
- **Spacing:** words and icons start 18 points from the edge of every card (`space` in `src/theme.ts`).

## Check your changes

```sh
npm test
npm run typecheck
npm run lint
```

## Rules it follows

Fixed limits give every result. No AI takes part in it. [docs/health-guidelines.md](docs/health-guidelines.md) lists the guidelines for health apps and for AI in health, what the app does for each one, and what people still have to do.

## Before real patients

- [ ] The clinical lead approves every limit in `src/domain/rules.ts`.
- [ ] A Hausa-speaking health worker approves every phrase and recording.
- [ ] Records on the phone are encrypted. Today only the PIN and the sign-in token are in secure storage.
- [ ] A real server with accounts, text messages, backups and an audit log.
- [ ] "Lost phone" really locks and clears the phone from the server.
- [ ] Remove the demo account, the demo card in Settings, and the made-up people.
- [ ] Test on the cheap Android phones the workers will carry, in sunlight and without internet.
- [ ] Approval from the health authorities, including data protection. The list is in [docs/health-guidelines.md](docs/health-guidelines.md).
