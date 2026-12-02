# AGENTS.md

Guide for anyone (human or AI agent) working in this repo.

EcoSort AI is a waste-classification web app (Lingkungan & Keberlanjutan) for IT Competition 2026 (Web Development). Next.js 16 monolith on Vercel with Supabase (Postgres) and an AI router (Gemini model chain -> rule-based fallback).

## 1. Read the docs first

All product/technical docs live in `docs/`. Read in this order:

1. `docs/00 Handover.md`: current status, decisions, open risks, next steps. **Always read this first.**
2. `docs/13 Implementation Plan.md`: implementation plan (tasks, constraints, interfaces, tests).
3. The spec docs the task points to (PRD, architecture, AI design, DB, API, UI-UX, timeline, deliverables, risks, references, code structure).

`docs/` is the source of truth. To change a doc, update it and note in handover.

## 2. Team ownership

| Workstream | Owner |
|---|---|
| W1 Frontend & UX | Rafli |
| W2 Backend, AI & Deploy | Habibi (integrator, reviews & merges) |
| W3 Data, Content & Docs | Radit |

## 3. Language rules

- **English** for engineering: identifiers, file/folder names, API routes, DB tables/columns, JSON keys, zod fields, env vars, comments, tests, commits, PRs.
- **Indonesian** only for user-facing: UI copy, labels, user error messages, AI prompts/output, page routes judges see, docs.

## 4. Commit messages: Conventional Commits

Format: `<type>(<scope>): <imperative summary in English, lowercase, no period>`
Types: feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert.
AI-assisted commits end with trailer, e.g. `Co-Authored-By: Claude <noreply@anthropic.com>`.

## 5. Branching, PRs, and approval (IMPORTANT)

Branches:
```
main  ← production (Vercel). Only receives PRs from dev.
dev   ← integration. Only receives PRs from feature/fix branches.
feature/<feature-name>, fix/<bug-name>  ← always branched from dev (kebab-case, English)
```

Rules:
1. Start a feature from latest `dev`.
2. Before every work session and before opening PR, pull latest `dev` into the branch (`git pull origin dev`, merge, resolve conflicts, run checks).
3. Push branch, open PR to `dev` (`gh pr create --base dev`).
4. PR needs: green CI (lint, typecheck, test) + review/try by one other member.
5. Release: Habibi opens PR `dev → main` after integration checks pass on Vercel preview.

Hard rules (AI agents MUST follow):
- **Never commit directly to `main` or `dev`.**
- **Never `git push --force` and never rebase or rewrite pushed history.** Sync with merge, not rebase.
- **Never merge a PR (to dev or main) without explicit approval from Habibi.** AI may prepare PRs but must wait for human approval before merging.
- **Standing approval (2 Dec 2026):** Habibi delegates merging of PRs that pass `lint`, `typecheck`, `test`, `build`, have base `dev`, and need no revisions. Merge those directly (dev, then fast-forward main) and report the commit.
- **Never delete a branch (local or remote) without explicit confirmation from Habibi or the PR author.** This includes `gh pr merge --delete-branch`, `git push --delete`, `git branch -D`.
- Before changing code, AI agents check the current branch matches the work. If a new branch seems needed, **ask Habibi to confirm the branch name and base before creating it.**
- AI agents must not push, merge, or deploy without explicit user approval. Ask first.

## 6. Engineering constraints

- Next.js 16 App Router, TypeScript `strict: true`, Node ≥ 20.
- Supabase accessed **server-side only** (service role, `import 'server-only'`). RLS on every table.
- AI model ids **always from env**. Provider order: gemini-3.5-flash-lite -> gemini-3.5-flash -> rule-based. Groq is optional for text only. Switch on 429/5xx/timeout/invalid output; never on safety block. Every AI feature has a non-AI fallback.
- No login. No name/address/phone fields in forms (anonymous auth only).
- API error format: `{ "error": { "code": "...", "message": "..." } }` with code `INVALID_INPUT|UNAUTHORIZED|NOT_FOUND|RATE_LIMITED|UPSTREAM_FAILED|INTERNAL`.
- Never commit secrets. Only `.env.example` tracked.
- Every new library/asset/AI assistant gets an entry in `CREDITS.md` in the same PR.
- Write tests first for logic (Vitest, in `tests/`, mirroring `src/`).

## 7. Commands

```bash
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
npm run format
```

Run lint, typecheck, test before pushing.

## 8. Architecture: feature-based

```
src/
├── app/          # routes only: thin pages and route handlers
├── components/   # shared UI (ui/ = shadcn, layout/, map/, result-card)
├── lib/          # shared core: env, db, ai router, geo, rate-limit, zod
└── features/     # one module per feature: scan, history, map, leaderboard, admin
    └── <feature>/
        ├── components/
        ├── server/       # server-only (first line: import 'server-only';)
        ├── schemas.ts
        ├── types.ts
        └── *.ts
```

Rules:
1. Dependencies flow one way: `app → features → components/lib`. A feature never imports another feature. `lib/` and `components/` never import `features/`.
2. `app/` stays thin. Route handlers validate input (zod), apply rate limit, call service, return Response.
3. Components never touch DB or AI directly.
4. No barrel `index.ts`. Import file paths directly.
5. Files kebab-case; components PascalCase. Tests mirror `src/`.

## 9. Definition of done
- Green CI (lint, typecheck, test, build).
- Manual try by one other member.
- Handover/plan updated if project state changed.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
