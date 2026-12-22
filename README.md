# 2027 — The Year I Level Up

An interactive, responsive 2027 vision board built with vanilla HTML, CSS, and JavaScript. It brings six personal ambitions together in a dark charcoal interface with warm gold and electric-blue accents.

> **DREAM BIG. BUILD CONSISTENTLY. MAKE IT HAPPEN.**

## Features

- Six starter themes: career, AI / machine learning, portfolio, financial growth, global opportunity, and personal growth.
- Edit each theme, future scene, affirmation, and next step.
- Mark milestones as complete and track progress across the board.
- Reorder cards with drag-and-drop or the up / down controls.
- Automatically save edits and progress in browser `localStorage`.
- Export a JSON backup of your board.
- Import a previous JSON backup, including saved card order, completion state, text, and custom photos.
- Reset the board to the original six starter cards with a confirmation step.
- Upload a personal photo for any vision card; images are resized before being saved locally.
- Download a 1080 × 1920 PNG phone wallpaper based on your current board.
- Start with suggested January milestones, then plan monthly milestones for each vision goal, mark them complete, or remove them.
- View monthly activity analytics, completion rates, and progress by goal.
- Review a timeline inside each goal card and filter the full roadmap by month.
- Create a read-only portfolio link that snapshots goals and milestones for sharing.
- Plan dated weekly actions for each goal, mark them complete, and review seven-day activity.
- Save a private weekly reflection covering wins, blockers, and next-week focus.
- Include weekly actions and reflections in portable JSON backups and restore them on another browser.
- Print-friendly layout.
- Responsive design for desktop, tablet, and mobile.
- No framework, build step, or package installation required.

## Run locally

### Option 1: Python

From the project directory, run:

