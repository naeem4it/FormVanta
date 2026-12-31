# FormVanta

**FormVanta** is a full-featured, multi-tenant no-code form builder, data tables, and workflow automation platform built as a scalable monorepo with **two independent frontends**:

- **Client Frontend (`apps/web`)** — Deployed at your main domain (`https://formvanta.com`, local `http://localhost:3034`): Marketing site, Auth, My Forms Dashboard, Visual Form Builder, Conditional Logic, Tables, Inbox, Analytics, and Public Form Renderer (`/f/[slug]`).
- **Admin Frontend (`apps/admin`)** — Deployed at `/admin` (`https://formvanta.com/admin`, local `http://localhost:3035/admin`): Platform Super-Admin Portal for managing Users, Workspaces, Subscription Plans, System Templates, Themes, and Audit Logs.

## Monorepo Architecture

```text
FormVanta/
├── apps/
│   ├── web/          # Client Frontend + Core API (Next.js App Router, port 3034)
│   └── admin/        # Platform Admin Portal (Next.js App Router, basePath: /admin, port 3035)
├── packages/
│   ├── db/           # Shared PostgreSQL Prisma schema, migrations & seed
│   └── shared/       # Shared Zod schemas, Field Registry, Conditional Logic Engine, Auth utils
└── package.json      # npm workspaces root
```

## Quick Start (Local PostgreSQL)

1. **Configure Environment:**
   ```powershell
   Copy-Item .env.example .env
   # Update DATABASE_URL in .env with your local PostgreSQL credentials
   ```
2. **Create Database & Push Schema:**
   ```powershell
   npm.cmd install
   npm.cmd run db:generate
   npm.cmd run db:push
   npm.cmd run db:seed
   ```
3. **Run Both Frontends:**
   ```powershell
   # Terminal 1 — Client App (http://localhost:3034)
   npm.cmd run dev:web

   # Terminal 2 — Admin Portal (http://localhost:3035/admin)
   npm.cmd run dev:admin
   ```

### Default Seeded Accounts (Development)
- **Super Admin (for `/admin`):** `admin@formvanta.com` / `Admin@12345!`
- **Demo Creator (for Client App):** `demo@formvanta.com` / `Demo@12345!`
