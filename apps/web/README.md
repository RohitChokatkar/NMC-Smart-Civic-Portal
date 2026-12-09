# NMC Civic Portal — Web Frontend

React web portal for the NMC Smart Civic Complaint & Resolution Portal.

## Status

**Phase 0 complete** — scaffold, design tokens, and styleguide.

## Tech Stack

- **Vite** + **React** (JavaScript / JSX)
- **Tailwind CSS v4** via `@tailwindcss/vite`
- **React Router** v7 for routing
- **TanStack React Query** for server-state management
- **Axios** for API requests
- **React Hook Form** + **Zod** for form validation
- **Leaflet** + **React Leaflet** for maps (OpenStreetMap)
- **Inter** font via `@fontsource/inter`
- **Material Symbols Outlined** icons via Google Fonts

## Getting Started

```bash
cd apps/web
cp .env.example .env
npm install --legacy-peer-deps
npm run dev
```

The dev server starts at [http://localhost:5173](http://localhost:5173).

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000/api/v1` |

## Project Structure

```
src/
  api/           Axios client and endpoint functions
  config/        Site configuration and feature flags
  context/       React contexts (Auth)
  components/    Reusable UI components
  pages/         Page components (screens)
  lib/           Utility functions (status, format, geo)
  index.css      Tailwind v4 @theme tokens + base styles
```

## Design Tokens

All tokens are ported from the Stitch design export
(`docs/design/stitch_minimalist_civic_portal/`) into `src/index.css`
using Tailwind v4's `@theme` directive. View them at `/styleguide`.

## Phases

See `docs/FRONTEND_IMPLEMENTATION_PLAN.md` for the full build plan.
