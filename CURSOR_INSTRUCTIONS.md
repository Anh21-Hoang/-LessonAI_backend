# GiaoAnAI - Cursor Development Instructions

## Project Overview
GiaoAnAI là nền tảng tạo giáo án STEAM tự động bằng AI. Hệ thống hỗ trợ tạo giáo án chi tiết, bài tập thực hành, slide thuyết trình, kịch bản 3D avatar, quản lý tài liệu, và tích hợp với Odoo ERP.

**Stack**: React + TypeScript + Express + PostgreSQL (Drizzle ORM) + Tailwind CSS + shadcn/ui

---

## 📁 Project Structure

```
lesson-plan-gen/
├── client/src/
│   ├── App.tsx                          # Main React app
│   ├── pages/
│   │   ├── home.tsx                     # Landing/home page
│   │   ├── landing.tsx                  # Marketing page
│   │   ├── lesson-plan-form.tsx         # Multi-step form
│   │   ├── lesson-plan-result.tsx       # Display AI-generated content
│   │   ├── lesson-plans.tsx             # User's lesson plans list
│   │   ├── programs.tsx                 # STEAM program management (Google Drive-like UI)
│   │   ├── program-detail.tsx           # Program/folder navigation
│   │   ├── auth-page.tsx                # Login/register page
│   │   ├── admin.tsx                    # Admin dashboard
│   │   ├── admin-prompts.tsx            # AI prompt customization
│   │   ├── admin-api-keys.tsx           # Odoo API key management
│   │   ├── admin-reference-materials.tsx # Reference material approval
│   │   ├── admin-website.tsx            # Website content management
│   │   └── not-found.tsx                # 404 page
│   ├── components/
│   │   ├── forms/                       # Form components (10+ form types)
│   │   │   ├── duration-form.tsx
│   │   │   ├── student-info-form.tsx
│   │   │   ├── teacher-experience-form.tsx
│   │   │   ├── steam-topic-form.tsx
│   │   │   ├── learning-space-form.tsx
│   │   │   ├── teaching-method-form.tsx
│   │   │   ├── learning-activities-form.tsx
│   │   │   ├── assessment-form.tsx
│   │   │   ├── robotics-equipment-form.tsx
│   │   │   ├── data-source-form.tsx
│   │   │   ├── step-progress.tsx
│   │   │   └── ... (other forms)
│   │   ├── results/                     # Result display components
│   │   │   ├── lesson-plan-preview.tsx
│   │   │   ├── slide-preview.tsx
│   │   │   ├── avatar-preview.tsx
│   │   │   ├── edit-week-dialog.tsx
│   │   │   └── ...
│   │   ├── layout/
│   │   │   ├── header.tsx               # Navigation header
│   │   │   ├── sidebar.tsx              # Navigation sidebar
│   │   │   ├── ai-assistant.tsx         # Chat-based AI assistant
│   │   │   └── ...
│   │   ├── share/
│   │   │   └── share-dialog.tsx         # Document sharing UI
│   │   └── ui/                          # shadcn/ui components (pre-built)
│   ├── hooks/
│   │   ├── use-auth.tsx                 # Authentication context
│   │   ├── use-lesson-plan.ts           # Lesson plan state management
│   │   └── ...
│   ├── lib/
│   │   ├── queryClient.ts               # TanStack Query setup + API request helper
│   │   ├── i18n.ts                      # Vietnamese/English translation
│   │   ├── utils.ts                     # Utility functions
│   │   └── authUtils.ts
│   ├── index.css                        # Global styles + CSS variables
│   └── main.tsx                         # React entry point
│
├── server/
│   ├── index.ts                         # Express app setup
│   ├── auth.ts                          # Authentication (Passport.js + JWT)
│   ├── routes.ts                        # All API endpoints
│   ├── storage.ts                       # Database/memory storage layer
│   ├── db.ts                            # PostgreSQL connection (Drizzle)
│   ├── vite.ts                          # Vite middleware
│   ├── replitAuth.ts                    # Replit OAuth integration
│   └── services/
│       ├── openai.ts                    # OpenAI API integration
│       ├── googleDrive.ts               # Google Drive API integration
│       ├── pdfGenerator.ts              # PDF export service
│       └── ...
│
├── shared/
│   └── schema.ts                        # Zod + Drizzle schema (shared types)
│
├── odoo-module/
│   └── giaoai_odoo/                     # Odoo custom module
│       ├── controllers/main.py          # SSO controller
│       ├── models/lesson_plan.py
│       ├── views/lesson_plan_views.xml
│       ├── security/ir.model.access.csv
│       └── __manifest__.py
│
├── vite.config.ts                       # Vite build config (React + Express)
├── tailwind.config.ts                   # Tailwind CSS config
├── drizzle.config.ts                    # Drizzle ORM config
├── tsconfig.json
├── package.json
└── replit.md                            # Project documentation
```

