# QA Manual Testing Checklist

## Prerequisites

- Database is running (`docker-compose up -d`)
- Migrations applied (`npm run db:migrate`)
- Database seeded (`npm run db:seed`)
- App running (`npm run dev`)

## Test Accounts (from seed data)

All accounts use password: `password123`

| Email | Role | Notes |
|---|---|---|
| `jordan@example.com` | Manager | Has 4 direct reports |
| `alex@example.com` | Member | Reports to Jordan |
| `sarah@example.com` | Member | Reports to Jordan |
| `mike@example.com` | Member | Reports to Jordan |
| `lisa@example.com` | Member | Reports to Jordan |

---

## Manual Test Scenarios

### 1. Registration

1. Navigate to `/register`
2. Fill in name, email, and password (min 8 characters)
3. Submit the form
4. **Expected**: Redirected to `/login` with success indication
5. Log in with the new credentials
6. **Expected**: Redirected to `/commits` dashboard

### 2. Login / Logout

1. Navigate to `/login`
2. Enter `alex@example.com` / `password123`
3. **Expected**: Redirected to `/commits`
4. Click logout in sidebar
5. **Expected**: Redirected to `/login`
6. Try accessing `/commits` without logging in
7. **Expected**: Redirected to `/login`

### 3. Weekly Commits (Draft Plan)

1. Log in as `alex@example.com`
2. Navigate to `/commits`
3. **Expected**: See current week's draft plan with pre-seeded commits
4. Click "Add Commit" and fill in title, description, chess category, effort size
5. Use RCDO selector to link to an outcome
6. Submit
7. **Expected**: New commit appears in the list
8. Edit an existing commit — change title and effort size
9. **Expected**: Changes saved
10. Delete a commit
11. **Expected**: Commit removed from list
12. Drag/reorder commits
13. **Expected**: Priority order updated

### 4. RCDO Selector

1. While adding/editing a commit, open the RCDO selector
2. **Expected**: See Rally Cries → Defining Objectives → Outcomes hierarchy
3. Search for "SSO"
4. **Expected**: "Launch SSO by Q2" outcome appears in results
5. Select an outcome
6. **Expected**: Outcome linked to the commit with full path displayed

### 5. Plan Overview

1. Navigate to `/plan`
2. **Expected**: See commits grouped by chess category (Strategic, Operational, Development)
3. Verify commit details (title, RCDO link, effort size) are displayed correctly

### 6. Lock Plan

1. Ensure all commits have RCDO links
2. Lock the plan from the commits page
3. **Expected**: Plan status changes to "locked", commits become read-only
4. Try adding/editing/deleting commits
5. **Expected**: Modifications are blocked

### 7. Reconciliation

1. Start reconciliation on a locked plan
2. Navigate to `/reconciliation`
3. **Expected**: See all commits with reconciliation controls
4. Mark first commit as "Done"
5. Mark second commit as "Partial" with notes
6. Mark third commit as "Not Done" and check "Carry Forward"
7. **Expected**: Progress bar updates as commits are reconciled
8. Finalize reconciliation
9. **Expected**: Plan status becomes "reconciled"

### 8. Carry Forward

1. After finalizing reconciliation with carry-forward items
2. Navigate to `/commits` for the next week
3. **Expected**: Carried-forward commits appear in the new week's draft plan
4. Verify they reference the original commit

### 9. History

1. Navigate to `/history`
2. **Expected**: See cards for historical weeks (seeded data includes 3 past weeks)
3. Click on a historical week
4. **Expected**: See reconciled commits with their statuses (done/partial/not_done)

### 10. Manager Dashboard

1. Log in as `jordan@example.com` (manager)
2. Navigate to `/manager`
3. **Expected**: See team dashboard with aggregated metrics for current week
4. Verify stats: total commitments, RCDO alignment %, completion %
5. See list of team members with individual stats
6. Click on a team member
7. **Expected**: Navigate to `/manager/team/[userId]` with detailed view and history

### 11. Authorization

1. Log in as `alex@example.com` (member)
2. Navigate to `/manager`
3. **Expected**: Access denied or no data shown (members cannot view manager dashboard)
4. Try accessing another user's plans via direct URL manipulation
5. **Expected**: Access denied

---

## Known Limitations

- **Admin role**: Defined in schema but no admin-specific UI or functionality implemented
- **Password reset**: No forgot-password or email verification flow
- **Real-time updates**: No WebSocket/SSE — users must refresh to see changes from others
- **Week navigation**: Plans are tied to Monday–Friday work weeks; no weekend support
- **Mobile responsiveness**: Primary design targets desktop; mobile layout may need polish
- **Bulk operations**: No bulk reconciliation or bulk commit creation
- **Notifications**: No email or in-app notifications for plan deadlines or manager reviews
- **Data export**: No CSV/PDF export of plans or reports

## What Was Auto-Generated vs Needs Human Attention

### Auto-Generated
- All source code (components, server actions, schema, migrations, seed data)
- Database schema and migration files
- Test suite (22 test files)
- Docker Compose configuration
- TypeScript and build configuration

### Needs Human Attention
- **Security review**: Auth configuration, session management, and CSRF protection should be audited
- **Production environment variables**: Generate strong `NEXTAUTH_SECRET`, configure production `DATABASE_URL`
- **Database backups**: Set up backup strategy for PostgreSQL
- **Error monitoring**: Add error tracking service (e.g., Sentry)
- **Performance testing**: Load test with realistic data volumes
- **Accessibility audit**: Verify WCAG compliance across all pages
- **Browser testing**: Test in Chrome, Firefox, Safari, Edge
- **UI/UX review**: Visual design polish and usability testing with real users
- **CI/CD pipeline**: Set up automated testing and deployment
