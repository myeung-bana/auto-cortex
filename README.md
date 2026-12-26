# Auto Cortex Dashboard

The web app of Auto Cortex, a licensed multi-tenant CRM/CMS for car businesses (second-hand dealers and luxury car rentals). It has two portals in one Next.js app:

- **Business Space** (`/login`): a client's staff manage clients, listings, taxonomies and their team.
- **Master Console** (`/master-console/login`): platform admins create, suspend and size Business Spaces.

The backend (Postgres, Hasura, Auth and serverless Functions on Nhost) is the separate repo [auto-cortex-nhost](https://github.com/myeung-bana/auto-cortex-nhost). The product name shown to users comes from `instance.config.ts`; core ships as "AutoCore".

## Codebase

Turborepo with Yarn 1 workspaces. Next.js 15 (App Router), React 19, Tailwind 3, shadcn/ui.

```text
auto-cortex/
├── apps/dashboard/
│   ├── instance.config.ts        # instance: name, logo, colour, currency, units, locales, modules
│   ├── addons/                   # instance: add-on modules (empty in core)
│   ├── app/
│   │   ├── (auth)/               # Business Space sign-in, password reset
│   │   ├── (workspace)/          # Business Space: dashboard, clients, listings, taxonomies, users, settings
│   │   │   └── addons/           # instance: add-on pages
│   │   └── (master)/             # Master Console
│   ├── components/               # screens and forms, by area
│   ├── lib/
│   │   ├── api/                  # server-side calls to Nhost Functions (axios), Auth
│   │   ├── actions/              # server actions used by forms
│   │   ├── data/                 # data provider: Nhost, or in-memory mock
│   │   ├── instance/             # reads and checks instance.config.ts
│   │   ├── modules/              # module registry: core modules + add-ons → sidebar and route guard
│   │   ├── session/, master/     # cookies and sessions for each portal
│   │   ├── media/                 # Media Library helpers: types, limits, resize before upload
│   │   └── taxonomies/, format.ts, constants/
│   ├── middleware.ts             # refreshes the Nhost session; passes the path to the route guard
│   └── scripts/export-nhost-seeds.ts   # writes the backend's demo seed and catalogue migration
├── packages/ui/                  # shared shadcn/ui components and theme (globals.css)
├── packages/utils/               # domain types, Zod schemas, formatters
├── scripts/check-core-paths.sh   # core-path guard for instance repos
└── .autocortex/instance-paths    # the paths an instance owns
```

How a request flows: a page or server action calls `lib/api/*`, which posts to a Nhost Function with the user's access token from an httpOnly cookie. The Function checks the role and Business Space in the token and talks to Hasura. Nothing in the browser holds a token or the Hasura admin secret.

## Core and instance files

Auto Cortex works like WordPress core and `wp-content`. **Core** is everything in this repo. Each client (for example Vins Motors) runs a **dedicated instance**: their own Dashboard deployment and Nhost project, built from a tagged core release plus a small set of files that belong to that client. Those instance-owned paths are the `wp-content` of Auto Cortex. They're listed in [.autocortex/instance-paths](.autocortex/instance-paths):

| Path | Holds |
|---|---|
| `apps/dashboard/instance.config.ts` | Product name, logo, app icons, brand colour, locale, currency, distance unit, business natures offered, modules switched off, cookie prefix |
| `apps/dashboard/public/brand/` | Logo, app icons and other brand files referenced by the config |
| `apps/dashboard/addons/` | Add-on modules: `index.ts` registers them, `addons/<id>/` holds their code (see [addons/README.md](apps/dashboard/addons/README.md)) |
| `apps/dashboard/app/(workspace)/addons/` | Add-on pages, one folder per add-on id |
| `INSTANCE.md` | The instance's own notes: client, domains, Nhost project, contacts |
| `.autocortex/core-version` | The core release this instance runs, e.g. `v0.4.0` |

**The rule:** an instance never edits a core file. A change that belongs in core is made here, released as a new core version, and then merged into the instance.

- **Per client, without code:** `instance.config.ts`, or the space's settings in the Master Console (for example switching modules off for one space).
- **Per client, with code:** an add-on.
- **For everyone:** a core change and release.
- **A new npm dependency is a core change**, because `package.json` and `yarn.lock` are core files.

### Installed app (PWA)

The Dashboard can be installed as an app from any browser that supports it, over HTTPS. `app/manifest.ts` takes the name and icons from `instance.config.ts`; an instance with its own icons puts the four files listed in `lib/instance/types.ts` in `public/brand/icons/` and sets `product.appIconsPath`. `public/sw.js` only shows an offline page (`app/offline`). It never stores pages, data or photos, because they hold client data. It runs in production builds only.

### Instance repositories

Each instance has its own private repo, for example `vins-motors-dashboard`. It holds a full copy of core at a release tag plus the instance files.

```bash
git clone git@github_bana:myeung-bana/auto-cortex.git vins-motors-dashboard
cd vins-motors-dashboard
git remote rename origin core
git remote add origin git@github_bana:myeung-bana/vins-motors-dashboard.git
git checkout -b main v0.4.0
echo v0.4.0 > .autocortex/core-version
# edit the instance files, commit
git push -u origin main && git push origin v0.4.0
```

Upgrading to a new core release:

```bash
git fetch core --tags
git merge v0.5.0
echo v0.5.0 > .autocortex/core-version
git commit -am "chore(core): upgrade to v0.5.0"
git push && git push origin v0.5.0
```

The merge never conflicts, because the instance only changes its own files. Then deploy and check the release notes for any steps it needs.

**Why a full copy and not only the instance files** (the way some WordPress sites keep only `wp-content` in git):
- Vercel and Nhost deploy straight from the repo's contents. An instance-files-only repo would need a build step that downloads core at the right tag and copies the instance files over it before every deploy.
- Git stores core's history once, so the full copy costs little space. You also get the exact code that's running in one place.

Because the instance paths are a closed list, switching to an instance-files-only layout later is a scripting change, not a restructure.

**Enforcement:** CI runs [scripts/check-core-paths.sh](scripts/check-core-paths.sh) on every push. In an instance repo it fails if anything outside the instance paths differs from the core tag in `.autocortex/core-version`. It also fails if that tag isn't merged, or isn't in the repo. The list of allowed paths is read from the core tag, so an instance can't widen it. In this core repo there's no `core-version` file, so the check passes.

## Getting started

```bash
yarn install
cp apps/dashboard/.env.local.example apps/dashboard/.env.local
yarn dev:dashboard
```

Open [http://localhost:3000](http://localhost:3000).

| `NEXT_PUBLIC_USE_MOCK_DATA` | Behaviour |
|---|---|
| `true` | In-memory demo data and one-click demo sign-in. No backend needed. Data resets when the server restarts. |
| `false` | Real Nhost Auth and Functions. Set `NEXT_PUBLIC_NHOST_AUTH_URL` and `NEXT_PUBLIC_NHOST_FUNCTIONS_URL` (public endpoints only; the Hasura admin secret never goes here). |

Production deployments always use `false`.

Demo accounts in mock mode:

| Account | Business Space | Role |
|---|---|---|
| David Chen | Demo Motors (Dealer) | Business Owner |
| Sarah Mitchell, James Park | Demo Motors (Dealer) | User |
| Elena Rodriguez | Prestige Rentals (Rental) | Business Owner |
| Marcus Webb | Prestige Rentals (Rental) | User |
| Platform Super Admin | Master Console | Super admin |

## Toast messages

All toasts go through one place, so they look and behave the same:

- In the browser: `import { toast } from "@/lib/toast"`, then `toast.success("Listing saved")`. Also `error`, `info` and `warning`. Do not import from `sonner` directly.
- In a server action that redirects: `await flashToast({ type: "success", message: "…" })` from `lib/toast/flash`, right before `redirect()`. The next page shows it once. The browser can read it, so put nothing private in it.
- Position, colours and timing: `components/toast/toaster.tsx` and `lib/toast/index.ts`.

Keep an error on the page instead when the user has to read it while fixing something.

## Scripts

| Command | Does |
|---|---|
| `yarn dev:dashboard` | Start the Dashboard on port 3000 |
| `yarn typecheck` | Type-check every workspace |
| `yarn build` | Production build |
| `yarn --cwd apps/dashboard nhost:seeds` | Regenerate the backend's demo seed from the fixtures (`--catalogue` also rewrites the catalogue migration) |
| `scripts/check-core-paths.sh` | Core-path guard (instance repos) |

CI (`.github/workflows/ci.yml`) runs the core-path guard, the type-check and a production build in mock mode on every push to `dev` or `main` and on pull requests.

## Branches and versions

Work happens on `dev`. `main` is production and only moves at a release, which is merged from `dev` and tagged `vX.Y.Z`. Instances pin a core tag, never a branch.

### Commit messages

Every commit uses `<type>(<scope>): <summary>`, where the type is one of:

| Type | Use it for |
|---|---|
| `feat` | a new feature |
| `fix` | a bug fix |
| `refactor` | restructured code with the same behaviour |
| `perf` | a performance improvement |
| `docs` | documentation only |
| `style` | formatting or whitespace only |
| `test` | adding or updating tests |
| `chore` | maintenance, build tools, CI or dependencies |

Examples: `feat(listings): add bulk archive`, `fix(auth): keep session after refresh`, `docs: update setup steps`. A `!` before the colon marks a breaking change.

`scripts/check-commit-message.sh` enforces this. CI runs it on every push and pull request. Turn on the local hook once per clone so a bad message is caught before the commit is made:

```bash
git config core.hooksPath .githooks
```

## Licence

Proprietary. All rights reserved. Use is governed by [LICENSE](LICENSE) and the client agreement. `LICENSE` is currently a template: replace its bracketed fields and have it reviewed before relying on it.
