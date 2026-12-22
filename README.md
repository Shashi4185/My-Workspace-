# My Work Space ❤️‍🔥

Kintsugi Colour Edition — a personal productivity workspace with creative writing, project management, GenAI learning and a 90-day lifestyle tracker.

## Included

- Kintsugi dashboard, black/ivory themes, Nunito, rounded cards, gold banner and optional project colours.
- Project tasks, progress rings, notes, catch-up, daily priorities and activity.
- Writer studio with stories, genre, characters and a writing editor.
- GenAI roadmap, configurable ChatGPT link, five-minute elapsed-time check-in, streak calendar and freeze rules.
- Life 2.0 daily missions, assessment, logs, journal, budget and analytics.
- Profile editing, backup import/export, Google sign-in and Firebase user-scoped cloud sync.
- Installable web manifest and service worker. Offline navigation displays a reconnect message.

The release uses the actual deployed Kintsugi application, adapted to static hosting. New workspaces do not include the developer's photo, private ChatGPT project URL, personal scores, budgets or historical study records. Existing Firebase data is kept under the original collection, so existing account records do not need a database migration. Existing records may have their original project names and dates.

## Publish using GitHub Pages

1. Back up your old working folder and use Profile > Export backup in the old app before changing hosting.
2. Extract this ZIP into a new folder. It contains the repository files directly, including the hidden `.github` folder.
3. Commit the contents to your GitHub repository. For a newly created, empty repo named `My-Work-Space`, use these commands from inside the extracted folder:
   ```powershell
   git init -b main
   git add .
   git commit -m "Release My Work Space Kintsugi Colour Edition"
   git remote add origin https://github.com/Shashi4185/My-Work-Space.git
   git push -u origin main
   ```
   If the repository is not empty, clone it and apply the release to that checkout rather than force-pushing.
4. On GitHub, open Settings > Pages and select GitHub Actions as the source. Open Actions > Deploy My Work Space and use Run workflow on main if needed.
5. Once deployment succeeds, open the Pages URL shown in Settings. The workflow publishes only `web/`.

## Firebase configuration

This build uses the existing Firebase project `processos-33f30` and popup authentication through `processos-33f30.firebaseapp.com`. It never calls a local Worker authentication route.

- In Firebase Console, Authentication > Sign-in method, enable Google.
- In Authentication > Settings > Authorized domains, ensure `shashi4185.github.io` is present. Keep the Firebase default domain.
- If a custom/restricted Google OAuth web client is in use, verify its authorized redirect URI includes `https://processos-33f30.firebaseapp.com/__/auth/handler`. Follow the Firebase provider configuration; do not put the OAuth client secret in this repository.
- Keep Firestore rules user-scoped. `firestore.rules` includes the rules previously supplied for this app. Review your existing rules before making any console changes.
- Open the GitHub Pages address in an ordinary Chrome tab, allow popups for the site, select Profile > Connect Google, and choose the same Google account as before. The app displays the Firebase error code if popup sign-in fails.

The browser Firebase configuration is the public configuration for this project. Never place service-account keys, admin credentials, provider client secrets, private backups or personal exports in the repository. Firebase rules and authorization must enforce access.

If you had local-only progress on the old host, sign in and verify the cloud copy first. Use Profile > Import backup only if needed. A new origin cannot automatically read local storage from an old origin. Do not overwrite your cloud workspace with an empty local workspace.

## Gen AI Developer

Use Set ChatGPT project link to save your own ChatGPT project URL in your workspace. Resume Learning opens it in a new tab. A check-in is based on five minutes of elapsed time after launch; the page cannot observe activity in another tab. Mark completed topics manually.

GitHub Pages serves static content and cannot run the previous hosted Worker or its authenticated ChatGPT update endpoints. Automatic ChatGPT conversation synchronization is explicitly disabled here. Firebase project sync remains available. Restoring automatic conversation sync requires separately hosted, authenticated backend endpoints and a verified integration. JARVIS is a planning workspace; device-control assistant features are not implemented.

## Check the source

Run these commands from the repository root if Node.js is installed:

```powershell
node tests/smoke.cjs
```

The smoke test performs simulated DOM checks, verifies referenced assets, and checks the application defaults and navigation. GitHub Actions runs this and JavaScript syntax checks. Google account sign-in and actual production browser rendering are not covered by those tests.
