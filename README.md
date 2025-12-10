# GiaoAnAI Fullstack App

This directory contains the complete React + Express implementation of the GiaoAnAI platform that powers the screenshots you shared. The structure maps 1:1 with the original Replit project so you can rebuild the landing page, multi-step STEAM lesson plan generator, Google Drive–style program manager, and the admin suite from source.

## Project layout

- `client/src/` – React 18 + TypeScript front end built with Vite, Tailwind CSS, and shadcn/ui. Pages such as `landing.tsx`, `lesson-plan-form.tsx`, and `admin.tsx` reproduce every screen shown in the mockups. Components underneath `components/forms`, `components/results`, and `components/layout` encapsulate the multi-step workflow, result previews, and global navigation.
- `server/` – Express 4 + TypeScript backend that exposes `/api/*` and `/api/odoo/*` endpoints. `routes.ts` holds all REST routes, `auth.ts` wires Passport + JWT/SSO, and `services/` integrates OpenAI, Google Drive, and PDF generation.
- `shared/schema.ts` – Central Drizzle ORM + Zod schema (users, lesson plans, programs, folders, documents, API keys, website configs, reference materials).
- `tailwind.config.ts`, `vite.config.ts`, `drizzle.config.ts`, `tsconfig.json`, `package.json` – Tooling configuration matching the live environment.

## Prerequisites

- Node.js ≥ 18 (needed to run `npm` / `tsx` / `vite` commands)
- PostgreSQL database (e.g. Neon). Update `DATABASE_URL` in `.env`.
- OpenAI API key for AI generation.
- Google OAuth credentials if you plan to sync with Drive.
- Matching `SSO_SECRET_KEY` between this app and the Odoo module (`custom-addons/lesson_plan_gen`).

## Setup

```bash
cd LessonAI_backend
cp .env.example .env   # create the env file if you have one
# set DATABASE_URL, OPENAI_API_KEY, SESSION_SECRET, SSO_SECRET_KEY, GOOGLE_CLIENT_ID/SECRET, ODOO_APP_URL, etc.

# install dependencies (requires Node.js/NPM on PATH)
npm install

# push the schema to PostgreSQL
npm run db:push

# start the fullstack dev server (Express + Vite on http://localhost:5000)
npm run dev
```

In production run `npm run build` and `npm start`. Vite outputs to `dist/public` and Express serves both the API and static bundle.

## Odoo bridge

The existing `custom-addons/lesson_plan_gen` module embeds this React app via iframe and performs SSO:

1. Set identical `SSO_SECRET_KEY` in both environments.
2. Point Odoo system parameters `giaoai.app_url` and `giaoai.api_url` to the domain where this app runs (e.g. `https://your-domain.app` and `https://your-domain.app/api/odoo`).
3. Generate API keys through `/admin/api-keys` (or `POST /api/admin/api-keys`) and store them in `giaoai.api_key`.
4. Use the `/api/odoo/*` endpoints in `server/routes.ts` to sync lesson plans, statuses, and generated content with Odoo.

## Feature checklist

- ✅ Marketing landing + hero CTA (`client/src/pages/landing.tsx`)
- ✅ Auth flow (local login + Odoo SSO) (`server/auth.ts`, `client/src/hooks/use-auth.tsx`)
- ✅ Multi-step STEAM planner with 10+ form sections and progress tracker (`client/src/pages/lesson-plan-form.tsx`)
- ✅ AI generation pipeline hitting OpenAI & persisting JSONB results (`server/services/openai.ts`, `server/routes.ts`)
- ✅ Result previews: lesson plan, slides, worksheets, avatar script (`client/src/components/results/*`)
- ✅ Programs/folders/documents explorer (`client/src/pages/programs.tsx`, `program-detail.tsx`)
- ✅ Admin area for prompts, API keys, reference materials, website content (`client/src/pages/admin*.tsx`)
- ✅ REST/SSO bridge for the Odoo module (`server/routes.ts` under `/api/odoo`)

Use this README together with `CURSOR_INSTRUCTIONS.md` and `FILES_FOR_CURSOR.md` to keep the implementation in sync when you iterate inside Cursor.





