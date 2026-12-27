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

The community uses a private, serverless Appwrite TablesDB database with four tables: `posts`, `replies`, `reports`, and `rate_limits`. Browsers talk only to `/api/community`; the Appwrite API key stays on the server. New posts and reports send Telegram notifications to the manager chat. The Telegram webhook checks `X-Telegram-Bot-Api-Secret-Token` before processing updates. Bot commands for visitors are `/start`, `/help`, `/latest`, `/post Title | Experience`, `/reply POST_ID | Reply`, `/report POST_ID | Reason`, `/downloads`, `/docs`, and `/community`. The manager can use `/hide POST_ID`, `/show POST_ID`, `/stats`, `/reports`, and the Hide button on notifications.

Configure these Vercel environment variables for production: `APPWRITE_ENDPOINT`, `APPWRITE_PROJECT_ID`, `APPWRITE_DATABASE_ID`, `APPWRITE_API_KEY`, `COMMUNITY_RATE_SALT`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_MANAGER_CHAT_ID`, `TELEGRAM_WEBHOOK_SECRET`, and `PUBLIC_SITE_URL`. See `.env.example`. Use a project API key with only `rows.read` and `rows.write` scopes. Keep the token, API key, rate salt and webhook secret out of Git. After deployment, run `bun run bot:webhook` with those variables present to register the Telegram webhook.

Create the Appwrite database with ID `distromigrator-community`. Give its tables no client permissions; only the server API key should read and write them. Create these TablesDB tables with required string columns:

| Table ID | Columns and maximum lengths | Indexes |
| --- | --- | --- |
| `posts` | `title` 120, `body` 3000, `author` 60, `category` 20, `status` 20, `source` 20 | `status` |
| `replies` | `postId` 36, `body` 1500, `author` 60, `status` 20, `source` 20 | `postId`, `status` |
| `reports` | `postId` 36, `reason` 500, `reporter` 60, `source` 20 | `postId` |
| `rate_limits` | `action` 30 | none |

The API uses Appwrite row IDs for post IDs and Telegram update deduplication. Preserve those IDs if data is migrated. Manager commands work only in the configured private manager chat. The Appwrite console remains the place for full administrative access to posts, replies and reports.

The bot token previously appeared in shared text. Rotate it through BotFather before adding it to Vercel, then set the new token as `TELEGRAM_BOT_TOKEN`. Do not paste the new token into an issue or commit.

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

There is no on-site account, admin portal, download counter, or inventory upload. Community posts, replies and reports are stored in Appwrite; posts and reports are also sent to the manager bot. Theme, language and walkthrough progress remain in the visitor's browser. The desktop app's backup files are never sent to this website.
