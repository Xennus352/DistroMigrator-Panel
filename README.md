# DistroMigrator Panel

The public website for [DistroMigrator](https://github.com/Xennus352/DistroMigrator). It contains the product overview, installation and migration guides, compatibility notes, a walkthrough, downloads, and a community for experiences, replies and reports.

## Local development

Requires Bun and Node.js 20 or newer.

```sh
bun install --frozen-lockfile
bun run dev
bun run typecheck
bun run build
```

The Vite development server starts on `http://127.0.0.1:5366`. The production build goes to `dist/client`. Vercel Functions are not available from the plain Vite development server; use `vercel dev` with configured environment variables to test community and release APIs locally.

## Community and Telegram bot

The community and managed site content use a private, serverless Appwrite TablesDB database with five tables: `posts`, `replies`, `reports`, `rate_limits`, and `site_content`. Browsers talk to `/api/community` and `/api/content`; the Appwrite API key stays on the server. New posts and reports send Telegram notifications to the manager chat. The Telegram webhook checks `X-Telegram-Bot-Api-Secret-Token` before processing updates. Bot commands for visitors are `/start`, `/help`, `/latest`, `/post Title | Experience`, `/reply POST_ID | Reply`, `/report POST_ID | Reason`, `/downloads`, `/docs`, and `/community`. The manager can use `/help` in the private manager chat to list moderation and content commands.

Configure these Vercel environment variables for production: `APPWRITE_ENDPOINT`, `APPWRITE_PROJECT_ID`, `APPWRITE_DATABASE_ID`, `APPWRITE_API_KEY`, `COMMUNITY_RATE_SALT`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_MANAGER_CHAT_ID`, `TELEGRAM_WEBHOOK_SECRET`, and `PUBLIC_SITE_URL`. See `.env.example`. Use a project API key with only `rows.read` and `rows.write` scopes. Keep the token, API key, rate salt and webhook secret out of Git. After deployment, run `bun run bot:webhook` with those variables present to register the Telegram webhook.

The dedicated Singapore Appwrite project is `DistroMigrator` (`6b3148da000d3dc5acad`) under `capeloise324@gmail.com`. Database `distromigrator-community` and its five private tables were provisioned on 2026-12-28. To prepare the tracked schema template for a new environment or recovery:

```sh
APPWRITE_PROJECT_ID=6b3148da000d3dc5acad bun run appwrite:prepare
appwrite login
appwrite push tables --all
```

`appwrite.config.json` is generated locally and ignored by Git. Review the CLI's planned changes before confirming. The template defines database `distromigrator-community` and tables with no client permissions; only the server API key should read and write them. The project has a separate `distromigrator-panel-runtime` key with only `rows.read` and `rows.write` scopes for Vercel. The CLI uses your Appwrite login to provision the schema. Do not push this template to the existing production project unless you intend to reconcile its schema.

The TablesDB tables contain these required varchar columns:

| Table ID | Columns and maximum lengths | Indexes |
| --- | --- | --- |
| `posts` | `title` 120, `body` 3000, `author` 60, `category` 20, `status` 20, `source` 20 | `status` |
| `replies` | `postId` 36, `body` 1500, `author` 60, `status` 20, `source` 20 | composite `postId`, `status` |
| `reports` | `postId` 36, `reason` 500, `reporter` 60, `source` 20 | `postId` |
| `rate_limits` | `action` 30 | none |
| `site_content` | `kind` 24, `slug` 120, `status` 20, `payload` longtext | composite `kind`, `status` |

The API uses Appwrite row IDs for post IDs and Telegram update deduplication. Preserve those IDs if data is migrated. Manager commands work only in the configured private manager chat. The Appwrite console remains available for full administrative access.

The private `/portal` route lets the `captain_smk_dev` Appwrite account sign in by email code, moderate posts, replies and reports, and publish page headings, guides and checksum-bearing download links. That account must have the `panelAdmin` label. `/api/admin` verifies its Appwrite JWT and account identity on every request; access to the route alone grants no management rights. Published entries are returned by `/api/content`, while drafts remain private. The public pages use built-in copy when no published override is present. A published guide appears under `/docs`, and a published download appears on `/downloads`.

The desktop app reads `/api/desktop`, a public endpoint that combines the latest published GitHub release with published Appwrite site content. In `/portal`, edit the `desktop` page heading and intro to change the message shown in desktop Settings. The endpoint also returns the count of managed downloads. The desktop app links to `/downloads`, `/docs`, and `/forum`; it installs updates only through its signed Tauri updater.

The bot token previously appeared in shared text. Rotate it through BotFather before adding it to Vercel, then set the new token as `TELEGRAM_BOT_TOKEN`. Do not paste the new token into an issue or commit.

Before the production deploy, set all variables from `.env.example` in the linked Vercel project for the Production environment. Use the dedicated Appwrite project ID and the runtime key. Set `PUBLIC_SITE_URL` to the final HTTPS origin, with no trailing slash. After deployment, register the webhook with `bun run bot:webhook` from a shell that has the new bot token, site URL, and webhook secret. Check `/api/community` returns an empty posts list, then create and hide a test post to verify storage and moderation.

If the forum or content API returns 503, run `node scripts/repair-forum.mjs` from this repository. It reads the linked Vercel Production configuration into a temporary private directory, verifies the runtime API key against Appwrite, repairs the project/database variables and missing posting rate salt, deploys, and checks both public endpoints. If the key is missing, it prompts in the terminal without echoing it. You can supply a replacement through the `APPWRITE_API_KEY` environment variable. The key needs `rows.read` and `rows.write` scopes for the dedicated project. Temporary files are deleted on exit. Reading public content does not require the posting rate salt; writes require it.

If the Telegram bot is silent, run `node scripts/repair-bot.mjs`. It verifies the token belongs to `@distro_migrator_manager_bot`, configures its Production token and webhook secret, deploys, verifies the webhook route and secret, registers the webhook, and updates the public command menu. Missing tokens are requested without echoing in the terminal. Public help, download, docs, forum and feedback commands work without Appwrite access. Community submissions and moderation still require Appwrite. The repair keeps queued Telegram updates.

## Downloads and releases

`public/downloads/files/` contains the currently available unsigned Linux x64 DEB and RPM development packages and `CHECKSUMS.txt`. The catalog in `src/content.ts` records each file's exact filename, byte size and SHA-256 hash. Before changing a bundled package, copy the new product build into that folder, update the catalog and checksum file, then check the hashes again in `dist/client/downloads/files/`.

`api/releases/latest.ts` reads the latest published release of `Xennus352/DistroMigrator`. It offers only x64 installer assets with a valid GitHub SHA-256 digest or an entry in the release's `CHECKSUMS.txt`. Draft releases and files without hashes stay unavailable. The panel automatically displays verified Windows installers when the product's native release workflow publishes them. The site does not build desktop installers itself.

## Vercel deployment

`vercel.json` configures a Vite build, serves `dist/client`, runs the release API as a Function, and sends client-side routes to `index.html`. Static files under `/downloads/files/` and `/assets/` are served directly.

```sh
vercel link
vercel deploy
# Test the preview URL, including /docs, /downloads and /api/releases/latest.
vercel deploy --prod
```

After deployment, verify both package URLs and `CHECKSUMS.txt` from the public domain. Then check a deep link such as `/docs/installation/linux`, create a test post on `/forum`, and confirm the manager bot receives its notification.

There is no public on-site account, download counter, or inventory upload. Community posts, replies and reports are stored in Appwrite; posts and reports are also sent to the manager bot. Theme, language and walkthrough progress remain in the visitor's browser. The desktop app's backup files are never sent to this website.
