# Files to Export for Cursor Development

## Quick Summary
Below are ALL files needed for Cursor to rebuild the entire GiaoAnAI project. These files contain the complete codebase structure, schema, and logic.

---

## 📋 Core Files to Download

### Frontend Pages (11 files)
```
client/src/pages/
├── home.tsx                          # Landing page
├── landing.tsx                       # Marketing landing
├── lesson-plan-form.tsx              # Multi-step form (MAIN FEATURE)
├── lesson-plan-result.tsx            # Display AI-generated results
├── lesson-plans.tsx                  # User's lesson plans list
├── programs.tsx                      # STEAM program management
├── program-detail.tsx                # Folder/document navigation
├── auth-page.tsx                     # Login/register
├── admin.tsx                         # Admin dashboard
├── admin-prompts.tsx                 # AI prompt management
├── admin-api-keys.tsx                # Odoo API key management
├── admin-reference-materials.tsx     # Material approval
├── admin-website.tsx                 # Website content
└── not-found.tsx                     # 404 page
```

### Frontend Form Components (10 files)
```
client/src/components/forms/
├── duration-form.tsx
├── student-info-form.tsx
├── teacher-experience-form.tsx
├── steam-topic-form.tsx
├── learning-space-form.tsx
├── teaching-method-form.tsx
├── learning-activities-form.tsx
├── assessment-form.tsx
├── robotics-equipment-form.tsx
├── data-source-form.tsx
└── step-progress.tsx
```

### Frontend Result Components (4 files)
```
client/src/components/results/
├── lesson-plan-preview.tsx
├── slide-preview.tsx
├── avatar-preview.tsx
└── edit-week-dialog.tsx
```

### Frontend Layout Components (3 files)
```
client/src/components/layout/
├── header.tsx                        # Navigation header
├── sidebar.tsx                       # Navigation sidebar
└── ai-assistant.tsx                  # Chat assistant (optional)
```

### Frontend Hooks & Lib (5 files)
```
client/src/
├── hooks/use-auth.tsx                # Authentication context
├── hooks/use-lesson-plan.ts          # Lesson plan state
├── lib/queryClient.ts                # TanStack Query + API helper
├── lib/i18n.ts                       # Translation (Vietnamese/English)
├── lib/utils.ts                      # Utility functions
└── main.tsx                          # Entry point
```

### Frontend App & Styling (2 files)
```
client/src/
├── App.tsx                           # Main app component + routing
└── index.css                         # Global styles + CSS variables
```

### Backend Core (6 files)
```
server/
├── index.ts                          # Express app setup
├── auth.ts                           # Authentication (Passport + JWT)
├── routes.ts                         # All API endpoints
├── storage.ts                        # Storage interface + implementations
├── db.ts                             # PostgreSQL connection
└── vite.ts                           # Vite middleware
```

### Backend Services (3 files)
```
server/services/
├── openai.ts                         # OpenAI API integration
├── googleDrive.ts                    # Google Drive API
└── pdfGenerator.ts                   # PDF export service
```

### Shared Types & Schema (1 file)
```
shared/
└── schema.ts                         # Complete Zod + Drizzle schema (CRITICAL!)
```

### Config Files (4 files)
```
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.ts
└── drizzle.config.ts
```

### Documentation (1 file)
```
└── replit.md                         # Project architecture & overview
```

---

## 🗂️ Complete File List (Organized)

### All Source Files to Export (Total: ~95 files)

**Frontend Pages (14 files)**
- home.tsx
- landing.tsx
- lesson-plan-form.tsx
- lesson-plan-result.tsx
- lesson-plans.tsx
- programs.tsx
- program-detail.tsx
- auth-page.tsx
- admin.tsx
- admin-prompts.tsx
- admin-api-keys.tsx
- admin-reference-materials.tsx
- admin-website.tsx
- not-found.tsx

**Frontend Form Components (11 files)**
- duration-form.tsx
- student-info-form.tsx
- teacher-experience-form.tsx
- steam-topic-form.tsx
- learning-space-form.tsx
- teaching-method-form.tsx
- learning-activities-form.tsx
- assessment-form.tsx
- robotics-equipment-form.tsx
- data-source-form.tsx
- step-progress.tsx

**Frontend Result Components (4 files)**
- lesson-plan-preview.tsx
- slide-preview.tsx
- avatar-preview.tsx
- edit-week-dialog.tsx

**Frontend Layout (3 files)**
- header.tsx
- sidebar.tsx
- ai-assistant.tsx

