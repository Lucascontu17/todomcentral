# TodoMovil · Central

Backoffice administrativo de la plataforma. Acceso restringido a rol `admin`.

## Stack
- React 19 · Vite 6 · TypeScript
- Tailwind CSS v4 · shadcn/ui
- Clerk (autenticación admin)
- Bun como package manager

## Requisitos
- Node ≥ 20.19 (o Bun)
- Variables de entorno (ver `.env.example`)

## Setup
```bash
bun install
cp .env.example .env   # completá las keys
bun run dev            # http://localhost:5173
```

## Variables de entorno (`.env`)
| Variable | Descripción |
|---|---|
| `VITE_CLERK_PUBLISHABLE_KEY` | Publishable key de Clerk (auth admin) |
| `VITE_API_URL` | URL base del backend `todomAPI` (default `http://localhost:3000`) |

> Las `VITE_*` se inyectan en **build-time**: definilas antes de compilar.

## Scripts
| Comando | Descripción |
|---|---|
| `bun run dev` | Dev server con HMR |
| `bun run typecheck` | `tsc --noEmit` |
| `bun run build` | Build de producción → `dist/` |
| `bun run preview` | Sirve el build localmente |

## Deploy (Hostinger)
1. Configurá las variables de entorno (arriba) en el panel de Hostinger.
2. Comando de build: `bun run build` (o `npm run build`).
3. Carpeta de publicación: `dist/`.

## Ramas
- `main` — producción (igual que `fix`)
- `fix` — desarrollo (producción: Clerk, sin mock)
- `demo` — solo datos mock (sin API ni keys)


