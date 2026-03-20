# Weekly Commit Module

A full-stack Next.js application for weekly work planning and reconciliation. Teams create weekly commit plans linked to organizational objectives (Rally Cries, Defining Objectives, Outcomes), track work using chess categories (strategic, operational, development) and effort sizing, then reconcile planned vs actual results with automatic carry-forward of incomplete items.

## Prerequisites

- **Node.js** >= 18
- **npm** >= 9
- **Docker** & **Docker Compose** (for PostgreSQL)
- **PostgreSQL 17** (provided via Docker, or install locally)

## Environment Variables

Create a `.env.local` file in the project root with the following variables:

| Variable | Description | Example |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://weekly_commit:weekly_commit_local@localhost:5434/weekly_commit_dev` |
| `NEXTAUTH_SECRET` | Secret key for NextAuth.js JWT signing. Use a strong random string in production. | `dev-secret-change-in-production` |
| `NEXTAUTH_URL` | Base URL of the application (used by NextAuth for callbacks) | `http://localhost:3000` |

## Setup Instructions

### 1. Install dependencies

```bash
npm install
```

### 2. Start PostgreSQL

```bash
docker-compose up -d
```

This starts PostgreSQL 17 on port **5434** with database `weekly_commit_dev`, user `weekly_commit`, password `weekly_commit_local`.

### 3. Create `.env.local`

```bash
cat > .env.local << 'EOF'
DATABASE_URL=postgresql://weekly_commit:weekly_commit_local@localhost:5434/weekly_commit_dev
NEXTAUTH_SECRET=dev-secret-change-in-production
NEXTAUTH_URL=http://localhost:3000
EOF
```

### 4. Run database migrations

```bash
npm run db:migrate
```

### 5. Seed the database (optional)

```bash
npm run db:seed
```

This creates test users, RCDO hierarchy, and sample weekly plans.

## How to Run

```bash
npm run dev
```

The app starts at [http://localhost:3000](http://localhost:3000).

Other commands:

```bash
npm run build    # Production build
npm start        # Start production server
npm run lint     # Run ESLint
```

## How to Run Tests

```bash
npm test              # Run all tests once
npm run test:watch    # Run tests in watch mode
```

Tests use Vitest with jsdom environment and React Testing Library. There are 22 test files covering server actions, components, schema validation, and utilities.

## API / Route Documentation

### Authentication

| Method | Path | Auth | Description |
|---|---|---|---|
| GET/POST | `/api/auth/[...nextauth]` | Public | NextAuth.js route handler (credentials provider, JWT sessions) |

### Pages

| Path | Auth | Description |
|---|---|---|
| `/` | Yes | Redirects to `/commits` |
| `/login` | No | Login form |
| `/register` | No | Registration form |
| `/commits` | Yes | Weekly commits management (create, edit, delete, reorder) |
| `/plan` | Yes | Plan overview grouped by chess category |
| `/reconciliation` | Yes | Reconcile commits (done/partial/not_done, carry-forward) |
| `/history` | Yes | View historical weekly plans |
| `/manager` | Yes (manager) | Team dashboard with aggregated metrics |
| `/manager/team/[userId]` | Yes (manager) | Individual team member detail view |

### Server Actions

**Auth** (`src/actions/auth.ts`):
- `register(prevState, formData)` — Create a new user account

**Weekly Plans** (`src/actions/weekly-plans.ts`):
- `getOrCreateWeeklyPlan(weekStartDate)` — Get or create a draft plan for a given week
- `lockWeeklyPlan(planId)` — Lock a plan (all commits must have RCDO links)
- `startReconciliation(planId)` — Transition plan to reconciliation phase
- `finalizeReconciliation(planId)` — Complete reconciliation with auto carry-forward
- `getUserWeeklyPlans(userId?)` — List plans (managers can view direct reports)

**Weekly Commits** (`src/actions/weekly-commits.ts`):
- `createCommit(data)` — Add a commit to a draft plan
- `updateCommit(commitId, data)` — Update commit details (draft only)
- `deleteCommit(commitId)` — Remove a commit (draft only)
- `reorderCommits(planId, commitIds)` — Reorder commits by priority
- `reconcileCommit(commitId, data)` — Set reconciliation status and carry-forward flag

**RCDO** (`src/actions/rcdo.ts`):
- `getRcdoHierarchy()` — Get full Rally Cries → Defining Objectives → Outcomes tree
- `searchRcdo(query)` — Search the RCDO hierarchy

**Manager** (`src/actions/manager.ts`):
- `getTeamDashboard(weekStartDate)` — Aggregated team stats for a week
- `getTeamMemberDetail(userId)` — Team member detail with history

## Architecture Overview

```
┌─────────────────────────────────────────────────┐
│                   Next.js App                    │
│                                                  │
│  ┌──────────┐  ┌───────────┐  ┌──────────────┐  │
│  │  Pages   │  │  Server   │  │  NextAuth    │  │
│  │ (React)  │──│  Actions  │  │ (JWT Auth)   │  │
│  └──────────┘  └─────┬─────┘  └──────────────┘  │
│                      │                           │
│               ┌──────┴──────┐                    │
│               │  Drizzle    │                    │
│               │    ORM      │                    │
│               └──────┬──────┘                    │
└──────────────────────┼───────────────────────────┘
                       │
                ┌──────┴──────┐
                │ PostgreSQL  │
                │   (Docker)  │
                └─────────────┘
```

- **Frontend**: Next.js App Router with React 19, TailwindCSS 4, and Motion for animations
- **Auth**: NextAuth.js v5 with credentials provider and JWT session strategy
- **Backend**: Next.js Server Actions for all data mutations (no REST API layer)
- **ORM**: Drizzle ORM with typed schema and migrations
- **Database**: PostgreSQL 17 running in Docker

### Data Model

Users belong to a manager hierarchy. Each user creates weekly plans containing commits. Commits link to the RCDO hierarchy (Rally Cries → Defining Objectives → Outcomes). Plans follow a lifecycle: **draft → locked → reconciling → reconciled**, with carry-forward creating commits in the next week's plan.