**Frontend UI Components (~50 files from shadcn/ui)**
- All files in `client/src/components/ui/` (pre-built shadcn components)

**Frontend Hooks (4 files)**
- use-auth.tsx
- use-lesson-plan.ts
- use-mobile.tsx
- use-toast.ts

**Frontend Lib (4 files)**
- queryClient.ts
- i18n.ts
- utils.ts
- authUtils.ts

**Frontend Core (3 files)**
- App.tsx
- main.tsx
- index.css

**Backend (9 files)**
- server/index.ts
- server/auth.ts
- server/routes.ts
- server/storage.ts
- server/db.ts
- server/vite.ts
- server/replitAuth.ts
- server/services/openai.ts
- server/services/googleDrive.ts
- server/services/pdfGenerator.ts

**Shared (1 file)**
- shared/schema.ts (MOST IMPORTANT!)

**Config (5 files)**
- tsconfig.json
- vite.config.ts
- tailwind.config.ts
- drizzle.config.ts
- package.json (dependency list)

**Documentation (3 files)**
- replit.md
- CURSOR_INSTRUCTIONS.md
- FILES_FOR_CURSOR.md (this file)

---

## 🎯 Cursor Instructions

### Step 1: Setup Project
1. Create new project in Cursor
2. Copy all files listed above from this repo
3. Maintain exact folder structure: `client/src/`, `server/`, `shared/`, etc.

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Configure Environment
Create `.env.local` (Cursor will handle):
```env
DATABASE_URL=your_postgres_url
OPENAI_API_KEY=your_openai_key
SESSION_SECRET=your_secret
SSO_SECRET_KEY=your_64char_hex_secret
```

### Step 4: Start Development
```bash
npm run dev
```

---

## 📌 Most Critical Files (Read First)

1. **`shared/schema.ts`** - Complete data model
2. **`CURSOR_INSTRUCTIONS.md`** - This detailed guide
3. **`client/src/pages/lesson-plan-form.tsx`** - Main form logic
4. **`server/routes.ts`** - All API endpoints
5. **`server/storage.ts`** - Database operations

---

## ❌ Files NOT to Export

- `node_modules/` (install via npm)
- `.git/` (version control)
- `.vite/` (build artifacts)
- `.cache/` (cache files)
- `odoo-module/` (separate installation)
- Any build output files

---

## 💾 How to Download

### Option 1: GitHub (Recommended)
```bash
git clone <repo_url>
cd lesson-plan-gen
```

### Option 2: Manual Export
- Navigate to each folder above
- Download/copy all .ts/.tsx/.json files
- Maintain exact directory structure

### Option 3: Cursor Native
- If Cursor supports GitHub import, use that
- Otherwise, manually paste files

---

## ✅ Verification Checklist

After importing files, verify:
- [ ] All TypeScript files compile without errors
- [ ] `shared/schema.ts` has 500+ lines (complete schema)
- [ ] `server/routes.ts` has 2300+ lines (all endpoints)
- [ ] `client/src/` has `pages/`, `components/`, `hooks/`, `lib/` folders
- [ ] `package.json` lists 100+ dependencies
- [ ] `tailwind.config.ts` references shadcn setup
- [ ] `.env.local` has all required variables

---

## 🚀 Development Tips for Cursor

1. **Start with Schema** - All types from `shared/schema.ts`
2. **Build Forms Second** - Follow pattern in `lesson-plan-form.tsx`
3. **Implement API** - Reference `server/routes.ts` for endpoints
4. **UI Last** - Use shadcn/ui components from `components/ui/`
5. **Test SSO** - Use `/debug-auth` endpoint to verify JWT flow

---

## 📞 Questions for Cursor

If Cursor asks about:
- **Database**: Use PostgreSQL with Drizzle ORM (schema in `shared/schema.ts`)
- **Auth**: Passport.js + JWT, SSO from Odoo
- **Forms**: React Hook Form + Zod validation
- **Styling**: Tailwind CSS + shadcn/ui + CSS variables
- **AI**: OpenAI API for content generation
- **Routes**: Check `server/routes.ts` for all endpoints

---

## 📝 Notes

- All code follows fullstack JavaScript patterns
- Database uses Neon PostgreSQL (serverless)
- Frontend is React 18+ with TypeScript strict mode
- Backend is Express.js with TypeScript
- Deployment: Replit (automatic via workflow)
- i18n: Vietnamese + English support built-in

