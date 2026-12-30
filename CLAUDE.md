@AGENTS.md

# Backstage

Spending tracker for a school district fine arts department (South High and Johnson Junior High). Next.js 16 App Router, Prisma 7 on Neon Postgres, Auth.js v5 (credentials), Tailwind v4. Netlify site `backstage-budget` (https://backstage-budget.netlify.app) deploys every push to `main`.

**This repo is public.** Never commit secrets, `.env`, database exports, receipt images, or any names or other details about students or staff.

## Working rules

- Show the changes and ask before committing or pushing. A push is a production deploy.
- The local `.env` this app was built with points at the **production** database. Unless you have confirmed `DATABASE_URL` is a separate Neon branch, treat every write, migration and seed as production. Don't test delete or other destructive flows on real records (a real school was deleted this way once). For testing, create a throwaway account and data, then remove them.
- Ask before changing a real account's password or access.

## Commands

```bash
npm ci                      # postinstall runs prisma generate
npm run dev                 # port 3000
npm run lint
npm run build               # run before tsc on a fresh clone: it generates route types
npx tsc --noEmit
```

There are no automated tests. Verify with lint, tsc, build and a browser check.

## Environment variables

See `.env.example`: `DATABASE_URL` (pooled, app runtime), `DIRECT_URL` (non-pooled, Prisma CLI only), `AUTH_SECRET`, `AUTH_TRUST_HOST`.

## Database and deploy gotchas

- Schema change: `npx prisma migrate dev --name <name>`, then restart the dev server, which otherwise keeps the old Prisma client.
- A column rename shows up as drop + add. Hand-write the SQL, apply it with `prisma db execute --file`, then `prisma migrate resolve --applied <name>`.
- Migrations need `DIRECT_URL`; the pooled connection can't hold Prisma's advisory lock.
- Interactive `$transaction(async (tx) => …)` has timed out against Neon. Use the array form or sequential writes.
- `src/proxy.ts` must import only `auth.config.ts`. Pulling in `auth.ts` (bcrypt, pg) broke production.
- Netlify env vars must not be marked secret, or they don't reach the function runtime.
- Don't add `@netlify/plugin-nextjs` to `package.json` or `netlify.toml`.

## Permissions model

- `isAdmin` is global, not per school. Admins manage teachers, schools, budget categories, starting balances and year close-out.
- Any member of a school can log, edit and delete its purchases.
- Every admin server action calls `assertAdmin`. Pages use `getDisplayAdmin`, which also honors "view as teacher". That toggle only hides UI.
- Don't delete anything that would lose spending history (teacher, school or category with expenses).
- Closed school years are read-only. Categories copy forward with the same allocations.

## Behavior to keep

- A year with categories uses the sum of allocations as its starting balance (`effectiveStartingBalance`).
- Purchase dates are calendar dates: stored at UTC midnight and formatted in UTC. Timestamps such as last sign-in display in `America/Denver`.
- Idle sign-out is 1 hour with a 60-second warning (`src/lib/sessionConfig.ts`).
- Printing forces light mode.

## UI conventions

- `red-800` is the only accent color, apart from category and status colors.
- Dark mode uses `neutral-*`, never `slate-*` (the user dislikes the blue tint). Light mode uses `slate-*`.
- Actions are bordered buttons, not text links.
- No native `confirm()`. Use the inline two-step confirm.
- Check mobile layouts as well as desktop.