---

## 🗄️ Database Schema (PostgreSQL)

```typescript
// Users table
users {
  id: UUID (PK)
  username: string (unique)
  email: string (unique)
  password: string (hashed)
  firstName: string
  lastName: string
  profileImageUrl: URL
  isAdmin: boolean
  odooId: integer (FK to Odoo, unique, nullable)
  createdAt: timestamp
  updatedAt: timestamp
}

// Lesson Plans table
lessonPlans {
  id: UUID (PK)
  userId: UUID (FK → users.id)
  folderId: UUID (FK → folders.id, nullable)
  title: string
  subject: string
  ageGroup: string
  
  // Form data
  duration: JSONB
  studentInfo: JSONB
  teacherExperience: string
  steamTopic: string
  learningSpace: JSONB
  teachingMethod: string
  learningActivities: JSONB
  assessmentActivities: JSONB
  roboticsInfo: JSONB
  equipmentDetails: JSONB
  weeklyPlan: JSONB
  materialsList: JSONB
  
  // Generated content
  generatedContent: JSONB
  worksheets: JSONB
  slides: JSONB
  speakerNotes: JSONB
  avatarScript: text
  
  dataSourceConfig: JSONB
  status: string (draft|generating|completed|error)
  createdAt: timestamp
  updatedAt: timestamp
}

// Programs table (for STEAM program organization)
programs {
  id: UUID (PK)
  ownerId: UUID (FK → users.id)
  name: string
  description: text
  category: string (STEAMER|STEAM_AI|STEAM_ROBOTICS|etc)
  createdAt: timestamp
  updatedAt: timestamp
}

// Folders table (hierarchical folder structure)
folders {
  id: UUID (PK)
  programId: UUID (FK → programs.id)
  parentFolderId: UUID (FK → folders.id, nullable) // For nesting
  name: string
  createdAt: timestamp
  updatedAt: timestamp
}

// Documents table
documents {
  id: UUID (PK)
  folderId: UUID (FK → folders.id)
  name: string
  type: string (lesson_plan|slide|worksheet|ta|other)
  status: string (draft|in_review|approved)
  createdAt: timestamp
  updatedAt: timestamp
}

// Website Configuration
websiteConfig {
  id: UUID (PK)
  configKey: string (unique)
  configValue: JSONB
  configType: string (text|json|boolean)
  description: text
  updatedAt: timestamp
}

// Reference Materials (for AI data sources)
referenceMaterials {
  id: UUID (PK)
  ownerId: UUID (FK → users.id)
  title: string
  content: text
  status: string (pending|approved|rejected)
  createdAt: timestamp
}

// API Keys (for Odoo integration)
apiKeys {
  id: UUID (PK)
  keyHash: string (SHA-256, unique)
  name: string
  permissions: JSONB [read, write, admin]
  expiresAt: timestamp
  lastUsedAt: timestamp
  createdAt: timestamp
}
```

---

## 🔌 Key API Endpoints

