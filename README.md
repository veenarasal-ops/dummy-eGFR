# eGFR Calculator (Mobile App)

A simple mobile app that captures **serum creatinine, age, and gender** and
calculates estimated GFR (eGFR) — the same underlying calculation used by
the National Kidney Foundation's GFR calculator.

It uses the **CKD-EPI 2021 Creatinine Equation** (the current, race-free
version of the equation NKF's tool uses), classifies the result into a
CKD stage (G1–G5), and shows it with a color-coded badge. No data is
stored or sent anywhere — everything happens on-device.

## What's inside

- `App.js` — the entire app (UI + calculation logic)
- `app.json` — Expo app config (name, icon, splash screen settings)
- `package.json` — dependencies

## How to run it on your phone (fastest way — no Mac/Android Studio needed)

1. Install **Node.js** (v18+) on your computer if you don't have it:
   https://nodejs.org

2. Install the **Expo Go** app on your phone:
   - iOS: https://apps.apple.com/app/expo-go/id982107779
   - Android: https://play.google.com/store/apps/details?id=host.exp.exponent

3. Unzip this project folder, then in a terminal:
   ```bash
   cd egfr-app
   npm install
   npx expo start
   ```

4. A QR code will appear in the terminal.
   - iOS: scan it with your Camera app.
   - Android: scan it inside the Expo Go app.

   The app will load live on your phone. Any edits you make to `App.js`
   will hot-reload instantly.

## How to build a real installable app (App Store / Play Store)

Once you're happy with it, use **EAS Build** (Expo's free/paid cloud build
service) to produce an actual `.ipa` (iOS) or `.apk`/`.aab` (Android):

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform android   # or ios, or all
```

This gives you a real installable binary you can submit to the App Store
or Play Store, or just share as an `.apk` for Android testing. Full docs:
https://docs.expo.dev/build/introduction/

## The formula (CKD-EPI 2021)

```
eGFR = 142 × min(Scr/κ, 1)^α × max(Scr/κ, 1)^-1.200 × 0.9938^Age × (1.012 if female)

κ = 0.7 (female) or 0.9 (male)
α = -0.241 (female) or -0.302 (male)
Scr = serum creatinine in mg/dL
```

Stages shown:

| eGFR (mL/min/1.73m²) | Stage | Description |
|---|---|---|
| ≥ 90  | G1  | Normal or high |
| 60–89 | G2  | Mildly decreased |
| 45–59 | G3a | Mildly to moderately decreased |
| 30–44 | G3b | Moderately to severely decreased |
| 15–29 | G4  | Severely decreased |
| < 15  | G5  | Kidney failure |

## Notes / next steps you might want

- **Units**: this expects creatinine in **mg/dL** (US standard). If your
  users will enter **µmol/L** (common outside the US), divide by 88.4
  before calculating, or add a unit toggle.
- **Validation**: basic range checks are included; you may want stricter
  clinical bounds (e.g. age 18+, since CKD-EPI is validated for adults).
- **Disclaimer**: the app includes a "not medical advice" disclaimer —
  keep this if you plan to distribute it publicly.
- If you'd rather have data-saving/history later, that's a straightforward
  addition (local storage via `AsyncStorage`, or a backend) — just ask.
