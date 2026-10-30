# Technical Review and Architecture Document: pluma

## 1. Executive Summary

Pluma is a TypeScript-based multi-site CMS and content management application built as a React + Vite single-page application, with Supabase/PostgreSQL serving as the backend and persistence layer. The repository is primarily TypeScript (86%), with PL/pgSQL schema work covering the data model and security layer (11.4%), which aligns with a frontend + database architecture.

The project appears to be designed for managing multiple branded sites from one admin experience, each with its own content types, media library, menu, plugins, team membership, and public-facing site theme. It uses Supabase auth and row-level security (RLS) extensively, which indicates a strong emphasis on tenant isolation and secure access control.

## 2. Stack and Technology Composition

From the repository configuration and code:

- Frontend:
  - React 18
  - TypeScript
  - Vite
  - React Router
  - Tailwind CSS
  - Lucide React icons

- Backend and data:
  - Supabase JavaScript client
  - PostgreSQL via Supabase migrations
  - Row-level security policies and SQL functions

- Supporting tooling:
  - ESLint
  - TypeScript compiler
  - Vite build pipeline
  - Tailwind/PostCSS

Evidence:
- `package.json` defines the app as a Vite React TypeScript starter.
- `src/lib/supabase.ts` initializes a Supabase client using environment variables.
- `supabase/migrations/20261027152231_001_cms_core_schema.sql` defines the database schema and security rules.

## 3. Repository Structure and High-Level Organization

Top-level repository layout:
- `src/` — application source
- `supabase/` — database schema and migrations
- `docs/` — user guidance and operational docs
- `index.html` and Vite config — app bootstrap and build setup
- `package.json` — scripts and dependency manifest

Core source areas:
- `src/App.tsx` — application router and protected route composition
- `src/context/AuthContext.tsx` — authentication + active site selection + team/site membership management
- `src/pages/` — route-level screens such as dashboard, media, settings, plugins, onboarding, content editor, menu, team
- `src/components/` — layout, public site rendering, UI primitives, and routing guards
- `src/lib/` — API wrappers and reusable logic (`api.ts`, `public-api.ts`, `templates.ts`, `supabase.ts`, `team.ts`)
- `src/types/` — data/domain types

## 4. Architectural Overview

The application follows a classic SPA architecture:

- BrowserRouter is used in `src/App.tsx`
- Protected admin routes are wrapped by `RequireAuth`
- `AuthProvider` manages:
  - session state
  - site membership discovery
  - active tenant/site selection
  - sign-out flow
- The app chooses between onboarding and main dashboard based on whether the user has any site memberships

Routing model:
- Public routes: `/s/:siteId`, `/s/:siteId/:typeSlug`, `/s/:siteId/:typeSlug/:slug`
- Auth routes: `/login`
- Admin routes: dashboard, content, content types, media, menu, team, settings, plugins, onboarding

This indicates a dual-mode application:
- admin CMS interface
- public rendering interface for each site

## 5. Data Model and CMS Design

The database schema in `supabase/migrations/20261027152231_001_cms_core_schema.sql` is one of the strongest indicators of project intent. It models a multi-tenant CMS with a clear domain-driven structure.

Main tables:
- `sites`
- `site_members`
- `content_types`
- `content_items`
- `content_revisions`
- `media_files`
- `media_folders`
- `menu_items`
- `plugin_definitions`
- `plugins`
- `site_settings`
- `plugin_automation_logs`
- `public_api_keys`

Important design characteristics:
- Every record is scoped by `site_id`
- Multi-site memberships are stored in `site_members`
- Role model is `admin | editor | author`
- RLS is enabled on every major table
- `create_site_with_admin` and `seed_default_content_types` functions automate common admin setup
- Public-facing data is exposed via views such as `public_content`, `public_sites`, and `public_menu_items`

This is a strong signal that the product is designed as a SaaS-style CMS platform rather than a simple website template.

## 6. Security Model

Security is a major architectural component. The schema explicitly includes:

- Row-level security policies on all core tables
- role-based access through `site_members`
- restricted column-level grants
- SECURITY DEFINER functions for privileged operations
- public read views for site content

