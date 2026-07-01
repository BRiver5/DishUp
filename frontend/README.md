# DishUp — Frontend (Expo / React Native)

Recipe manager app. No accounts — a device UUID (`expo-secure-store`, generated
with `expo-crypto`) identifies all data and is sent as `X-Device-Id` on every
request. Built with Expo Router, React Query, and Reanimated.

## Requirements

- **Node.js 20+** and npm (not currently installed on this machine — install from
  https://nodejs.org before running).
- The DishUp backend running and reachable (see `../backend/README.md`).

## Install

```bash
cd frontend
npm install
# Reconcile any dependency versions with the pinned Expo SDK 54 (recommended):
npx expo install --fix
```

> This project targets **Expo SDK 54.0.8**. `package.json` pins known-good
> versions, but running `npx expo install --fix` once ensures every native
> package matches the SDK exactly so `expo-doctor` stays clean.

## Point the app at your backend

The API base URL is read from `app.json` → `expo.extra.apiBaseUrl` (default
`http://localhost:8000`).

- iOS simulator / web: `http://localhost:8000` works.
- **Physical device / Expo Go / Android emulator:** `localhost` is the phone, not
  your computer. Set `apiBaseUrl` to your machine's LAN IP, e.g.
  `http://192.168.1.50:8000`, and start the backend with
  `uvicorn app.main:app --host 0.0.0.0 --port 8000`.

## Run

```bash
npx expo start
# then press: a (Android), i (iOS), w (web), or scan the QR in Expo Go
```

## Health check

```bash
npx expo-doctor
```

## Structure

```
app/                     Expo Router routes
  (tabs)/                Home, Search, Profile tabs
  recipe/new.tsx         Add Recipe (modal)
  recipe/[id]/index.tsx  Recipe Detail
  recipe/[id]/cook.tsx   Start Cooking step-through + rating
  privacy.tsx            Privacy Policy
src/
  api/                   axios client (X-Device-Id interceptor) + typed calls
  identity/deviceId.ts   device UUID generation + secure persistence
  hooks/                 React Query hooks
  components/            RecipeCard, FilterPills, PrimaryButton, DistributionBar, …
  theme/                 colors, radii, typography tokens
assets/                  icon, splash, adaptive-icon (black/white, serif "D")
```

## Release build (Android AAB)

The app id / bundle identifier is a placeholder — replace `com.dishup.app` in
`app.json` with your real reverse-domain id before building.

```bash
npm install -g eas-cli
eas build -p android --profile production
```

Permissions (camera, photo library) have purpose strings configured in
`app.json`; a Privacy Policy screen is included (linked from Profile).
