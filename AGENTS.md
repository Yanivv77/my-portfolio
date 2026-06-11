# my-portfolio

Personal portfolio site. Next.js 16 (App Router), React 19, TypeScript strict, Tailwind v4, pnpm.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->

## Commands

- `pnpm dev` — dev server
- `pnpm build` — production build
- `pnpm lint` — ESLint
- `pnpm typecheck` — tsc --noEmit
- `pnpm format` / `pnpm format:check` — Prettier

No test runner is configured. Always use pnpm, never npm.

## Stack facts

- Turbopack is the default bundler — no flags, don't configure it.
- `error.tsx` receives `unstable_retry`, not `reset` (Next 16 rename).
- Tailwind v4: config lives in `globals.css` via `@theme` — there is no `tailwind.config`.
- pnpm 11: dependency build-script approvals live in `pnpm-workspace.yaml` (`allowBuilds`).

## Conventions

- Server Components by default. Justify any `'use client'`; push client boundaries down the tree (server page importing a small client component, not a client page).
- Fetch data directly in Server Components — no `useEffect` + fetch, no API-route round-trips to our own server.
- Mutations via Server Actions; validate input with Zod and check auth inside every action.
- Data access goes in a data-access layer (`src/lib`), marked with the `server-only` package — never inline DB/secret access in components.
- Colocate route-specific code in `_components/` / `_lib/` next to the route; global code in `src/components` / `src/lib`.
- Always `next/image` and `next/font` — no raw `<img>`, no font CDN links.
- New route segments get `loading.tsx` + `error.tsx` up front.
- Caching is explicit and opt-in (`use cache`); after mutations use `revalidateTag`/`revalidatePath`, not guessed TTLs.
- Never commit test files unless explicitly asked.

## Don't touch

- `pnpm-lock.yaml` — change only via pnpm commands.
- `.next/`, `next-env.d.ts`, `tsconfig.tsbuildinfo` — generated.
