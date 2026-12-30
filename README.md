# Handmade Bliss

Vite + React + TypeScript storefront with custom-quote orders, customer chat, and an admin studio panel.
Currently runs out-of-the-box with `localStorage` and includes full scaffolding for **Firebase** (Hosting, Auth, Firestore, and Storage) alongside the existing `vercel.json`.

## Local Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Firebase Setup & Deployment

1. **Install Firebase CLI** (if not installed):
   ```bash
   npm install -g firebase-tools
   firebase login
   ```
2. **Set your Firebase project ID**:
   Update `.firebaserc` (replace `your-firebase-project-id`), or run:
   ```bash
   firebase use --add
   ```
3. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and fill in your Firebase Web App credentials from *Firebase Console → Project settings → General → Your apps*.
   ```bash
   cp .env.example .env.local
   ```
   The client scaffold lives in [src/lib/firebase.ts](src/lib/firebase.ts). Until keys are provided, `isFirebaseConfigured` is `false` and the app continues running locally with `localStorage`.
4. **Deploy to Firebase Hosting**:
   ```bash
   npm run deploy:hosting
   ```
   To deploy Hosting, Firestore rules/indexes, and Storage rules together:
   ```bash
   npm run deploy:firebase
   ```
5. **Local Firebase Emulators** (optional):
   Set `VITE_FIREBASE_USE_EMULATORS=true` in `.env.local`, then run:
   ```bash
   npm run firebase:emulators
   ```

## Admin Access Note (Production)

`firestore.rules` and `storage.rules` check for the Firebase Auth custom claim `admin == true` (`request.auth.token.admin == true`). Before migrating live auth from `src/context/StoreContext.tsx` to Firebase Auth, assign the `admin` custom claim to your admin account using the Firebase Admin SDK and remove the hardcoded client-side admin credentials from `StoreContext.tsx`.
