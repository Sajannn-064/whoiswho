# Who is the Imposter?

Who is the Imposter? is an offline party game for a group sharing one phone. Most players receive the same secret word; the imposter gets a related hint word (or no word), then everyone gives a clue and tries to identify who is bluffing.

## How to play

1. Add at least three players, or load a saved group. Reorder the list to set the handover order.
2. Choose one or more word categories and set the imposter count and game mode.
3. Pass the phone to each player in turn. They hold the card to reveal their role and word, then pass the phone on without showing the card to others.
4. Once everyone has seen their card, the app names a random starting player for the clue round. Discuss, then reveal the result to see the imposter(s) and real word.

The app also supports three randomized round types: Classic, Only One Non-Imposter, and All Imposters. Choose Normal, Chaos Lite, Extreme Chaos, or Extreme Pro to control which round types can be selected. In Chaos modes, the imposter count is selected automatically.

## Features

- Fully offline gameplay; no account or network connection is needed.
- Add, remove, and reorder players, with duplicate names prevented.
- Save, edit, and reuse player groups on the device.
- Word categories include Food, Places, College life, Nepali culture, Objects, and Engineering. An optional 18+ category can be enabled in Settings.
- Configure the number of imposters in Normal mode, whether imposters receive a paired hint, and whether their card shows the category.
- Words are selected without repeating within a category until its word pairs have been used.
- Results show the round type, category, real word, and revealed imposters.

## Screenshots

Screenshot assets belong in `docs/`, which is intentionally excluded from version control. No screenshot files were present in this checkout, so there are no images embedded here.

## Run locally

Requirements: Node.js and npm. Install dependencies and start the Expo development server:

```bash
npm install
npm start
```

Use the Expo CLI prompts to open the app on a device or simulator. The package also provides platform-specific commands:

```bash
npm run android
npm run ios
npm run web
```

The Android and iOS commands require their respective local native development toolchains. The web command starts Expo for web.

## Built with

- Expo SDK 58 and Expo Router
- React Native and TypeScript
- AsyncStorage for saved player groups

## Project structure

```text
src/
  app/         Expo Router screens and game flow
  components/  Reusable player, group, settings, and reveal UI
  context/     Shared game state
  data/        Category word pairs
  logic/       Player, group, settings, and round rules
  storage/     Local saved-group persistence
  styles/      Shared screen styles and theme
assets/        App icon and platform branding
docs/          Local screenshot assets (ignored by Git)
```
