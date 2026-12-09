# ONJJEM repository audit — 9 December 2026

## Purpose

This is a read-only first-pass map of the GitHub repositories related to ONJJEM. It is not a cleanup plan approval and makes no assumptions that files are safe to delete.

## Repositories found

| Repository | Visibility | Default branch | First-pass role / observation |
|---|---|---|---|
| `onjjem-website` | Public | `main` | Static storefront. Contains HTML product/category pages, shared `landing.js` and `landing.css`, images, product feeds, and Cloudflare Pages routing. |
| `onjjem` | Public | `main` | Large pnpm workspace (1,354 tracked paths in the recursive tree). Contains `artifacts/api-server`, app projects, shared libraries, scripts, documents, and a large `attached_assets` collection. |
| `onjjem-api-server` | Public | `main` | Separate Express API project. Its current route index mounts health, canine, privacy and free-scan routes. It is not safe to assume this is the live ONJJEM shop API. |
| `onjjem-backend` | Private | `main` | Repository exists, but its Git tree could not be read in this pass. Needs a separate access/contents check before its purpose can be determined. |
| `onjjem-privacy` | Public | `main` | Separate privacy-related repository; needs dependency/deployment mapping. |
| `PRIVACY-POLICY-FOR-ONJJEM` | Public | `main` | Separate privacy-policy repository; needs dependency/deployment mapping. |

## Confirmed connections and clues

1. The live website repository's `_redirects` sends `/api/*` requests to `https://onjjem-production-5ef8.up.railway.app/api/:splat`. Its `landing.js` also defines that Railway host as `API_BASE`.
2. The `onjjem` workspace has a root `railway.json` whose build and start commands target the pnpm workspace package `@workspace/api-server`, located at `artifacts/api-server`.
3. The entrypoint file `src/index.ts` has the same Git blob SHA in `onjjem/artifacts/api-server` and `onjjem-api-server/src`. That proves the entrypoint text is identical, but does **not** prove the projects are interchangeable.
4. Their package manifests and route composition differ. The workspace API has a broader shop-oriented codebase (including Stripe, fulfilment and many shop routes); the standalone `onjjem-api-server` route index currently mounts health, canine, privacy and free-scan routes. Treat these as distinct until deployment configuration proves otherwise.
5. The `onjjem` repository contains multiple application artifacts and shared libraries, so it is a multi-project workspace rather than a clean, single-purpose website repository.
6. The root `replit.md` in `onjjem` contains unresolved Git conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`) and mixed project notes. This is a documentation defect, not evidence that the referenced apps or code are unused.

## Initial cleanup risks

- The website, Railway API, database/schema packages, Stripe webhook handling, Prodigi fulfilment, photo/cartoon services, and mobile apps may depend on one another.
- A file being absent from the website repository does not mean it is unused; it may live in the workspace or backend repository.
- The large `attached_assets`, generated `dist`, and bundled frontend files need reference/build/deployment checks before any removal.
- The private `onjjem-backend` repository remains unclassified in this pass.

## Safe next steps

1. Identify the actual production deployment source for the Railway URL and verify which repository/branch Railway builds.
2. Inspect Cloudflare Pages project settings/build source and confirm the production website repository and branch.
3. Inspect GitHub Actions, Railway configuration, Cloudflare configuration, environment-variable *names* (never values), and references between projects.
4. Build a dependency map for each route, scheduled task, webhook, app and asset.
5. Mark files as **keep**, **candidate for archive**, or **candidate for deletion**, with evidence and owner approval.
6. Only then move or remove files, in small reversible commits, with builds and smoke tests after each change.

## Current change scope

This audit document is the only intended change on branch `audit/architecture-cleanup-2026-12-09`. No application code, live deployment, data, secrets, or production branch has been changed.
