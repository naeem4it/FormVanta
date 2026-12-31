# FormVanta — Database & Dual-Frontend Architecture Guide

## 1. Dual-Frontend Deployment (`apps/web` + `apps/admin`)

FormVanta is structured as an npm workspaces monorepo with **two independent Next.js frontends** sharing `@formvanta/db` and `@formvanta/shared`:

| App | Local URL | Production URL | Purpose |
|---|---|---|---|
| `apps/web` | `http://localhost:3034` | `https://formvanta.com` | Public marketing site, Auth, My Forms Dashboard, Visual Form Builder, FormVanta Tables, Public Form Renderer (`/f/[slug]`) |
| `apps/admin` | `http://localhost:3035/admin` | `https://formvanta.com/admin` | Dedicated Platform Super-Admin Portal (`basePath: "/admin"`) for Users, Workspaces, Plans & Quotas, System Templates, and Audit Logs |

### Routing `/admin` in Production
- **Next.js Multi-Zones:** Set `ADMIN_ORIGIN=https://your-admin-deployment.example.com` in `apps/web` environment variables; `apps/web/next.config.ts` automatically proxies `/admin` and `/admin/:path*` to `apps/admin`.
- **Reverse Proxy (Nginx / Cloudflare / Caddy):** Route `/admin` and `/admin/*` directly to the `apps/admin` upstream (port `3035`) and `/` to `apps/web` (port `3034`).
- **Session Isolation:** Client users authenticate via the `fv_session` cookie (`path: /`); Platform Super-Admins authenticate via the separate `fv_admin_session` cookie (`path: /admin`) requiring `platformRole = 'SUPER_ADMIN'`.

---

## 2. Future-Proof PostgreSQL Schema (`packages/db/prisma/schema.prisma`)

The schema uses a **Hybrid Relational + JSONB** architecture across 7 cohesive modules so future phases (Conditional Logic UI, Payments, PDF Editor, E-Signatures, Approval Workflows) require **zero breaking migrations**:

1. **Identity, Multi-Tenancy & RBAC:** `users`, `accounts`, `sessions`, `workspaces`, `workspace_members`, `api_keys`
2. **Billing & Usage Metering:** `plans`, `subscriptions`, `usage_counters` (atomic monthly period counters)
3. **Form Authoring & Immutable Versioning:** `folders`, `form_themes`, `forms`, `form_fields`, `form_conditions`, `form_versions`, `form_templates`
4. **Submissions & Fast Tables Projection:** `submissions` (JSONB `answers` with GIN index), `submission_answers` (typed `value_text`, `value_number`, `value_boolean`, `value_date` projection for instant SQL sorting/filtering), `submission_files`, `submission_notes`
5. **Tables Views:** `table_views` (Grid, Calendar, Card, Report, Uploads)
6. **Notifications, Integrations & Async Jobs:** `email_templates`, `integrations`, `webhook_deliveries`, `background_jobs`
7. **Ecosystem Modules & Compliance:** `payment_transactions`, `workflows`, `workflow_runs`, `workflow_step_executions`, `pdf_templates`, `signature_requests`, `signature_audit_events`, `form_analytics_daily`, `audit_logs`
