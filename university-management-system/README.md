# Aurora University Management System

A premium, glassmorphic University Management System frontend built with React 19, Material UI, Framer Motion, and Axios — wired against an ASP.NET Core Web API with JWT authentication.

## What's built so far

This first iteration delivers the full **design system and architecture**, plus three fully-built flagship experiences:

- **Landing page** — animated hero with floating glass cards, live stat counters, feature grid, about section, footer
- **Login page** — glass card, show/hide password, validation, loading spinner, success animation, auto-redirect to dashboard
- **Dashboard** — animated collapsible sidebar, topbar with global search/dark-mode/notifications/profile, live stat cards pulled from your API, enrollment trend area chart, status pie chart, recent students/courses, quick actions

The remaining five pages (Students, Teachers, Departments, Courses, Enrollments) and Reports currently render as styled placeholder shells using the same design system — structurally wired into routing and the sidebar, ready for the full CRUD table/modal/validation build-out next.

## Stack

- React 19 + Vite
- React Router DOM 7
- Material UI v6 (themed with custom design tokens)
- Framer Motion (page transitions, hover states, count-up stats)
- Axios (with JWT interceptor + global error handling)
- SweetAlert2 (delete confirmations, logout confirmation)
- React Toastify (success/error toasts)
- Recharts (dashboard charts)

## Design system

All colors, gradients, glass effects, shadows, and radii are defined as CSS variables in `src/styles/tokens.css`, and consumed by both raw CSS (`global.css`) and the MUI theme (`src/styles/theme.js`). This means every future page automatically inherits the same look — no need to redefine glass/gradient styles per page.

- **Palette**: deep navy/void base with indigo → violet gradient accents and a cyan highlight for data states
- **Type**: Space Grotesk (display), Inter (body), JetBrains Mono (all IDs, codes, and stat numbers — the system's signature touch)
- **Signature element**: the "aurora mesh" — a slow-drifting radial gradient layer behind every glass panel

## Project structure

```
src/
  components/
    common/      -> AuroraBackground, GlassCard, StatCard, PageHeader, LoadingSkeleton, GlobalSearch
    layout/      -> LandingNavbar, HeroSection, StatsSection, FeaturesSection, AboutFooter, Sidebar, Topbar
  pages/         -> LandingPage, LoginPage, DashboardHome, StudentsPage, TeachersPage, ...
  layouts/       -> DashboardLayout
  context/       -> AuthContext (JWT session), ThemeModeContext (dark/light)
  services/      -> api.js (axios + interceptors), createCrudService.js (factory), 5 entity services
  hooks/         -> useCrud.js (shared list/search/CRUD state for entity pages)
  routes/        -> ProtectedRoute
  styles/        -> tokens.css, global.css, theme.js
```

## Connecting to your API

The API base URL is set in `src/services/api.js`:

```js
export const API_BASE_URL = 'https://localhost:7000/api';
```

Update this if your API runs elsewhere. The axios instance automatically attaches the JWT bearer token from `localStorage` to every request, and redirects to `/login` on a 401.

**Expected auth response shape** from `POST /auth/login`:
```json
{ "token": "...", "user": { "username": "...", "email": "..." } }
```
If your API returns a different shape (e.g. `accessToken` instead of `token`), adjust `AuthContext.jsx`'s `login` function accordingly.

**Expected CRUD routes** (per entity, e.g. `students`):
```
GET    /api/students
GET    /api/students/{id}
POST   /api/students
PUT    /api/students/{id}
DELETE /api/students/{id}
```

## Running locally

```bash
npm install
npm run dev
```

## Next steps

1. Confirm your actual API response field names (e.g. does Students return `StudentID` or `studentId`?) so the table columns and forms map exactly
2. Build out full CRUD tables + modal forms + validation for Students, Teachers, Departments, Courses, Enrollments
3. Build the Reports page with department/date filters and export
4. Add pagination and sorting to data tables