### Authentication
```
POST /api/register - Register new user
POST /api/login - Login (session-based or JWT)
POST /api/logout - Logout
GET /api/user - Get current user info
```

### Lesson Plans (Main Feature)
```
POST /api/lesson-plans - Create lesson plan
GET /api/lesson-plans - Get all user's lesson plans
GET /api/lesson-plans/:id - Get specific lesson plan
PATCH /api/lesson-plans/:id - Update lesson plan
DELETE /api/lesson-plans/:id - Delete lesson plan
POST /api/lesson-plans/:id/generate - Generate content via AI
GET /api/lesson-plans/:id/status - Check generation status
```

### Programs & Documents (Google Drive-like)
```
POST /api/programs - Create program
GET /api/programs - List all programs
POST /api/folders - Create folder
GET /api/folders/:programId - Get folders by program
POST /api/documents - Create document
GET /api/documents/:folderId - Get documents in folder
DELETE /api/folders/:id - Delete folder (cascading)
```

### Admin Features
```
GET /api/admin/prompts - Get AI prompts
PATCH /api/admin/prompts/:key - Update prompt
POST /api/admin/api-keys - Create API key
GET /api/admin/api-keys - List all API keys
DELETE /api/admin/api-keys/:id - Revoke API key
GET /api/admin/reference-materials - List materials
PATCH /api/admin/reference-materials/:id/approve - Approve material
```

### Odoo Integration
```
POST /api/sso/login - SSO authentication from Odoo
GET /sso-redirect - SSO redirect handler
POST /api/odoo/lesson-plans - Create lesson plan from Odoo
GET /api/odoo/lesson-plans/:id - Get lesson plan details
PUT /api/odoo/lesson-plans/:id/status - Update status
GET /api/odoo/lesson-plans/:id/content - Get generated content
```

---

## 🎨 UI/Component Architecture

### Key Components to Rebuild
1. **Multi-Step Form** (`lesson-plan-form.tsx`)
   - 10+ form steps with validation
   - Progress indicator
   - Data persistence between steps
   
2. **Result Display** (`lesson-plan-result.tsx`)
   - Lesson plan preview with 5E methodology
   - Editable weekly breakdown
   - Slide preview + speaker notes
   - Avatar script preview
   
3. **Program Manager** (`programs.tsx`)
   - Google Drive-like UI
   - Hierarchical folder navigation
   - Document management
   - Drag-and-drop support (optional)
   
4. **Admin Dashboard** (`admin.tsx`)
   - API key management
   - AI prompt customization
   - Reference material approval
   - Website content editing
   
5. **Header & Navigation**
   - Language switcher (Vietnamese/English)
   - User profile dropdown
   - Admin menu
   - Theme toggle (light/dark mode)

### Design System
- **UI Library**: shadcn/ui (Radix UI based)
- **Icons**: lucide-react + react-icons/si
- **Styling**: Tailwind CSS + custom CSS variables
- **Theme Colors**: HSL format in index.css
- **Responsive**: Mobile-first approach

---

## 🔐 Authentication Flow

### Direct Login (Session-based)
1. User enters username/password
2. Backend validates via Passport.js
3. Session created in PostgreSQL
4. User redirected to dashboard

### Odoo SSO (JWT-based for iFrame)
1. Odoo generates JWT token with user info
2. Redirects to `/sso-redirect?token=...`
3. Frontend decodes token + stores in localStorage
4. All API requests include `Authorization: Bearer <token>`
5. Backend validates JWT in `isAuthenticated` middleware

---

## 🚀 Setup & Development

### 1. Environment Variables
```env
# Database
DATABASE_URL=postgresql://...

# OpenAI
OPENAI_API_KEY=sk-...

# Google Drive
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...

# SSO/JWT
SSO_SECRET_KEY=... (64-char hex string)
SESSION_SECRET=...

# Odoo
ODOO_APP_URL=http://localhost:8069
```

### 2. Installation
```bash
npm install
npm run db:push  # Setup PostgreSQL schema
npm run dev      # Start dev server (Vite + Express)
```

