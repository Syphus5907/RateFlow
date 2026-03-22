# Rate Flow Workspace

## Overview

Rate Flow is a data entry and rate tracking app with role-based access control. It's a pnpm workspace monorepo using TypeScript.

## Authentication

Simple username/password login (no external OAuth). Credentials are bcrypt-hashed.

**Default super user account (seeded on startup):**
- Username: `admin`
- Password: `admin@123`

New sub users must be added manually via the database or by an admin in the Users page.

## User Roles

- **Super User** (`role: "super"`) — Full access: Settings, Template creation/editing, all Entries, User management, CSV/Excel download
- **Sub User** (`role: "sub"`) — Limited: Data entry only, view own entries, CSV/Excel download (if allowed by admin)

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Auth**: Replit Auth (OpenID Connect with PKCE)
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server (auth, templates, entries, users, settings)
│   └── rate-flow/          # React + Vite frontend
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas + auth types
│   ├── replit-auth-web/    # useAuth() hook for Replit Auth
│   └── db/                 # Drizzle ORM schema + DB connection
│       └── src/schema/
│           ├── auth.ts     # sessions + users tables (with role column)
│           └── rateflow.ts # templates + entries tables
├── scripts/
├── pnpm-workspace.yaml
├── tsconfig.json
└── package.json
```

## API Routes

All routes prefixed with `/api`:

| Route | Auth | Role | Description |
|-------|------|------|-------------|
| GET /auth/user | - | - | Current user or null |
| GET /login | - | - | OIDC login redirect |
| GET /callback | - | - | OIDC callback |
| GET /logout | - | - | Logout |
| GET /templates | required | any | List templates |
| POST /templates | required | super | Create template |
| PUT /templates/:id | required | super | Update template |
| DELETE /templates/:id | required | super | Delete template |
| GET /entries | required | any | List entries (sub sees own only) |
| POST /entries | required | any | Submit entry |
| DELETE /entries/:id | required | super | Delete entry |
| GET /users | required | super | List users |
| PATCH /users/:id/role | required | super | Change user role |
| GET /settings | required | super | Get app settings |
| PUT /settings | required | super | Update settings |

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists lib packages as project references.

- **Always typecheck from the root** — run `pnpm run typecheck`
- **`emitDeclarationOnly`** — only `.d.ts` files are emitted during typecheck
- **Project references** — when package A imports B, A's tsconfig must reference B

## Root Scripts

- `pnpm run build` — runs typecheck first, then recursively builds all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server with Replit Auth (OIDC), session management via PostgreSQL, and role-based access control.

- Entry: `src/index.ts`
- App setup: `src/app.ts` — CORS with credentials, cookieParser, authMiddleware, routes at `/api`
- Auth lib: `src/lib/auth.ts` — OIDC config, session CRUD
- Auth middleware: `src/middlewares/authMiddleware.ts` — loads user from session
- Routes: templates, entries, users, settings, auth, health

### `artifacts/rate-flow` (`@workspace/rate-flow`)

React + Vite frontend with role-based UI. Uses `@workspace/replit-auth-web` for auth.

- Login page shown when unauthenticated
- Super users: Dashboard, Templates, Entries (all), Users, Settings
- Sub users: Dashboard, Entries (own only)
- CSV/Excel download on Entries page

### `lib/db` (`@workspace/db`)

Database layer. Schema:
- `sessions` — session storage for Replit Auth
- `users` — user profiles with `role` column (`super` | `sub`, default `sub`)
- `templates` — rate entry templates with JSON fields definition
- `entries` — submitted data entries with JSON data

Run migrations: `pnpm --filter @workspace/db run push`

### `lib/api-spec` (`@workspace/api-spec`)

OpenAPI 3.1 spec + Orval codegen config.

Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `lib/api-zod` (`@workspace/api-zod`)

Generated Zod schemas + manually defined auth types (`AuthUser`, `ExchangeMobileAuthorizationCodeBody`, etc.)

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks from OpenAPI spec.

### `lib/replit-auth-web` (`@workspace/replit-auth-web`)

Browser auth package. Exports `useAuth()` hook with `user`, `isLoading`, `isAuthenticated`, `login()`, `logout()`.

### `scripts` (`@workspace/scripts`)

Utility scripts.
