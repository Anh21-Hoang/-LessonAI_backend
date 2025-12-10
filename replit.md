# Overview

GiaoAnAI is an AI-powered STEAM (Science, Technology, Engineering, Arts, Mathematics) lesson plan generation platform. It enables teachers to create comprehensive lesson plans, worksheets, presentation slides, and 3D avatar scripts tailored to Vietnamese educational contexts. The platform features a multi-step form for inputting educational parameters and includes a robust document management system for organizing STEAM programs (STEAMER, STEAM AI, STEAM ROBOTICS, COMPUTATIONAL THINKING & CODING) with a Google Drive-like interface. Key capabilities include AI-driven content generation, document organization, and a system for managing AI prompts and data sources.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client is a React and TypeScript application using Wouter for routing, React Hook Form with Zod for form management, and shadcn/ui with Tailwind CSS for UI components. It supports both Vietnamese and English languages.

## Backend Architecture
The server is built with Express.js and TypeScript, following a RESTful API design. It includes middleware for logging, JSON parsing, and error handling. Vite serves the built frontend in production.

## Data Storage Solutions
A hybrid storage approach is used, with Drizzle ORM configured for PostgreSQL via Neon Database (serverless). A memory-based storage (MemStorage) is available for development/testing. The schema includes tables for users, lesson plans, and generated content, leveraging JSONB for complex data structures.

## Authentication and Authorization
The system uses a session-based approach with `connect-pg-simple` for PostgreSQL session storage. Role-based authorization is implemented using an `isAdmin` field in the user schema, and all critical operations include ownership and permission checks.

## External Service Integrations
The platform integrates with OpenAI's API for AI-powered content generation. It also uses `jsPDF` for client-side PDF generation. The architecture supports various content types including lesson plans, worksheets, slides, and 3D avatar scripts.

## Content Generation Pipeline
An asynchronous content generation workflow is implemented, allowing real-time status tracking via query intervals. Generated content is stored as structured JSON.

## Internationalization Support
A custom i18n implementation supports Vietnamese and English languages, including educational terminology and UI elements.

## AI Prompts Management System
Administrators can customize AI-generated content through a dedicated interface (`/admin/prompts`). System prompts are stored in the database (`websiteConfigs` table) and support template variables. Three main prompt types are configurable: chat assistant, lesson plan generation, and worksheet generation.

## Document Management System
This system provides a hierarchical structure for organizing STEAM resources, comprising Programs, Folders (with unlimited nesting via `parentFolderId`), and Documents. Entities track ownership and support various document types (lesson_plan, slide, worksheet, ta, other) and workflow states (draft, in_review, approved). The UI offers a two-column interface for navigation and listing. Deletion of folders cascades to subfolders and documents within a single transaction.

## Multi-Source AI Data System
Users can configure AI data sources for lesson plan generation, selecting from expert-provided materials, AI's built-in knowledge, and user-uploaded reference materials. Reference materials undergo an admin approval workflow (pending, approved, rejected). Lesson plans can store data source preferences (e.g., `useExpertData`, `useAIKnowledge`, `selectedMaterialIds`). The OpenAI service constructs context for generation based on these selections.

## Odoo 18 Community Integration
The platform provides comprehensive REST API endpoints for integration with Odoo 18 Community Edition using an API-based approach. GiaoAnAI remains on Replit providing REST APIs (`/api/odoo/*`), while a custom Odoo module (`giaoai_odoo`) acts as an interface layer for enterprise resource planning integration.

### API Key Authentication
- Secure token-based authentication using Bearer tokens
- API keys are hashed using SHA-256 and stored in the `apiKeys` database table
- Each API key has configurable permissions (read, write, admin), expiration dates, and metadata
- Authentication middleware validates API keys on every request to Odoo endpoints
- Keys can be created, listed, and revoked via admin endpoints (`/api/admin/api-keys`)

#### Admin UI for API Key Management (`/admin/api-keys`)
A dedicated admin interface provides comprehensive API key management:
- **Create API Keys**: Generate new keys with custom names, permissions (read/write/admin), and expiration dates
- **View Keys**: Display all active and inactive keys with usage tracking (last used, creation date)
- **Copy Keys**: One-time display of full API key with clipboard copy functionality
- **Revoke Keys**: Disable keys that are no longer needed or compromised
- **Error Handling**: Graceful error states with retry functionality for network issues
- **Type Safety**: Uses shared TypeScript types from `@shared/schema` for consistency
- **Security**: API keys are only shown once upon creation; subsequent views display only the prefix

### REST API Endpoints
- **Authentication**: `POST /api/odoo/auth/verify` - Validates API keys and returns permissions
- **Health Check**: `GET /api/odoo/health` - Service availability monitoring
- **Lesson Plans**: 
  - `POST /api/odoo/lesson-plans` - Create new lesson plans from Odoo
  - `GET /api/odoo/lesson-plans` - List all lesson plans with optional filters
  - `GET /api/odoo/lesson-plans/:id` - Retrieve specific lesson plan details
  - `PUT /api/odoo/lesson-plans/:id/status` - Update lesson plan status
- **Generated Content**: `GET /api/odoo/lesson-plans/:id/content` - Retrieve AI-generated content, worksheets, and slides

### Odoo Module Architecture
The `giaoai_odoo` custom module located in `odoo-module/giaoai_odoo/` provides:
- Python models (`models/lesson_plan.py`) for seamless integration with Odoo's ORM
- XML views (`views/lesson_plan_views.xml`) for form, tree, and search interfaces
- Security rules (`security/ir.model.access.csv`) for access control
- Menu configurations for navigation within Odoo
- Automated AI content generation with real-time status tracking
- PDF export functionality for lesson plans

### Integration Flow
1. System parameters in Odoo store the GiaoAnAI API URL and API key
2. Odoo users create lesson plan records through the standard Odoo interface
3. Upon clicking "Generate with AI", the module sends a POST request to GiaoAnAI's REST API
4. GiaoAnAI processes the request asynchronously and returns a lesson plan ID
5. Users can refresh status to check generation progress (draft → generating → completed)
6. Generated content (lesson plans, worksheets, slides) is synced back to Odoo
7. Users can download comprehensive PDF reports of lesson plans

### Documentation
- **Quick Start Guide**: `QUICK_START_ODOO.md` - Simple 10-minute guide for creating API keys and connecting Odoo (Vietnamese, with screenshots)
- **API Reference**: `ODOO_INTEGRATION.md` - Complete API documentation with authentication examples, endpoint specifications, and request/response schemas
- **Installation Guide**: `INSTALLATION_GUIDE.md` - Step-by-step instructions for deploying both GiaoAnAI on Replit and the Odoo module on localhost or production servers

# External Dependencies

- **OpenAI API**: For AI-powered content generation.
- **Google Drive API**: For cloud file storage, sharing, and automatic document creation.
- **Neon Database**: Serverless PostgreSQL database hosting.
- **Drizzle ORM**: Database query builder and migration management.
- **React Query (@tanstack/react-query)**: Server state management and caching.
- **shadcn/ui with Radix UI**: UI component library.
- **Tailwind CSS**: Utility-first CSS framework.
- **jsPDF**: Client-side PDF generation.
- **React Hook Form**: Form validation and state management.
- **Zod**: Runtime type validation and schema definition.
- **Wouter**: Lightweight routing library for React.
- **Vite**: Build tool and development server.