### 3. Development Server
- Frontend: http://localhost:5000 (Vite dev server)
- Backend API: http://localhost:5000/api/* (Express)
- Can run direct or via Odoo iFrame

---

## 📝 Development Guidelines

### Code Conventions
- **Language**: TypeScript (strict mode)
- **React Patterns**: Functional components + hooks
- **State Management**: React Query (TanStack Query)
- **Form Handling**: React Hook Form + Zod validation
- **Routing**: Wouter (lightweight client router)
- **Data Validation**: Zod schemas (shared between frontend/backend)

### File Organization
1. **Pages** (`client/src/pages/`) - Full page components
2. **Forms** (`client/src/components/forms/`) - Form components
3. **Layouts** (`client/src/components/layout/`) - Navigation, headers, sidebars
4. **Results** (`client/src/components/results/`) - Display generated content
5. **UI** (`client/src/components/ui/`) - Reusable UI components (shadcn)

### Key Patterns
- **Schema First**: Define types in `shared/schema.ts` first
- **API Requests**: Use `apiRequest()` helper with proper error handling
- **Data Queries**: Use `useQuery()` for GET requests
- **Mutations**: Use `useMutation()` with `apiRequest()`
- **Cache Invalidation**: Invalidate after mutations with proper queryKey

### Styling
- Use Tailwind CSS utility classes
- Define colors in `index.css` as CSS variables (HSL format)
- All interactive elements should have `data-testid` attributes
- Support dark mode with explicit light/dark variants

---

## 🎯 Main Features to Implement

### ✅ Done
- User authentication (login/register)
- Multi-step lesson plan form
- AI content generation (OpenAI integration)
- PDF export
- Admin dashboard
- Odoo SSO integration (partially)

### 🔄 In Progress
- Odoo iFrame 401 error fix
- Data isolation between SSO users

### 📋 Todo
- Chat-based AI editing for lesson plans
- Single-lesson detailed plan generation (90 minutes)
- Real-time collaboration
- Advanced analytics

---

## 🔧 Build & Deploy

### Build for Production
```bash
npm run build  # Bundles frontend + backend
```

### Deploy to Replit
- Auto-deployed via Replit workflow
- Production URL: https://lesson-plan-gen-tuananh1212258.replit.app

### Deploy Odoo Module
- Copy `odoo-module/giaoai_odoo/` to Odoo's addons directory
- Install module in Odoo
- Configure system parameters (API URL, secret key)

---

## 📚 Additional Resources

- **DB Schema**: See `shared/schema.ts`
- **i18n**: Vietnamese/English in `client/src/lib/i18n.ts`
- **Full docs**: `ODOO_INTEGRATION.md`, `QUICK_START_ODOO.md`

---

## ⚠️ Important Notes

1. **Database Migrations**: Use `npm run db:push` (never manual SQL)
2. **Session Storage**: PostgreSQL required (not in-memory for production)
3. **Secret Keys**: SSO_SECRET_KEY must be 64-char hex, same in Odoo & Replit
4. **API Rate Limits**: OpenAI has usage limits (handle gracefully)
5. **CORS**: Frontend can make requests to backend (same origin)

---

## 🐛 Current Issues & Fixes

### Issue: Odoo iFrame returns 401 errors
**Cause**: JWT token not being stored in localStorage or secret key mismatch
**Workaround**: 
- Verify `SSO_SECRET_KEY` matches in Odoo (`giaoai.sso_secret_key`)
- Check browser DevTools → Application → LocalStorage for `auth_token`
- Visit `/debug-auth` to check authentication status

### Issue: Data not visible across platforms
**Cause**: Different user contexts or database isolation
**Solution**: Ensure SSO users are properly linked via `odooId`

---

## 📞 Support

For questions about specific features, check the relevant file:
- Forms: `client/src/components/forms/`
- Results: `client/src/components/results/`
- API: `server/routes.ts`
- Schema: `shared/schema.ts`
