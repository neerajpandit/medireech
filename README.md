# MediReech frontend

Pharmacy and super admin dashboards for MediReech, a healthcare pharmacy inventory and medicine availability platform. This package is the React application. The API lives in the sibling `backend/` folder and is not part of this app.

This phase is the frontend foundation: shared layout, design tokens, route protection, and the two overview pages. Other screens are placeholders. Business workflows and real authentication are not included.

## Technology stack

- React 19 and Vite 8
- JavaScript (no TypeScript)
- Tailwind CSS 4
- React Router 7
- Redux Toolkit and React Redux
- Axios
- Lucide React
- React Hook Form, Zod, and `@hookform/resolvers`
- Recharts
- Sonner
- ESLint 9

ESLint 9 is used because the current React ESLint plugin does not support ESLint 10 yet.

## Installation

From this folder:

```bash
npm install
npm run dev
```

From the repository root, the same commands install and start this app:

```bash
npm install
npm run dev
```

The dev server runs at `http://localhost:5173`.

Copy `.env.example` if you need to override the defaults. Development already loads `.env.development`.

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | API origin and `/api/v1` prefix. Defaults to `http://localhost:5000/api/v1`. |
| `VITE_USE_MOCK_AUTH` | Development-only mock sign-in. `true` in development, `false` in production builds. |

Mock sign-in does not check a password and does not authorize API requests. Route guards are a user-interface boundary. The API must enforce access when authentication is connected.

## Scripts

```bash
npm run dev       # Vite development server
npm run build     # production build
npm run preview   # serve the production build
npm run lint      # ESLint
```

Production builds set `VITE_USE_MOCK_AUTH=false`, so the built app does not offer the development sign-in form.

## Folder structure

```text
src/
  app/                  App shell, Redux store, providers
  assets/               images and icons
  components/
    ui/                 shared controls, table, dialogs, chart
    layout/             one dashboard shell for both areas
    feedback/           errors and toasts
  modules/
    pharmacy/           pharmacy routes, navigation, overview
    admin/              super admin routes, navigation, overview
  features/
    auth/               development session
    notifications/      navbar notification menu
    profile/            account menu and sign-out
  routes/               router, protected routes, role guard
  services/             Axios client, interceptors, endpoint paths
  hooks/
  utils/
  constants/
  config/
  styles/               Tailwind entry and design tokens
```

Pharmacy and admin screens share the layout and UI components. Mock data stays in each module’s `data/` folder.

## Routes

Public:

- `/login` — development account picker when mock auth is enabled

Pharmacy (`PHARMACY_OWNER`, `PHARMACY_STAFF`):

- `/pharmacy/dashboard` — overview
- `/pharmacy/reservations`
- `/pharmacy/inventory`
- `/pharmacy/inventory/batches`
- `/pharmacy/catalogue`
- `/pharmacy/profile`
- `/pharmacy/staff` — owner only
- `/pharmacy/reports`
- `/pharmacy/notifications`
- `/pharmacy/settings` — owner only

Super admin (`SUPER_ADMIN`, `OPERATIONS_ADMIN`):

- `/admin/dashboard` — overview
- `/admin/pharmacies/applications`
- `/admin/pharmacies/approved`
- `/admin/pharmacies/suspended`
- `/admin/customers`
- `/admin/medicines`
- `/admin/reservations`
- `/admin/complaints`
- `/admin/notifications`
- `/admin/admin-users` — super admin only
- `/admin/audit-logs` — super admin only
- `/admin/reports`
- `/admin/settings`

Only the two dashboard overview pages are implemented. Every other route renders a placeholder inside the same dashboard layout.

Development accounts on the sign-in screen:

- Ananya Shah — pharmacy owner
- Rahul Mehta — pharmacy staff
- Meera Iyer — super admin
- Dev Patel — operations admin

The choice is stored in `sessionStorage` under `medireech.dev.mockSession` and is marked as a mock. It is not an access token.

## Design system

Tokens live in `src/styles/theme.css` and are exposed as Tailwind utilities. Components use those utilities instead of repeating hex values.

| Token | Value | Utility examples |
| --- | --- | --- |
| Primary | `#15803D` | `bg-primary`, `text-primary` |
| Secondary | `#22C55E` | `bg-secondary` |
| Light green | `#F0FDF4` | `bg-mint` |
| Background | `#F8FAFC` | `bg-canvas` |
| Surface | `#FFFFFF` | `bg-surface` |
| Text | `#1F2937` | `text-ink` |
| Border | `#E5E7EB` | `border-line` |

Status colours are success (green), pending (amber), error (red), information (blue), and neutral (grey). Small status text uses a darker shade of the same hue so it stays readable on white.

Spacing uses the Tailwind scale. Cards share `rounded-card`, `border-line`, `bg-surface`, and `shadow-card`.

The desktop sidebar collapses. On smaller screens the same navigation list opens in a drawer. Dashboard content uses a single column on narrow screens and a responsive grid from the `sm` breakpoint upward.
