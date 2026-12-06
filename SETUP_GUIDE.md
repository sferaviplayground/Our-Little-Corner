# Setup & Free-Tier Deployment Guide — Our Little Corner

Everything in this app runs 100% on Firebase's **free Spark plan** (no credit card, no Firebase Storage, no Cloud Functions).

---

## Quick Checklist: Configured Access & Defaults

1. **Allowed Gmail addresses (already set)**:
   - `djcobrica@gmail.com` and `eminaarif@gmail.com` in both `src/config/access.ts` and `firestore.rules`
   - Sign in with Google only (no password needed).
2. **Default partner names & start date** (optional—editable anytime inside the app's **Settings** page):
   - `src/config/access.ts` → `DEFAULT_PARTNER_1_NAME`, `DEFAULT_PARTNER_2_NAME`, `DEFAULT_RELATIONSHIP_START_DATE`

---

## Step-by-Step: Free Firebase Setup & Hosting

### 1. Create a Free Firebase Project (Spark Plan)
1. Go to [https://console.firebase.google.com/](https://console.firebase.google.com/) and sign in.
2. Click **Add project**, give it a private name (e.g. `our-little-corner`), and disable Google Analytics (keeps it private and tracking-free).
3. Stay on the **Spark (No-cost)** plan—do not upgrade to Blaze.

### 2. Enable Google Sign-In
1. In the Firebase Console left sidebar, open **Build → Authentication → Get started**.
2. Go to the **Sign-in method** tab, click **Google**, toggle **Enable**, pick a support email, and click **Save**.

### 3. Create the Firestore Database
1. In the left sidebar, open **Build → Firestore Database → Create database**.
2. Choose a region close to you and start in **Production mode**.

### 4. Paste Your Security Rules (`firestore.rules`)
1. Open `firestore.rules` in this project (already locked to `djcobrica@gmail.com` and `eminaarif@gmail.com`).
2. In Firebase Console → **Firestore Database → Rules**, paste the entire contents of `firestore.rules` and click **Publish**.

> **Privacy reminder:** `robots.txt`, `<meta name="robots" content="noindex...">`, and `X-Robots-Tag` headers only prevent search engines from indexing your URL. Your actual privacy and security come from **Google Sign-In + these Firestore Security Rules**, which reject every other account on the server.

### 5. Connect Your Firebase Config (if deploying outside AI Studio)
- Your provisioned web config is in `firebase-applet-config.json`.
- If you create a fresh Firebase project manually, go to **Project Settings → Your apps → Web (`</>`)**, register the app, and copy its `firebaseConfig` values into `firebase-applet-config.json` (and remove `firestoreDatabaseId` or set it to `"(default)"` for a standard console database).

### 6. Deploy for Free on Firebase Hosting
Run these commands from the project folder:

```bash
npm install -g firebase-tools
firebase login
firebase init hosting
# Choose "Use an existing project", set public directory to "dist",
# choose "Yes" for single-page app rewrite, and keep your existing firebase.json headers.
npm run build
firebase deploy
```

Firebase will give you a private `https://your-project.web.app` link—and `firebase.json` automatically attaches `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet` headers to every route.