```bash
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in your browser.

### Option 2: VS Code

Open the folder in VS Code and use the Live Server extension, or open `index.html` directly in your browser. A local server is recommended for the best experience.

## Personalize the board

1. Open the site and select **EDIT** on any card.
2. Change the theme title, future scene, affirmation, and next step.
3. Select **Save changes**. Updates are stored in that browser automatically.
4. Use **MARK DONE** to track a completed milestone.
5. Drag cards to rearrange them, or use the arrow controls in each card footer.
6. Select the download icon in the top-right corner to export a JSON backup.
7. Select the import icon to restore a previously exported JSON backup, including its card order, completion state, text, and embedded custom photos.
8. Select **EDIT** on a card to upload your own JPG, PNG, or WebP photo, or restore its original photo.
9. Select the phone icon in the top-right corner to download a 1080 × 1920 PNG wallpaper.
10. Select the reset icon to restore all six starter cards. This replaces current edits and progress; export a backup first if you want to keep them.
11. Use the Monthly planner to add month-specific milestones to each goal, mark them complete, or remove them.
12. Review the Analytics section for monthly completion and progress by goal.
13. Select **Share portfolio** to create a read-only link. The link includes goal text and milestones, but not photos uploaded from your device. Anyone with the link can view its contents.

Photo uploads and edits are saved in the current browser's local storage. They are not automatically synced to other devices or included in the public GitHub Pages site. To move your board to another browser, export a JSON backup from the first browser and import that file in the second browser.

## Images and fonts

The starter board uses remotely hosted Unsplash images and Google Fonts. An internet connection is needed for those images and fonts to load. To use your own photography, replace the `image` and `imageAlt` values in `starterGoals` in `app.js` with your own image paths and descriptions. Put local images in `assets/` and use paths such as `assets/my-photo.jpg`.

The layout and core interactions do not depend on a framework or external JavaScript library.

## Deploy with GitHub Pages

1. This project is hosted in the public repository [interactive-2027-vision-board-website](https://github.com/olivermooz-117/interactive-2027-vision-board-website).
2. Push the contents of this folder to the repository's root.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and `/ (root)` folder, then save.
6. Wait for GitHub Pages to publish the site. The published URL will appear in the Pages settings.

### Push from your terminal

Create an empty repository on GitHub first, then run these commands from this project folder:

```bash
git init
git add .
git commit -m "Build interactive 2027 vision board"
git branch -M main
git remote add origin https://github.com/olivermooz-117/interactive-2027-vision-board-website.git
git push -u origin main
```

The GitHub repository already exists. When cloning it, do not run `git init` or add a second remote; use the existing `origin` remote.

## Project structure

```text
interactive-2027-vision-board-website/
├── assets/
│   └── favicon.svg
├── app.js
├── planner.js
├── index.html
├── styles.css
├── .gitignore
├── LICENSE
└── README.md
```

## License

MIT — see [LICENSE](LICENSE).

## Goals workspace (V4)

The planner stores up to 60 monthly milestones per vision goal in the same browser-local board data. Milestones are included in JSON backups and restored when a backup is imported. The monthly analytics are calculated from those saved milestones; no external analytics service or backend is used.

The read-only portfolio is a self-contained snapshot encoded in the URL fragment. It can be opened on GitHub Pages without a server database. The snapshot includes goal text, milestone notes, and completion state. Custom photos uploaded into browser storage are intentionally excluded from share links; the original remotely hosted photos are used instead. Treat the generated link as public: anyone who receives it can view the snapshot.


## Weekly execution (V5)

The Weekly Review section adds dated actions connected to one of the six vision goals. Actions can be completed or deleted, and the selected week displays a seven-day activity summary. Each week also has a private reflection with three prompts: what went well, what was challenging, and what to focus on next.

Weekly actions and reflections are stored locally in this browser. They are included in JSON backups and restored when a V5 backup is imported. Older backups without weekly review data continue to import without replacing the current weekly journal. The public read-only portfolio link intentionally excludes daily actions and reflection notes.

## AI planning studio (V6)

The AI planning studio prepares a context-aware prompt from your saved vision goals and existing monthly milestones. Copy the prompt into ChatGPT, ask it to return the requested JSON, then paste the response back into the app and review it before applying. The browser app does not call an AI API, transmit your data automatically, or require an API key. You decide what information to share with ChatGPT. Imported suggestions are validated and duplicate month/goal/title combinations are skipped.

## Command center, accounts, and optional cloud sync (V8)

The command center combines goal completion, monthly milestone progress, weekly action completion, and a top-focus summary. It is calculated locally from the existing board and weekly review stores.

### Local-only mode

The app continues to work without a Supabase account. Local browser storage remains the default. Cloud sync is manual and optional.

### Enable Supabase cloud sync

1. Create a Supabase project and enable Email authentication. Configure the allowed site URL and redirect URLs for your GitHub Pages address.
2. Run `supabase/schema.sql` in the Supabase SQL Editor. It creates a per-user snapshot table and enables Row Level Security policies that restrict every operation to `auth.uid() = user_id`.
3. Edit `supabase-config.js` and set `url` to your project URL and `anonKey` to the public anon/publishable key.
4. Commit the configured file and deploy the site. The public anon/publishable key is designed for browser clients when RLS is correctly configured; **never use or publish the service-role key**.
5. Use the **Log in** or **Sign up** buttons in the top-right corner. Confirm the email address if email confirmation is enabled. Use **Save to cloud** on the device with the current board, then log in on another device and choose **Restore from cloud**.

Cloud sync stores one JSON snapshot per account, including the six goals (and their milestones) plus the weekly action log and reflections. Save and restore are explicit user actions; there is no automatic background synchronisation. Large embedded photos can make a snapshot too large, so keep custom images compressed. Anyone with access to your account can access its cloud snapshot. Use a strong unique password and keep your email account secure.

The included `supabase/schema.sql` is the security boundary for database access. Do not remove its Row Level Security policies. For production use, verify your Supabase Auth email confirmation and URL settings before sharing the app.


## Public accounts and Supabase authentication (V8)

The top-right **Log in** and **Sign up** actions use Supabase Auth email/password accounts. To allow visitors to register:

1. In Supabase, open **Authentication → Sign In / Providers** and enable **Allow new users to sign up**.
2. Keep **Confirm email** enabled for a public app. Add the deployed GitHub Pages URL to **Authentication → URL Configuration → Redirect URLs**. The app passes the current site URL as the email confirmation and password recovery redirect.
3. Configure a custom SMTP provider before inviting the public. Supabase's default email sender is for testing and is restricted to project-team addresses with a low send limit. Do not disable email verification just to bypass delivery setup.
4. Before promoting public registration, add a CAPTCHA widget (hCaptcha or Cloudflare Turnstile) to the signup and password-reset forms, pass its token to Supabase Auth, and review Auth rate limits. This patch does not include a CAPTCHA provider/site key because those credentials must be created in your own provider account.
5. Keep the database RLS policies in `supabase/schema.sql`. They restrict each cloud snapshot to the authenticated user's own `auth.uid()`.

**Important local-first behavior:** creating an account does not automatically upload or isolate the board already stored in the current browser. Each user must explicitly choose **Save to cloud** or **Restore from cloud**. Signing out does not erase local browser storage, so do not use the same browser profile for sensitive boards on a shared computer. Never put a Supabase service-role key in this static website; only the public publishable/anon key belongs in `supabase-config.js`.

## Automated quality gate (V9)

The repository includes Playwright end-to-end tests for the vision board, monthly planner, weekly review, data backups/reset, AI planning, account flows, and mobile/accessibility behavior. The Supabase client is mocked in automated tests; tests do not create real users, send emails, or write to the live database.

### Run browser tests locally

Requirements: Node.js 20 or newer, npm, and Python 3.

```bash
npm install
npx playwright install chromium
npm test
```

Useful commands:

```bash
npm run test:headed
npm run test:ui
npm run test:accessibility
npm run test:report
```

Commit `package.json` and `package-lock.json` together. GitHub Actions runs the suite on pushes and pull requests to `main`. The accessibility run attaches a complete axe JSON report and currently blocks critical violations; review all other findings in the report and progressively reduce them.

### Live authentication checks

Automated authentication tests use a mock Supabase client. Separately test real registration, email confirmation, password recovery, login, logout, and cloud snapshot ownership using a dedicated test account. Do not use a personal production account for destructive restore or reset tests.

