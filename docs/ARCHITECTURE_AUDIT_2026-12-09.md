# ONJJEM repository and architecture audit

**Audit date:** 9 December 2026  
**Scope:** Read-only inspection of GitHub repository structure, selected source files, package manifests, and deployment configuration.  
**Safety:** No production source files, deployments, secrets, databases, or live services were changed. This report is on the separate branch `audit/architecture-cleanup-2026-12-09`.

## Repositories found

Repositories visible in the connected GitHub account include:

- `onjjem` — public, large monorepo (about 2.26 GB according to GitHub metadata; 1,354 tree entries).
- `onjjem-website` — public static website repository (about 97,880 KB; 527 tree entries).
- `onjjem-api-server` — public API repository (about 11,989 KB; 550 tree entries).
- `onjjem-backend` — private repository (about 185 KB according to GitHub metadata). Its root contents endpoint returned an empty list; the Git tree endpoint returned 404, so its contents and purpose are not yet verified.
- `onjjem-privacy` and `PRIVACY-POLICY-FOR-ONJJEM` also exist and should be checked for policy source-of-truth and duplication before any consolidation.

## Confirmed architecture clues

### 1. The `onjjem` repository is a mixed-purpose monorepo

Its top level includes pnpm workspace configuration, a Railway deployment config, shared libraries, scripts, documentation, and a large `artifacts/` directory. That artifacts directory contains multiple independent applications and services, including:

- `artifacts/api-server/` — the ONJJEM API server source.
- `artifacts/onjjem-website/` — a Vite/React website project with its own `src/`, `public/`, package files and build config.
- Other app projects such as `canine-encyclopedia`, `owens-photofix`, `jemzi-doodles`, and others.

There are also many uploaded/design assets and screenshots in `attached_assets/`, plus documents and exports. This is a real mix of deployable code, historical project material, assets and generated output; it should not be treated as one simple website folder.

### 2. The monorepo's Railway config targets its internal API package

The root `railway.json` build command runs `pnpm --filter @workspace/api-server build`, and its start command runs `pnpm --filter @workspace/api-server start`. The root pnpm workspace explicitly includes `artifacts/api-server`.

The monorepo API package is named `@workspace/api-server`. Its manifest includes Stripe, database/Drizzle, Replicate, storage, mail and image-processing dependencies. Its app source includes Stripe webhook handling and the API router. This indicates it is not merely a static website bundle.

### 3. A separate public API repository exists, but it is not a straight copy of the monorepo API

In `onjjem-api-server`, the `src/index.ts` file has the same Git blob SHA as `onjjem/artifacts/api-server/src/index.ts`, so those entry-point files are byte-identical.

However, the package manifests and application code differ materially:

- The standalone repository's `package.json` has a smaller dependency set (Express, CORS, Pino, Google GenAI, HEIC conversion, etc.).
- Its `src/routes/index.ts` mounts health, canine, privacy and free-scan routes.
- The monorepo API package has a much broader dependency set, including Stripe and database packages, and its app includes Stripe webhook handling.

This is evidence of shared/copied starting code or a related service, but not proof that either repository is safe to delete or that they serve the same production traffic.

### 4. The static website points at a Railway API origin

The `onjjem-website/landing.js` file defines an API base URL at `https://onjjem-production-5ef8.up.railway.app`. Its `_redirects` file also proxies `/api/*` to that same Railway host. This suggests the deployed static site relies on that Railway service for API calls. The repository inspection alone does not establish which GitHub repository Railway currently builds for that hostname; the Railway project/service configuration must be checked before changing deployment wiring.

### 5. The website repository itself contains a lot of flat, hand-maintained pages and assets

The website repo has hundreds of files, including product-specific HTML pages, shared `landing.js` and `landing.css`, images/videos, redirects, feeds, sitemap, and a bundled JavaScript/CSS pair. Some assets have multiple format or version variants. This may offer opportunities for organization and cleanup, but filenames or apparent duplicates alone are not enough to establish that a file is unused.

## Important risks / issues to investigate

1. **Possible duplicated API source:** compare full route trees, shared logic, environment variable requirements and recent commits between `onjjem/artifacts/api-server` and `onjjem-api-server`.
2. **Deployment source-of-truth:** verify Railway's connected repository, branch, root directory, build command and domain mapping for `onjjem-production-5ef8.up.railway.app`.
3. **Private backend repository:** `onjjem-backend` is private and its root was empty in the accessible API response. Its purpose remains unknown. Confirm whether it is intentionally empty, a placeholder, or inaccessible due to GitHub integration permissions.
4. **Monorepo identity conflict:** `onjjem/replit.md` contains unresolved Git conflict markers and contradictory project descriptions (ONJJEM workspace vs Owens Photofix). This file needs a human-confirmed project identity before editing.
5. **Build outputs and dependencies:** the standalone API repository tree includes `dist/` and `node_modules/` entries. Determine whether these are tracked generated files; if so, they may inflate the repository and should be handled with a safe ignore/build strategy, not blindly deleted.
6. **Website cleanup:** check all HTML references, JavaScript dynamic imports, redirects, feeds, SEO files and external consumers before moving or removing any page or asset.
7. **Secrets and customer data:** inspect for accidental secrets or personal/customer data using a secure scanning process. Do not copy secret values into this report or commit them.

## Recommended sequence

1. Confirm live hosting/deployment mapping first (Cloudflare Pages and Railway).
2. Map every production API endpoint used by the website and mobile apps to its serving repository.
3. Compare API source trees and identify the authoritative implementation for each route.
4. Create a dependency/reference map for the static website before moving assets or pages.
5. Separate deployable projects from historical artifacts/assets in the monorepo, using documentation and workspace boundaries first.
6. Only after verification, propose deletions or moves as small reviewable pull requests. Keep backups and preserve Git history; do not delete repositories or production data as part of cleanup.

## Current conclusion

There is genuine repository sprawl and at least one related API implementation in more than one repository. The evidence does **not** yet justify deleting or merging anything. The safest next step is a deployment and endpoint ownership map, then a staged cleanup plan with all changes isolated from the live site.
