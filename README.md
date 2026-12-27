# DistroMigrator Panel

The public website for [DistroMigrator](https://github.com/Xennus352/DistroMigrator). It contains the product overview, installation and migration guides, compatibility notes, a walkthrough, and downloads. Community questions and feedback go to the product repository's GitHub Issues so conversations persist and moderation uses GitHub accounts.

## Local development

Requires Bun and Node.js 20 or newer.

```sh
bun install --frozen-lockfile
bun run dev
bun run typecheck
bun run build
```

The Vite development server starts on `http://127.0.0.1:5366`. The production build goes to `dist/client`. The release API is a Vercel Function and is not available from the plain Vite development server; bundled downloads still work locally.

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

After deployment, verify both package URLs and `CHECKSUMS.txt` from the public domain. Then check a deep link such as `/docs/installation/linux` and the GitHub Issues links on `/forum`.

There is no on-site account, admin portal, forum database, download counter, or inventory upload. Theme, language and walkthrough progress remain in the visitor's browser. The desktop app's backup files are never sent to this website.