Evidence from the schema:
- `site_members` is treated as the access gateway
- `set_member_role` validates admin role before role changes
- `create_site_with_admin` auto-creates the first site and adds the creator as admin
- `public_content` and `public_sites` are exposed as public read-only views

This is a thoughtful design that reduces exposure of internal tables while enabling public site rendering.

## 7. Public Site and Rendering Architecture

The project includes a public site route as well as API accessors for public data:

- `src/components/public/PublicSiteRoute.tsx` handles public viewing
- `src/lib/public-api.ts` contains queries to:
  - `public_sites`
  - `public_menu_items`
  - `public_content`
  - content by slug
  - recent content

The public model includes:
- site metadata
- navigation
- homepage sections
- content items
- theme configuration

This suggests the app supports dynamic site rendering with content and theme data retrieved from the database rather than static files.

## 8. Template and Theme System

The repository includes a strong template feature described in `docs/template-creation-guide.md` and implemented in `src/lib/templates.ts`.

Theme system:
- templates are defined as objects with `id`, `name`, `description`, and `theme`
- theme fields include:
  - `primaryColor`
  - `secondaryColor`
  - `accentColor`
  - `backgroundColor`
  - `textColor`
  - `headingFont`
  - `bodyFont`
  - `headerStyle`
  - `footerText`
  - `rounded`
  - `spacing`
  - `customCss`

This indicates a premium CMS/editor style system, where each site can adopt a reusable theme and later customize it. The docs also show live preview and custom styling workflows, which make the product feel closer to a modern website builder than a traditional CMS.

## 9. Functional Scope

From the pages and database schema, Pluma appears to support:

- multi-site onboarding
- content types with custom field definitions
- content creation and editing
- rich-text/article content and SEO fields
- media library and folder organization
- menu setup and navigation management
- team roles and permissions
- settings and site customization
- plugin infrastructure for site automation
- public site theme and navigation rendering

This is a broad feature set and is consistent with a CMS/SaaS platform.

## 10. Runtime and Setup Requirements

The app is a Vite front-end and requires Supabase configuration:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

From `src/lib/supabase.ts`:
- the client is initialized using env vars
- auth persistence and refresh are enabled

Recommended local run flow:
- install dependencies
- configure Supabase environment variables
- start the Vite app
- ensure database migrations are applied

Likely commands:
- `npm install`
- `npm run dev`
- `npm run build`
- `npm run typecheck`

## 11. Observations and Review Findings

### Strengths
- Clear multi-tenant database design
- Strong RLS and security posture
- Modular front-end route and page structure
- Good separation between admin and public site rendering
- Thoughtful theming/template system
- Use of Supabase makes iteration faster and reduces backend implementation overhead

### Issues / risks
- No README was found in the repo root, which makes onboarding less discoverable
- The docs exist, but the project would benefit from a top-level product overview and operational quick start
- No obvious automated test suite was found in the root listing or package scripts
- There is a strong dependency on database migrations and correct Supabase configuration; this is a deployment risk if environment parity is not maintained
- The repo appears to represent a substantial product surface, so long-term maintainability will depend on consistent module boundaries and documentation discipline

## 12. Conclusion

Pluma is a multi-site content management platform implemented as a React + TypeScript frontend on top of a Supabase-backed PostgreSQL data model. The architecture is intentionally structured around tenant isolation, site membership, content modeling, and public site delivery. The repository is not just a single app—it is a CMS platform with admin tooling, public site render routes, theme/template management, and data-level security enforcement.

The architecture is coherent and production-oriented, with strong evidence of mature engineering decisions, especially in the database layer. The main thing missing is a concise repository-level README and test coverage to make it easier to operate and scale.

## 13. Recommended Follow-up Questions

1. How are public sites deployed or hosted outside the admin app?
2. What is the planned plugin framework lifecycle for `plugin_definitions` and `plugins`?
3. Which data model changes are expected as the CMS grows beyond the current content-type approach?
4. Are there existing tests for security, publishing, or content-type validation?
5. What is the intended long-term auth and team governance model for multi-site admin users?

This document was prepared from direct repository evidence and configuration inspection of the project.
