-- Comprehensive seed data: 20-person org, 5 weeks, all features exercised
-- Run after Flyway migrations on a clean or existing database

-- ============================================================
-- CLEAN SLATE
-- ============================================================
TRUNCATE TABLE ai_insights_cache, plan_comments, weekly_commits, weekly_plans, outcomes, defining_objectives, rally_cries CASCADE;
UPDATE users SET manager_id = NULL;
DELETE FROM users;

-- ============================================================
-- USERS (20 people: 1 admin, 3 managers, 16 members)
-- ============================================================
-- Password for ALL users: password123
-- bcrypt hash: $2a$10$S53dhAzSSlk0hywUI0Kv/OecYt2ySAe6yH43GvHmJkFdfCYc0e5fS

-- Jordan Manager (primary demo user - everyone reports to Jordan)
INSERT INTO users (id, email, name, password_hash, role) VALUES
('97508647-3a23-4fbc-b19d-ff6996baa4ea', 'jordan@example.com', 'Jordan Manager', '$2a$10$S53dhAzSSlk0hywUI0Kv/OecYt2ySAe6yH43GvHmJkFdfCYc0e5fS', 'manager');

-- Admin / VP Engineering
INSERT INTO users (id, email, name, password_hash, role, manager_id) VALUES
('00000000-0000-0000-0000-000000000001', 'dana.kim@example.com', 'Dana Kim', '$2a$10$S53dhAzSSlk0hywUI0Kv/OecYt2ySAe6yH43GvHmJkFdfCYc0e5fS', 'admin', '97508647-3a23-4fbc-b19d-ff6996baa4ea');

-- Other managers (all report to Jordan for demo)
INSERT INTO users (id, email, name, password_hash, role, manager_id) VALUES
('00000000-0000-0000-0000-000000000010', 'priya.patel@example.com', 'Priya Patel', '$2a$10$S53dhAzSSlk0hywUI0Kv/OecYt2ySAe6yH43GvHmJkFdfCYc0e5fS', 'manager', '97508647-3a23-4fbc-b19d-ff6996baa4ea'),
('00000000-0000-0000-0000-000000000011', 'marcus.reed@example.com', 'Marcus Reed', '$2a$10$S53dhAzSSlk0hywUI0Kv/OecYt2ySAe6yH43GvHmJkFdfCYc0e5fS', 'manager', '97508647-3a23-4fbc-b19d-ff6996baa4ea');

-- All members report to Jordan for demo (19 direct reports total)
INSERT INTO users (id, email, name, password_hash, role, manager_id) VALUES
('7661cd28-27e7-4b23-ae4b-9734e61d37a5', 'alex@example.com', 'Alex Johnson', '$2a$10$S53dhAzSSlk0hywUI0Kv/OecYt2ySAe6yH43GvHmJkFdfCYc0e5fS', 'member', '97508647-3a23-4fbc-b19d-ff6996baa4ea'),
('9dfe8edb-dc30-4fef-bcf6-c7c06ff9e292', 'sarah@example.com', 'Sarah Miller', '$2a$10$S53dhAzSSlk0hywUI0Kv/OecYt2ySAe6yH43GvHmJkFdfCYc0e5fS', 'member', '97508647-3a23-4fbc-b19d-ff6996baa4ea'),
('15808d51-9fd2-4b74-accf-c1fb2a2134e5', 'mike@example.com', 'Mike Chen', '$2a$10$S53dhAzSSlk0hywUI0Kv/OecYt2ySAe6yH43GvHmJkFdfCYc0e5fS', 'member', '97508647-3a23-4fbc-b19d-ff6996baa4ea'),
('986199bd-cd52-4d85-92c9-6b6e1e2ec1f6', 'lisa@example.com', 'Lisa Park', '$2a$10$S53dhAzSSlk0hywUI0Kv/OecYt2ySAe6yH43GvHmJkFdfCYc0e5fS', 'member', '97508647-3a23-4fbc-b19d-ff6996baa4ea'),
('00000000-0000-0000-0000-000000000020', 'ryan.foster@example.com', 'Ryan Foster', '$2a$10$S53dhAzSSlk0hywUI0Kv/OecYt2ySAe6yH43GvHmJkFdfCYc0e5fS', 'member', '97508647-3a23-4fbc-b19d-ff6996baa4ea'),
('00000000-0000-0000-0000-000000000021', 'emma.zhang@example.com', 'Emma Zhang', '$2a$10$S53dhAzSSlk0hywUI0Kv/OecYt2ySAe6yH43GvHmJkFdfCYc0e5fS', 'member', '97508647-3a23-4fbc-b19d-ff6996baa4ea'),
('00000000-0000-0000-0000-000000000030', 'david.oconnor@example.com', 'David O''Connor', '$2a$10$S53dhAzSSlk0hywUI0Kv/OecYt2ySAe6yH43GvHmJkFdfCYc0e5fS', 'member', '97508647-3a23-4fbc-b19d-ff6996baa4ea'),
('00000000-0000-0000-0000-000000000031', 'nina.torres@example.com', 'Nina Torres', '$2a$10$S53dhAzSSlk0hywUI0Kv/OecYt2ySAe6yH43GvHmJkFdfCYc0e5fS', 'member', '97508647-3a23-4fbc-b19d-ff6996baa4ea'),
('00000000-0000-0000-0000-000000000032', 'sam.wong@example.com', 'Sam Wong', '$2a$10$S53dhAzSSlk0hywUI0Kv/OecYt2ySAe6yH43GvHmJkFdfCYc0e5fS', 'member', '97508647-3a23-4fbc-b19d-ff6996baa4ea'),
('00000000-0000-0000-0000-000000000033', 'olivia.green@example.com', 'Olivia Green', '$2a$10$S53dhAzSSlk0hywUI0Kv/OecYt2ySAe6yH43GvHmJkFdfCYc0e5fS', 'member', '97508647-3a23-4fbc-b19d-ff6996baa4ea'),
('00000000-0000-0000-0000-000000000034', 'jake.brooks@example.com', 'Jake Brooks', '$2a$10$S53dhAzSSlk0hywUI0Kv/OecYt2ySAe6yH43GvHmJkFdfCYc0e5fS', 'member', '97508647-3a23-4fbc-b19d-ff6996baa4ea'),
('00000000-0000-0000-0000-000000000040', 'chloe.adams@example.com', 'Chloe Adams', '$2a$10$S53dhAzSSlk0hywUI0Kv/OecYt2ySAe6yH43GvHmJkFdfCYc0e5fS', 'member', '97508647-3a23-4fbc-b19d-ff6996baa4ea'),
('00000000-0000-0000-0000-000000000041', 'ethan.lee@example.com', 'Ethan Lee', '$2a$10$S53dhAzSSlk0hywUI0Kv/OecYt2ySAe6yH43GvHmJkFdfCYc0e5fS', 'member', '97508647-3a23-4fbc-b19d-ff6996baa4ea'),
('00000000-0000-0000-0000-000000000042', 'maya.singh@example.com', 'Maya Singh', '$2a$10$S53dhAzSSlk0hywUI0Kv/OecYt2ySAe6yH43GvHmJkFdfCYc0e5fS', 'member', '97508647-3a23-4fbc-b19d-ff6996baa4ea'),
('00000000-0000-0000-0000-000000000043', 'liam.murphy@example.com', 'Liam Murphy', '$2a$10$S53dhAzSSlk0hywUI0Kv/OecYt2ySAe6yH43GvHmJkFdfCYc0e5fS', 'member', '97508647-3a23-4fbc-b19d-ff6996baa4ea'),
('00000000-0000-0000-0000-000000000044', 'zoe.chen@example.com', 'Zoe Chen', '$2a$10$S53dhAzSSlk0hywUI0Kv/OecYt2ySAe6yH43GvHmJkFdfCYc0e5fS', 'member', '97508647-3a23-4fbc-b19d-ff6996baa4ea');

-- ============================================================
-- RCDO HIERARCHY
-- ============================================================

-- Rally Cries
INSERT INTO rally_cries (id, name, description, is_active, sort_order) VALUES
('10000000-0000-0000-0000-000000000001', 'Revenue Growth', 'Drive ARR through platform expansion and new markets', true, 1),
('10000000-0000-0000-0000-000000000002', 'Operational Excellence', 'Improve reliability, automation, and engineering velocity', true, 2),
('10000000-0000-0000-0000-000000000003', 'Customer Delight', 'Elevate user experience and support quality', true, 3);

-- Defining Objectives
INSERT INTO defining_objectives (id, rally_cry_id, name, description, sort_order) VALUES
('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Platform Expansion', 'SSO, enterprise features, and platform capabilities', 1),
('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'New Market Entry', 'Identify and enter new market segments', 2),
('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000002', 'Process Automation', 'Automate deployment and reduce manual toil', 1),
('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000002', 'Testing & Automation', 'Improve test coverage and reliability', 2),
('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000003', 'User Experience', 'Improve adoption, performance, and satisfaction', 1),
('20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000003', 'Support Excellence', 'Faster, better customer support', 2);

-- Outcomes
INSERT INTO outcomes (id, defining_objective_id, name, description, sort_order) VALUES
('79c4fb6f-ef6f-464b-82d7-f4427df09311', '20000000-0000-0000-0000-000000000001', 'Launch SSO by Q2', 'Ship SAML/OIDC SSO for enterprise customers', 1),
('a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', '20000000-0000-0000-0000-000000000001', 'Onboard 5 enterprise clients', 'Close and onboard first 5 enterprise accounts', 2),
('6f622686-0814-483c-8478-7453d1372799', '20000000-0000-0000-0000-000000000002', 'Identify 3 target segments', 'Research and validate 3 new vertical markets', 1),
('8ab01b8d-1502-4a48-a3d8-a9766a096541', '20000000-0000-0000-0000-000000000002', 'Launch pilot in 1 new market', 'Run a pilot program in the most promising segment', 2),
('843f0327-2099-441a-8c00-21833b0d42df', '20000000-0000-0000-0000-000000000003', 'Automate deploy pipeline', 'Zero-downtime CI/CD with automated rollback', 1),
('cfce8c2f-2eb2-421f-b159-58b9b87c5e03', '20000000-0000-0000-0000-000000000003', 'Reduce QA cycle time 50%', 'Cut manual QA time in half through automation', 2),
('8a0ea4b1-7fb0-4c2b-a765-70f43008a200', '20000000-0000-0000-0000-000000000004', 'Reach 80% test coverage', 'Increase overall test coverage to 80%', 1),
('c0ad2499-c431-49de-b42b-6700816098a7', '20000000-0000-0000-0000-000000000005', 'Improve feature adoption 30%', 'Drive feature discovery and activation rates', 1),
('9b6edb43-f688-476c-a323-9596e79cfb66', '20000000-0000-0000-0000-000000000005', 'Sub-2s page load globally', 'Optimize performance for all users worldwide', 2),
('d501f72f-5962-4464-9bec-cb38f3c8e05c', '20000000-0000-0000-0000-000000000005', 'Reach NPS 50+', 'Improve Net Promoter Score to 50 or above', 3),
('5eb693e9-25af-45cc-91a3-c1e9c903ebcf', '20000000-0000-0000-0000-000000000006', 'First response under 2hr', 'Median first response time under 2 hours', 1),
('a9fa78aa-b9a2-4428-a0a6-14e8ff5de3e3', '20000000-0000-0000-0000-000000000006', 'Resolution under 24hr', 'Median ticket resolution time under 24 hours', 2);

-- ============================================================
-- Helper: user shorthand
-- Jordan's team: alex(7661), sarah(9dfe), mike(1580), lisa(9861), ryan(0020), emma(0021)
-- Priya's team: david(0030), nina(0031), sam(0032), olivia(0033), jake(0034)
-- Marcus's team: chloe(0040), ethan(0041), maya(0042), liam(0043), zoe(0044)
-- Managers: jordan(9750), priya(0010), marcus(0011)
-- Admin: dana(0001)
-- ============================================================

-- ============================================================
-- WEEK 1: Feb 23, 2026 (RECONCILED)
-- ============================================================

-- === JORDAN'S TEAM ===

-- Alex Johnson (frontend)
INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at, reconciled_at, reflection_notes) VALUES
('a1010001-0000-0000-0000-000000000001', '7661cd28-27e7-4b23-ae4b-9734e61d37a5', '2026-02-23', 'reconciled', '2026-02-27 09:00:00', '2026-02-27 17:00:00', 'Good week - SSO login page shipped. Password reset flow needs another pass.');
INSERT INTO weekly_commits (id, weekly_plan_id, outcome_id, title, description, chess_category, priority, effort_size, reconciliation_status, reconciliation_notes, carry_forward) VALUES
('c1010001-0001-0000-0000-000000000001', 'a1010001-0000-0000-0000-000000000001', '79c4fb6f-ef6f-464b-82d7-f4427df09311', 'Build SSO login page with SAML redirect', 'Implement SSO entry point with IdP discovery and SAML redirect', 'strategic', 1, 'L', 'done', 'Shipped to staging', false),
('c1010001-0002-0000-0000-000000000001', 'a1010001-0000-0000-0000-000000000001', '79c4fb6f-ef6f-464b-82d7-f4427df09311', 'SSO error handling and fallback UI', 'Error states, timeout handling, graceful fallback to password login', 'strategic', 2, 'M', 'done', NULL, false),
('c1010001-0003-0000-0000-000000000001', 'a1010001-0000-0000-0000-000000000001', '9b6edb43-f688-476c-a323-9596e79cfb66', 'Audit dashboard bundle size', 'Reduce initial JS payload via code-splitting', 'development', 3, 'M', 'partial', 'Found 3 large deps to lazy-load', true),
('c1010001-0004-0000-0000-000000000001', 'a1010001-0000-0000-0000-000000000001', NULL, 'Fix mobile nav drawer animation jank', 'Stuttery drawer animation on older Android devices', 'operational', 4, 'S', 'done', NULL, false);

-- Sarah Miller (backend)
INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at, reconciled_at, reflection_notes) VALUES
('a1010002-0000-0000-0000-000000000001', '9dfe8edb-dc30-4fef-bcf6-c7c06ff9e292', '2026-02-23', 'reconciled', '2026-02-27 09:00:00', '2026-02-27 17:00:00', 'SAML integration more complex than estimated. Token rotation needs more work.');
INSERT INTO weekly_commits (id, weekly_plan_id, outcome_id, title, description, chess_category, priority, effort_size, reconciliation_status, reconciliation_notes, carry_forward) VALUES
('c1010002-0001-0000-0000-000000000001', 'a1010002-0000-0000-0000-000000000001', '79c4fb6f-ef6f-464b-82d7-f4427df09311', 'Implement SAML 2.0 assertion consumer', 'Parse SAML responses, validate signatures, extract attributes', 'strategic', 1, 'L', 'done', 'Working with Okta and Azure AD', false),
('c1010002-0002-0000-0000-000000000001', 'a1010002-0000-0000-0000-000000000001', '79c4fb6f-ef6f-464b-82d7-f4427df09311', 'SSO session management and token rotation', 'SSO session lifecycle, refresh tokens, forced re-auth', 'strategic', 2, 'L', 'partial', 'Basic flow works, edge cases remain', true),
('c1010002-0003-0000-0000-000000000001', 'a1010002-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Add health check endpoints for SSO service', 'Readiness and liveness probes', 'operational', 3, 'S', 'done', NULL, false);

-- Mike Chen (QA/DevOps)
INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at, reconciled_at, reflection_notes) VALUES
('a1010003-0000-0000-0000-000000000001', '15808d51-9fd2-4b74-accf-c1fb2a2134e5', '2026-02-23', 'reconciled', '2026-02-27 09:00:00', '2026-02-27 17:00:00', 'Pipeline improvements yielding faster CI. Need to tackle flaky tests.');
INSERT INTO weekly_commits (id, weekly_plan_id, outcome_id, title, description, chess_category, priority, effort_size, reconciliation_status, reconciliation_notes, carry_forward) VALUES
('c1010003-0001-0000-0000-000000000001', 'a1010003-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Migrate CI from Jenkins to GitHub Actions', 'GHA workflows for build, test, deploy', 'strategic', 1, 'L', 'done', '40% faster than Jenkins', false),
('c1010003-0002-0000-0000-000000000001', 'a1010003-0000-0000-0000-000000000001', '8a0ea4b1-7fb0-4c2b-a765-70f43008a200', 'Add integration test suite for auth module', 'E2E tests for login, registration, SSO flows', 'development', 2, 'L', 'partial', 'Login and registration covered, SSO blocked on staging', true),
('c1010003-0003-0000-0000-000000000001', 'a1010003-0000-0000-0000-000000000001', 'cfce8c2f-2eb2-421f-b159-58b9b87c5e03', 'Document QA runbook for release process', 'Step-by-step manual QA guide', 'operational', 3, 'M', 'done', NULL, false),
('c1010003-0004-0000-0000-000000000001', 'a1010003-0000-0000-0000-000000000001', NULL, 'Investigate flaky notification tests', 'Race conditions in async tests', 'development', 4, 'S', 'not_done', 'Deprioritized for CI migration', false);

-- Lisa Park (full-stack)
INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at, reconciled_at, reflection_notes) VALUES
('a1010004-0000-0000-0000-000000000001', '986199bd-cd52-4d85-92c9-6b6e1e2ec1f6', '2026-02-23', 'reconciled', '2026-02-27 09:00:00', '2026-02-27 17:00:00', 'Market research was eye-opening. Education segment looks promising.');
INSERT INTO weekly_commits (id, weekly_plan_id, outcome_id, title, description, chess_category, priority, effort_size, reconciliation_status, reconciliation_notes, carry_forward) VALUES
('c1010004-0001-0000-0000-000000000001', 'a1010004-0000-0000-0000-000000000001', '6f622686-0814-483c-8478-7453d1372799', 'Research education vertical prospects', 'Discovery calls with school district IT leads', 'strategic', 1, 'L', 'done', 'Completed 6 interviews, strong K-12 signal', false),
('c1010004-0002-0000-0000-000000000001', 'a1010004-0000-0000-0000-000000000001', '5eb693e9-25af-45cc-91a3-c1e9c903ebcf', 'Build auto-response template system', 'Smart templates based on ticket category and history', 'development', 2, 'M', 'done', NULL, false),
('c1010004-0003-0000-0000-000000000001', 'a1010004-0000-0000-0000-000000000001', 'a9fa78aa-b9a2-4428-a0a6-14e8ff5de3e3', 'Implement ticket SLA tracking dashboard', 'Visual SLA compliance dashboard per team', 'operational', 3, 'L', 'partial', 'Dashboard built but timezone bug in SLA calc', true);

-- Ryan Foster (backend)
INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at, reconciled_at, reflection_notes) VALUES
('a1010005-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000020', '2026-02-23', 'reconciled', '2026-02-27 09:00:00', '2026-02-27 17:00:00', 'API rate limiting in good shape. Webhook retry logic was trickier than expected.');
INSERT INTO weekly_commits (id, weekly_plan_id, outcome_id, title, description, chess_category, priority, effort_size, reconciliation_status, reconciliation_notes, carry_forward) VALUES
('c1010005-0001-0000-0000-000000000001', 'a1010005-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Build API rate limiting per tenant', 'Token bucket rate limiter with Redis', 'strategic', 1, 'L', 'done', 'Deployed, caught scraping attempt day one', false),
('c1010005-0002-0000-0000-000000000001', 'a1010005-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Implement webhook retry with exponential backoff', 'Failed webhook deliveries retry 3x with jitter', 'development', 2, 'M', 'partial', 'Retry works but DLQ not implemented yet', true),
('c1010005-0003-0000-0000-000000000001', 'a1010005-0000-0000-0000-000000000001', NULL, 'Fix N+1 query in team dashboard API', 'Dashboard endpoint was making 50+ queries', 'operational', 3, 'S', 'done', 'Down to 3 queries with joins', false);

-- Emma Zhang (design/frontend)
INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at, reconciled_at, reflection_notes) VALUES
('a1010006-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000021', '2026-02-23', 'reconciled', '2026-02-27 09:00:00', '2026-02-27 17:00:00', 'Design system foundations are solid. Accessibility audit revealed more work needed.');
INSERT INTO weekly_commits (id, weekly_plan_id, outcome_id, title, description, chess_category, priority, effort_size, reconciliation_status, reconciliation_notes, carry_forward) VALUES
('c1010006-0001-0000-0000-000000000001', 'a1010006-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Create design system component library', 'Buttons, inputs, modals, cards in Figma and code', 'development', 1, 'L', 'done', 'Published v1.0 of component library', false),
('c1010006-0002-0000-0000-000000000001', 'a1010006-0000-0000-0000-000000000001', 'd501f72f-5962-4464-9bec-cb38f3c8e05c', 'Run accessibility audit on core flows', 'WCAG 2.1 AA audit on login, dashboard, settings', 'operational', 2, 'M', 'done', '12 issues found, 8 critical', false),
('c1010006-0003-0000-0000-000000000001', 'a1010006-0000-0000-0000-000000000001', 'd501f72f-5962-4464-9bec-cb38f3c8e05c', 'Fix critical accessibility issues', 'Color contrast, focus management, screen reader labels', 'operational', 3, 'L', 'partial', 'Fixed 5 of 8 critical issues', true);

-- Jordan Manager
INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at, reconciled_at, reflection_notes) VALUES
('a1010007-0000-0000-0000-000000000001', '97508647-3a23-4fbc-b19d-ff6996baa4ea', '2026-02-23', 'reconciled', '2026-02-27 09:00:00', '2026-02-27 17:00:00', 'Team ramping on SSO. Need to unblock staging for Mike.');
INSERT INTO weekly_commits (id, weekly_plan_id, outcome_id, title, description, chess_category, priority, effort_size, reconciliation_status, reconciliation_notes, carry_forward) VALUES
('c1010007-0001-0000-0000-000000000001', 'a1010007-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Finalize enterprise pricing tiers with Sales', 'Align on 3-tier pricing for SSO add-on', 'strategic', 1, 'M', 'done', 'Approved by VP Sales', false),
('c1010007-0002-0000-0000-000000000001', 'a1010007-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Run weekly planning retro with team', 'Gather feedback on weekly commit process', 'operational', 2, 'S', 'done', NULL, false),
('c1010007-0003-0000-0000-000000000001', 'a1010007-0000-0000-0000-000000000001', '8ab01b8d-1502-4a48-a3d8-a9766a096541', 'Draft education vertical GTM plan', 'Initial GTM doc based on Lisa research', 'strategic', 3, 'L', 'partial', 'Draft started, need pricing data', true);

-- === PRIYA'S TEAM ===

-- David O'Connor (data engineer)
INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at, reconciled_at, reflection_notes) VALUES
('a1010008-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000030', '2026-02-23', 'reconciled', '2026-02-27 09:00:00', '2026-02-27 17:00:00', 'Analytics pipeline is flowing. Data warehouse schema needs iteration.');
INSERT INTO weekly_commits (id, weekly_plan_id, outcome_id, title, description, chess_category, priority, effort_size, reconciliation_status, reconciliation_notes, carry_forward) VALUES
('c1010008-0001-0000-0000-000000000001', 'a1010008-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Build product analytics event pipeline', 'Kafka → Flink → BigQuery pipeline for user events', 'strategic', 1, 'L', 'done', 'Pipeline processing 2M events/day', false),
('c1010008-0002-0000-0000-000000000001', 'a1010008-0000-0000-0000-000000000001', '6f622686-0814-483c-8478-7453d1372799', 'Create market segment analysis dashboard', 'Looker dashboard segmenting users by industry, size, behavior', 'strategic', 2, 'M', 'done', NULL, false),
('c1010008-0003-0000-0000-000000000001', 'a1010008-0000-0000-0000-000000000001', NULL, 'Migrate legacy reports to new warehouse', 'Move 15 legacy Metabase reports to BigQuery/Looker', 'operational', 3, 'L', 'partial', 'Migrated 9 of 15 reports', true);

-- Nina Torres (mobile dev)
INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at, reconciled_at, reflection_notes) VALUES
('a1010009-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000031', '2026-02-23', 'reconciled', '2026-02-27 09:00:00', '2026-02-27 17:00:00', 'Push notifications working. Deep linking more complex on Android.');
INSERT INTO weekly_commits (id, weekly_plan_id, outcome_id, title, description, chess_category, priority, effort_size, reconciliation_status, reconciliation_notes, carry_forward) VALUES
('c1010009-0001-0000-0000-000000000001', 'a1010009-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Implement push notification system', 'FCM integration for iOS and Android', 'development', 1, 'L', 'done', 'Working on both platforms', false),
('c1010009-0002-0000-0000-000000000001', 'a1010009-0000-0000-0000-000000000001', '9b6edb43-f688-476c-a323-9596e79cfb66', 'Optimize mobile app cold start time', 'Reduce splash-to-content from 4s to under 2s', 'development', 2, 'M', 'done', 'Down to 1.8s average', false),
('c1010009-0003-0000-0000-000000000001', 'a1010009-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Add deep linking for notification taps', 'Navigate to correct screen from notification', 'development', 3, 'M', 'partial', 'iOS done, Android WIP', true);

-- Sam Wong (backend)
INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at, reconciled_at, reflection_notes) VALUES
('a1010010-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000032', '2026-02-23', 'reconciled', '2026-02-27 09:00:00', '2026-02-27 17:00:00', 'Billing integration went smoothly. Stripe webhooks are reliable.');
INSERT INTO weekly_commits (id, weekly_plan_id, outcome_id, title, description, chess_category, priority, effort_size, reconciliation_status, reconciliation_notes, carry_forward) VALUES
('c1010010-0001-0000-0000-000000000001', 'a1010010-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Integrate Stripe for subscription billing', 'Subscription lifecycle, invoicing, payment methods', 'strategic', 1, 'L', 'done', 'All 3 tiers working', false),
('c1010010-0002-0000-0000-000000000001', 'a1010010-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Build usage-based billing metering', 'Track API calls and storage for overage charges', 'strategic', 2, 'L', 'partial', 'Metering works, invoice generation pending', true),
('c1010010-0003-0000-0000-000000000001', 'a1010010-0000-0000-0000-000000000001', NULL, 'Set up Stripe test fixtures', 'Reproducible test data for billing flows', 'development', 3, 'S', 'done', NULL, false);

-- Olivia Green (frontend)
INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at, reconciled_at, reflection_notes) VALUES
('a1010011-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000033', '2026-02-23', 'reconciled', '2026-02-27 09:00:00', '2026-02-27 17:00:00', 'Settings page redesign went well. Notification preferences were fiddly.');
INSERT INTO weekly_commits (id, weekly_plan_id, outcome_id, title, description, chess_category, priority, effort_size, reconciliation_status, reconciliation_notes, carry_forward) VALUES
('c1010011-0001-0000-0000-000000000001', 'a1010011-0000-0000-0000-000000000001', 'd501f72f-5962-4464-9bec-cb38f3c8e05c', 'Redesign settings page', 'New tabbed layout with better organization', 'operational', 1, 'M', 'done', 'Shipped, positive user feedback', false),
('c1010011-0002-0000-0000-000000000001', 'a1010011-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Build notification preferences UI', 'Granular per-channel notification controls', 'development', 2, 'M', 'done', NULL, false),
('c1010011-0003-0000-0000-000000000001', 'a1010011-0000-0000-0000-000000000001', '9b6edb43-f688-476c-a323-9596e79cfb66', 'Implement virtual scrolling for large lists', 'React-window for team member lists (1000+ items)', 'development', 3, 'L', 'not_done', 'Blocked by React 19 upgrade', true);

-- Jake Brooks (QA)
INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at, reconciled_at, reflection_notes) VALUES
('a1010012-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000034', '2026-02-23', 'reconciled', '2026-02-27 09:00:00', '2026-02-27 17:00:00', 'Playwright setup is great. Mobile testing needs a device farm.');
INSERT INTO weekly_commits (id, weekly_plan_id, outcome_id, title, description, chess_category, priority, effort_size, reconciliation_status, reconciliation_notes, carry_forward) VALUES
('c1010012-0001-0000-0000-000000000001', 'a1010012-0000-0000-0000-000000000001', 'cfce8c2f-2eb2-421f-b159-58b9b87c5e03', 'Set up Playwright E2E test framework', 'Base configuration, page objects, CI integration', 'development', 1, 'L', 'done', '20 baseline tests running in CI', false),
('c1010012-0002-0000-0000-000000000001', 'a1010012-0000-0000-0000-000000000001', '8a0ea4b1-7fb0-4c2b-a765-70f43008a200', 'Write E2E tests for onboarding flow', 'Cover signup, email verification, first project creation', 'development', 2, 'M', 'done', NULL, false),
('c1010012-0003-0000-0000-000000000001', 'a1010012-0000-0000-0000-000000000001', 'cfce8c2f-2eb2-421f-b159-58b9b87c5e03', 'Research mobile testing solutions', 'Evaluate BrowserStack, Sauce Labs, AWS Device Farm', 'strategic', 3, 'M', 'done', 'Recommending BrowserStack', false);

-- Priya Patel (manager)
INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at, reconciled_at, reflection_notes) VALUES
('a1010013-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000010', '2026-02-23', 'reconciled', '2026-02-27 09:00:00', '2026-02-27 17:00:00', 'Team alignment is good. Need to accelerate billing work for enterprise launch.');
INSERT INTO weekly_commits (id, weekly_plan_id, outcome_id, title, description, chess_category, priority, effort_size, reconciliation_status, reconciliation_notes, carry_forward) VALUES
('c1010013-0001-0000-0000-000000000001', 'a1010013-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Define enterprise feature requirements', 'Gather requirements from sales calls and customer interviews', 'strategic', 1, 'M', 'done', 'Requirements doc published', false),
('c1010013-0002-0000-0000-000000000001', 'a1010013-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Plan mobile app v2 roadmap', 'Feature prioritization for next quarter', 'strategic', 2, 'M', 'done', NULL, false),
('c1010013-0003-0000-0000-000000000001', 'a1010013-0000-0000-0000-000000000001', NULL, 'Conduct 1:1s with all reports', 'Quarterly career conversations', 'operational', 3, 'S', 'done', NULL, false);

-- === MARCUS'S TEAM ===

-- Chloe Adams (frontend)
INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at, reconciled_at, reflection_notes) VALUES
('a1010014-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000040', '2026-02-23', 'reconciled', '2026-02-27 09:00:00', '2026-02-27 17:00:00', 'Dashboard v2 wireframes approved. Chart library evaluation done.');
INSERT INTO weekly_commits (id, weekly_plan_id, outcome_id, title, description, chess_category, priority, effort_size, reconciliation_status, reconciliation_notes, carry_forward) VALUES
('c1010014-0001-0000-0000-000000000001', 'a1010014-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Design analytics dashboard v2', 'New layout with customizable widgets and date ranges', 'strategic', 1, 'L', 'done', 'Wireframes approved by stakeholders', false),
('c1010014-0002-0000-0000-000000000001', 'a1010014-0000-0000-0000-000000000001', '9b6edb43-f688-476c-a323-9596e79cfb66', 'Evaluate chart libraries for performance', 'Compare Recharts, Nivo, ECharts for large datasets', 'development', 2, 'M', 'done', 'ECharts wins for 100k+ data points', false),
('c1010014-0003-0000-0000-000000000001', 'a1010014-0000-0000-0000-000000000001', 'd501f72f-5962-4464-9bec-cb38f3c8e05c', 'Fix tooltip positioning on small screens', 'Tooltips overflow on mobile viewports', 'operational', 3, 'S', 'done', NULL, false);

-- Ethan Lee (backend)
INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at, reconciled_at, reflection_notes) VALUES
('a1010015-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000041', '2026-02-23', 'reconciled', '2026-02-27 09:00:00', '2026-02-27 17:00:00', 'Search service POC looks promising. Need to finalize Elasticsearch config.');
INSERT INTO weekly_commits (id, weekly_plan_id, outcome_id, title, description, chess_category, priority, effort_size, reconciliation_status, reconciliation_notes, carry_forward) VALUES
('c1010015-0001-0000-0000-000000000001', 'a1010015-0000-0000-0000-000000000001', '5eb693e9-25af-45cc-91a3-c1e9c903ebcf', 'Build search service POC with Elasticsearch', 'Full-text search across tickets, articles, users', 'strategic', 1, 'L', 'done', 'POC returns results in <100ms', false),
('c1010015-0002-0000-0000-000000000001', 'a1010015-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Add database connection pooling', 'PgBouncer in transaction mode for connection reuse', 'operational', 2, 'M', 'done', 'Pool utilization dropped from 85% to 30%', false),
('c1010015-0003-0000-0000-000000000001', 'a1010015-0000-0000-0000-000000000001', 'a9fa78aa-b9a2-4428-a0a6-14e8ff5de3e3', 'Implement ticket auto-routing rules engine', 'Route tickets to correct team based on category and keywords', 'development', 3, 'L', 'partial', 'Rules engine built, needs tuning', true);

-- Maya Singh (data science)
INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at, reconciled_at, reflection_notes) VALUES
('a1010016-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000042', '2026-02-23', 'reconciled', '2026-02-27 09:00:00', '2026-02-27 17:00:00', 'Churn model v1 is promising. Need more features for accuracy.');
INSERT INTO weekly_commits (id, weekly_plan_id, outcome_id, title, description, chess_category, priority, effort_size, reconciliation_status, reconciliation_notes, carry_forward) VALUES
('c1010016-0001-0000-0000-000000000001', 'a1010016-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Build churn prediction model v1', 'Logistic regression on usage, support, billing signals', 'strategic', 1, 'L', 'done', '72% accuracy, need more features', false),
('c1010016-0002-0000-0000-000000000001', 'a1010016-0000-0000-0000-000000000001', '6f622686-0814-483c-8478-7453d1372799', 'Create segment clustering analysis', 'K-means on usage patterns to find natural segments', 'strategic', 2, 'M', 'done', 'Found 5 distinct user archetypes', false),
('c1010016-0003-0000-0000-000000000001', 'a1010016-0000-0000-0000-000000000001', NULL, 'Clean and normalize legacy user data', 'Deduplicate accounts, fill missing fields', 'operational', 3, 'M', 'done', NULL, false);

-- Liam Murphy (DevOps)
INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at, reconciled_at, reflection_notes) VALUES
('a1010017-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000043', '2026-02-23', 'reconciled', '2026-02-27 09:00:00', '2026-02-27 17:00:00', 'Kubernetes migration progressing. Monitoring gaps need addressing.');
INSERT INTO weekly_commits (id, weekly_plan_id, outcome_id, title, description, chess_category, priority, effort_size, reconciliation_status, reconciliation_notes, carry_forward) VALUES
('c1010017-0001-0000-0000-000000000001', 'a1010017-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Set up Kubernetes staging cluster', 'EKS cluster with node autoscaling and RBAC', 'strategic', 1, 'L', 'done', 'Cluster running, 3 services migrated', false),
('c1010017-0002-0000-0000-000000000001', 'a1010017-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Implement Helm charts for all services', 'Parameterized Helm charts with env-specific values', 'strategic', 2, 'L', 'partial', '5 of 8 services charted', true),
('c1010017-0003-0000-0000-000000000001', 'a1010017-0000-0000-0000-000000000001', 'cfce8c2f-2eb2-421f-b159-58b9b87c5e03', 'Set up Prometheus + Grafana monitoring', 'Metrics collection, dashboards, alerting', 'operational', 3, 'M', 'done', 'Dashboards live for API and DB metrics', false);

-- Zoe Chen (full-stack)
INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at, reconciled_at, reflection_notes) VALUES
('a1010018-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000044', '2026-02-23', 'reconciled', '2026-02-27 09:00:00', '2026-02-27 17:00:00', 'Onboarding flow redesign is driving better conversion. A/B test looks promising.');
INSERT INTO weekly_commits (id, weekly_plan_id, outcome_id, title, description, chess_category, priority, effort_size, reconciliation_status, reconciliation_notes, carry_forward) VALUES
('c1010018-0001-0000-0000-000000000001', 'a1010018-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Redesign onboarding flow with guided setup', 'Step-by-step wizard with progress indicator', 'strategic', 1, 'L', 'done', 'A/B test showing 15% better completion', false),
('c1010018-0002-0000-0000-000000000001', 'a1010018-0000-0000-0000-000000000001', 'd501f72f-5962-4464-9bec-cb38f3c8e05c', 'Add contextual help tooltips', 'Inline help on complex features with dismiss cooldown', 'development', 2, 'M', 'done', NULL, false),
('c1010018-0003-0000-0000-000000000001', 'a1010018-0000-0000-0000-000000000001', NULL, 'Fix broken email templates in Sendgrid', '3 transactional emails rendering incorrectly in Outlook', 'operational', 3, 'S', 'done', 'Fixed with MSO conditional comments', false);

-- Marcus Reed (manager)
INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at, reconciled_at, reflection_notes) VALUES
('a1010019-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011', '2026-02-23', 'reconciled', '2026-02-27 09:00:00', '2026-02-27 17:00:00', 'Team is gelling. Search service and K8s migration are on track.');
INSERT INTO weekly_commits (id, weekly_plan_id, outcome_id, title, description, chess_category, priority, effort_size, reconciliation_status, reconciliation_notes, carry_forward) VALUES
('c1010019-0001-0000-0000-000000000001', 'a1010019-0000-0000-0000-000000000001', 'a9fa78aa-b9a2-4428-a0a6-14e8ff5de3e3', 'Define support SLA tiers for enterprise', 'Gold/Silver/Bronze support with response time guarantees', 'strategic', 1, 'M', 'done', 'Approved by leadership', false),
('c1010019-0002-0000-0000-000000000001', 'a1010019-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Plan infrastructure migration timeline', 'Sequence K8s migration with zero customer impact', 'strategic', 2, 'M', 'done', NULL, false),
('c1010019-0003-0000-0000-000000000001', 'a1010019-0000-0000-0000-000000000001', NULL, 'Hire senior backend engineer', 'Final round interviews for 3 candidates', 'operational', 3, 'M', 'partial', 'Made offer to top candidate, awaiting response', true);

-- Dana Kim (admin)
INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at, reconciled_at, reflection_notes) VALUES
('a1010020-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '2026-02-23', 'reconciled', '2026-02-27 09:00:00', '2026-02-27 17:00:00', 'Org alignment improving. Q2 planning on track.');
INSERT INTO weekly_commits (id, weekly_plan_id, outcome_id, title, description, chess_category, priority, effort_size, reconciliation_status, reconciliation_notes, carry_forward) VALUES
('c1010020-0001-0000-0000-000000000001', 'a1010020-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Present enterprise strategy to board', 'Revenue projections and competitive positioning', 'strategic', 1, 'L', 'done', 'Board approved increased investment', false),
('c1010020-0002-0000-0000-000000000001', 'a1010020-0000-0000-0000-000000000001', NULL, 'Q2 headcount planning', 'Budget allocation across 3 teams', 'operational', 2, 'M', 'done', NULL, false);

-- ============================================================
-- WEEKS 2-4 (RECONCILED) - Abbreviated but covering all users
-- Using a pattern: each user gets 3-5 commits per week
-- ============================================================

-- WEEK 2: Mar 2, 2026

-- Jordan's team
INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at, reconciled_at, reflection_notes) VALUES
('a1020001-0000-0000-0000-000000000001', '7661cd28-27e7-4b23-ae4b-9734e61d37a5', '2026-03-02', 'reconciled', '2026-03-06 09:00:00', '2026-03-06 17:00:00', 'Bundle optimization paid off - 35% smaller. SSO password reset done.'),
('a1020002-0000-0000-0000-000000000001', '9dfe8edb-dc30-4fef-bcf6-c7c06ff9e292', '2026-03-02', 'reconciled', '2026-03-06 09:00:00', '2026-03-06 17:00:00', 'Token rotation complete. Enterprise isolation bigger lift than expected.'),
('a1020003-0000-0000-0000-000000000001', '15808d51-9fd2-4b74-accf-c1fb2a2134e5', '2026-03-02', 'reconciled', '2026-03-06 09:00:00', '2026-03-06 17:00:00', 'Staging sorted. Flaky test fix was a deep rabbit hole but worth it.'),
('a1020004-0000-0000-0000-000000000001', '986199bd-cd52-4d85-92c9-6b6e1e2ec1f6', '2026-03-02', 'reconciled', '2026-03-06 09:00:00', '2026-03-06 17:00:00', 'SLA timezone bug fixed. Support template system getting great feedback.'),
('a1020005-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000020', '2026-03-02', 'reconciled', '2026-03-06 09:00:00', '2026-03-06 17:00:00', 'DLQ implemented. Webhook reliability at 99.9% now.'),
('a1020006-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000021', '2026-03-02', 'reconciled', '2026-03-06 09:00:00', '2026-03-06 17:00:00', 'Accessibility fixes shipped. Dark mode proving harder than expected.'),
('a1020007-0000-0000-0000-000000000001', '97508647-3a23-4fbc-b19d-ff6996baa4ea', '2026-03-02', 'reconciled', '2026-03-06 09:00:00', '2026-03-06 17:00:00', 'Enterprise pricing approved. Team velocity improving.');

-- Priya's team
INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at, reconciled_at, reflection_notes) VALUES
('a1020008-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000030', '2026-03-02', 'reconciled', '2026-03-06 09:00:00', '2026-03-06 17:00:00', 'Report migration complete. Real-time dashboard next.'),
('a1020009-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000031', '2026-03-02', 'reconciled', '2026-03-06 09:00:00', '2026-03-06 17:00:00', 'Android deep linking resolved. App store rating improving.'),
('a1020010-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000032', '2026-03-02', 'reconciled', '2026-03-06 09:00:00', '2026-03-06 17:00:00', 'Usage-based billing invoicing done. Dunning flow needs work.'),
('a1020011-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000033', '2026-03-02', 'reconciled', '2026-03-06 09:00:00', '2026-03-06 17:00:00', 'React 19 upgrade done. Virtual scrolling shipped.'),
('a1020012-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000034', '2026-03-02', 'reconciled', '2026-03-06 09:00:00', '2026-03-06 17:00:00', 'BrowserStack integrated. Mobile test coverage improving.'),
('a1020013-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000010', '2026-03-02', 'reconciled', '2026-03-06 09:00:00', '2026-03-06 17:00:00', 'Mobile v2 roadmap approved. Billing on track for enterprise launch.');

-- Marcus's team
INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at, reconciled_at, reflection_notes) VALUES
('a1020014-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000040', '2026-03-02', 'reconciled', '2026-03-06 09:00:00', '2026-03-06 17:00:00', 'Dashboard v2 implementation started. ECharts integration clean.'),
('a1020015-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000041', '2026-03-02', 'reconciled', '2026-03-06 09:00:00', '2026-03-06 17:00:00', 'Search service production-ready. Auto-routing accuracy improving.'),
('a1020016-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000042', '2026-03-02', 'reconciled', '2026-03-06 09:00:00', '2026-03-06 17:00:00', 'Churn model v2 at 85% accuracy. Feature importance analysis done.'),
('a1020017-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000043', '2026-03-02', 'reconciled', '2026-03-06 09:00:00', '2026-03-06 17:00:00', 'All 8 Helm charts done. Canary deployments next.'),
('a1020018-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000044', '2026-03-02', 'reconciled', '2026-03-06 09:00:00', '2026-03-06 17:00:00', 'Onboarding A/B test concluded: new flow wins by 18%.'),
('a1020019-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011', '2026-03-02', 'reconciled', '2026-03-06 09:00:00', '2026-03-06 17:00:00', 'Senior hire accepted! Starting in 2 weeks.'),
('a1020020-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '2026-03-02', 'reconciled', '2026-03-06 09:00:00', '2026-03-06 17:00:00', 'Engineering all-hands went well. Morale is high.');

-- Week 2 commits for all (3-4 per person)
INSERT INTO weekly_commits (id, weekly_plan_id, outcome_id, title, description, chess_category, priority, effort_size, reconciliation_status, reconciliation_notes, carry_forward, carry_forward_count, carried_forward_from_id) VALUES
-- Alex (carries forward bundle audit)
('c1020001-0001-0000-0000-000000000001', 'a1020001-0000-0000-0000-000000000001', '9b6edb43-f688-476c-a323-9596e79cfb66', 'Complete dashboard bundle optimization', 'Lazy-load charts, split admin routes, tree-shake icons', 'development', 1, 'L', 'done', 'Initial load 890KB→580KB', false, 1, 'c1010001-0003-0000-0000-000000000001'),
('c1020001-0002-0000-0000-000000000001', 'a1020001-0000-0000-0000-000000000001', '79c4fb6f-ef6f-464b-82d7-f4427df09311', 'Build SSO password reset flow', 'Redirect to IdP for password management', 'strategic', 2, 'M', 'done', NULL, false, 0, NULL),
('c1020001-0003-0000-0000-000000000001', 'a1020001-0000-0000-0000-000000000001', 'd501f72f-5962-4464-9bec-cb38f3c8e05c', 'Redesign empty states', 'Contextual illustrations and CTAs', 'operational', 3, 'M', 'not_done', 'Design team delayed', true, 0, NULL),
-- Sarah (carries forward token rotation)
('c1020002-0001-0000-0000-000000000001', 'a1020002-0000-0000-0000-000000000001', '79c4fb6f-ef6f-464b-82d7-f4427df09311', 'Complete SSO token rotation', 'Handle token expiry edge cases', 'strategic', 1, 'L', 'done', 'Load tested 1000 sessions', false, 1, 'c1010002-0002-0000-0000-000000000001'),
('c1020002-0002-0000-0000-000000000001', 'a1020002-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Design tenant isolation schema', 'Row-level security for multi-tenant', 'strategic', 2, 'L', 'partial', 'Schema done, migration 60% complete', true, 0, NULL),
('c1020002-0003-0000-0000-000000000001', 'a1020002-0000-0000-0000-000000000001', '8a0ea4b1-7fb0-4c2b-a765-70f43008a200', 'Add SAML assertion parsing tests', 'Cover all SAML response variations', 'development', 3, 'M', 'done', '94% auth module coverage', false, 0, NULL),
-- Mike (carries forward integration tests)
('c1020003-0001-0000-0000-000000000001', 'a1020003-0000-0000-0000-000000000001', '8a0ea4b1-7fb0-4c2b-a765-70f43008a200', 'Complete SSO integration tests', 'Full E2E SSO with Okta sandbox', 'development', 1, 'L', 'done', 'All 12 scenarios passing', false, 1, 'c1010003-0002-0000-0000-000000000001'),
('c1020003-0002-0000-0000-000000000001', 'a1020003-0000-0000-0000-000000000001', 'cfce8c2f-2eb2-421f-b159-58b9b87c5e03', 'Fix 15 flaky notification tests', 'Race conditions in async tests', 'development', 2, 'L', 'done', 'Root cause: shared test state', false, 0, NULL),
('c1020003-0003-0000-0000-000000000001', 'a1020003-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Add Terraform for staging', 'IaC for VPC, RDS, ECS', 'strategic', 3, 'L', 'partial', 'VPC and RDS done, ECS WIP', true, 0, NULL),
-- Lisa (carries forward SLA dashboard)
('c1020004-0001-0000-0000-000000000001', 'a1020004-0000-0000-0000-000000000001', 'a9fa78aa-b9a2-4428-a0a6-14e8ff5de3e3', 'Fix SLA dashboard timezone calc', 'Business hours using org timezone', 'operational', 1, 'M', 'done', 'Fixed with Luxon', false, 1, 'c1010004-0003-0000-0000-000000000001'),
('c1020004-0002-0000-0000-000000000001', 'a1020004-0000-0000-0000-000000000001', '6f622686-0814-483c-8478-7453d1372799', 'Create education market competitive analysis', 'Compare top 5 K-12 SaaS competitors', 'strategic', 2, 'M', 'done', 'Presented to leadership', false, 0, NULL),
('c1020004-0003-0000-0000-000000000001', 'a1020004-0000-0000-0000-000000000001', 'd501f72f-5962-4464-9bec-cb38f3c8e05c', 'Implement in-app NPS widget', 'NPS survey after key user actions', 'development', 3, 'M', 'partial', 'Widget built, trigger tuning needed', true, 0, NULL),
-- Ryan (carries forward webhook DLQ)
('c1020005-0001-0000-0000-000000000001', 'a1020005-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Implement webhook dead letter queue', 'DLQ with reprocessing UI for failed deliveries', 'development', 1, 'M', 'done', 'DLQ processing 100% of failures', false, 1, 'c1010005-0002-0000-0000-000000000001'),
('c1020005-0002-0000-0000-000000000001', 'a1020005-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Build tenant provisioning API', 'Automated tenant setup for enterprise onboarding', 'strategic', 2, 'L', 'done', NULL, false, 0, NULL),
('c1020005-0003-0000-0000-000000000001', 'a1020005-0000-0000-0000-000000000001', NULL, 'Optimize slow API endpoint for reports', 'Reports API taking 8s, need to optimize', 'operational', 3, 'M', 'done', 'Down to 400ms with materialized view', false, 0, NULL),
-- Emma (carries forward a11y fixes)
('c1020006-0001-0000-0000-000000000001', 'a1020006-0000-0000-0000-000000000001', 'd501f72f-5962-4464-9bec-cb38f3c8e05c', 'Complete accessibility fixes', 'Remaining 3 critical WCAG issues', 'operational', 1, 'M', 'done', 'All 8 critical issues resolved', false, 1, 'c1010006-0003-0000-0000-000000000001'),
('c1020006-0002-0000-0000-000000000001', 'a1020006-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Build feature tour for new users', 'Guided product tour highlighting key features', 'strategic', 2, 'L', 'done', 'Tour live for all new signups', false, 0, NULL),
('c1020006-0003-0000-0000-000000000001', 'a1020006-0000-0000-0000-000000000001', '9b6edb43-f688-476c-a323-9596e79cfb66', 'Implement dark mode', 'CSS custom properties with system preference detection', 'development', 3, 'L', 'partial', 'Core app done, third-party components need theming', true, 0, NULL),
-- Jordan
('c1020007-0001-0000-0000-000000000001', 'a1020007-0000-0000-0000-000000000001', '8ab01b8d-1502-4a48-a3d8-a9766a096541', 'Complete education GTM plan', 'Finalize pricing, messaging, timeline for K-12', 'strategic', 1, 'L', 'done', 'Pilot launch set for April', false, 1, 'c1010007-0003-0000-0000-000000000001'),
('c1020007-0002-0000-0000-000000000001', 'a1020007-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Close Acme Corp enterprise deal', 'Contract review and technical kickoff', 'strategic', 2, 'M', 'done', 'Contract signed', false, 0, NULL),
-- Priya's team week 2 commits
('c1020008-0001-0000-0000-000000000001', 'a1020008-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Complete legacy report migration', 'Remaining 6 reports to BigQuery', 'operational', 1, 'M', 'done', 'All 15 reports migrated', false, 1, 'c1010008-0003-0000-0000-000000000001'),
('c1020008-0002-0000-0000-000000000001', 'a1020008-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Build real-time analytics dashboard', 'Live event stream with 5-min aggregation', 'strategic', 2, 'L', 'partial', 'Dashboard works, alerting rules pending', true, 0, NULL),
('c1020009-0001-0000-0000-000000000001', 'a1020009-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Complete Android deep linking', 'Remaining deep link handlers for all screens', 'development', 1, 'M', 'done', 'All deep links working', false, 1, 'c1010009-0003-0000-0000-000000000001'),
('c1020009-0002-0000-0000-000000000001', 'a1020009-0000-0000-0000-000000000001', '9b6edb43-f688-476c-a323-9596e79cfb66', 'Implement offline mode for mobile', 'Cache recent data for offline viewing', 'development', 2, 'L', 'partial', 'Read-only cache done, sync engine WIP', true, 0, NULL),
('c1020010-0001-0000-0000-000000000001', 'a1020010-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Complete usage-based billing invoicing', 'Generate invoices with overage line items', 'strategic', 1, 'M', 'done', 'Invoicing working for all tiers', false, 1, 'c1010010-0002-0000-0000-000000000001'),
('c1020010-0002-0000-0000-000000000001', 'a1020010-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Build dunning flow for failed payments', 'Automated retry, notifications, grace period', 'strategic', 2, 'L', 'partial', 'Retry works, notification emails pending', true, 0, NULL),
('c1020011-0001-0000-0000-000000000001', 'a1020011-0000-0000-0000-000000000001', '9b6edb43-f688-476c-a323-9596e79cfb66', 'Implement virtual scrolling', 'React-window for large lists', 'development', 1, 'L', 'done', 'Smooth scrolling for 5000+ items', false, 1, 'c1010011-0003-0000-0000-000000000001'),
('c1020011-0002-0000-0000-000000000001', 'a1020011-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Build feature flag UI for admins', 'Toggle features per tenant from admin panel', 'development', 2, 'M', 'done', NULL, false, 0, NULL),
('c1020012-0001-0000-0000-000000000001', 'a1020012-0000-0000-0000-000000000001', 'cfce8c2f-2eb2-421f-b159-58b9b87c5e03', 'Integrate BrowserStack for mobile testing', 'Automated mobile browser tests in CI', 'development', 1, 'L', 'done', 'Running on 8 device configs', false, 0, NULL),
('c1020012-0002-0000-0000-000000000001', 'a1020012-0000-0000-0000-000000000001', '8a0ea4b1-7fb0-4c2b-a765-70f43008a200', 'Write E2E tests for billing flows', 'Signup → subscribe → invoice → cancel', 'development', 2, 'L', 'done', 'All happy paths covered', false, 0, NULL),
('c1020013-0001-0000-0000-000000000001', 'a1020013-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Review enterprise feature readiness', 'Assess billing, SSO, isolation for launch', 'strategic', 1, 'M', 'done', 'Green on all 3 pillars', false, 0, NULL),
('c1020013-0002-0000-0000-000000000001', 'a1020013-0000-0000-0000-000000000001', NULL, 'Run team retrospective', 'Sprint retro for platform team', 'operational', 2, 'S', 'done', NULL, false, 0, NULL),
-- Marcus team week 2 commits
('c1020014-0001-0000-0000-000000000001', 'a1020014-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Build analytics dashboard v2 MVP', 'Core widgets: metrics cards, line charts, funnel', 'strategic', 1, 'L', 'done', 'MVP live for internal testing', false, 0, NULL),
('c1020014-0002-0000-0000-000000000001', 'a1020014-0000-0000-0000-000000000001', '9b6edb43-f688-476c-a323-9596e79cfb66', 'Optimize chart rendering for large datasets', 'Virtualize data points above 10k', 'development', 2, 'M', 'done', 'Renders 100k points smoothly', false, 0, NULL),
('c1020015-0001-0000-0000-000000000001', 'a1020015-0000-0000-0000-000000000001', '5eb693e9-25af-45cc-91a3-c1e9c903ebcf', 'Deploy search service to production', 'Elasticsearch cluster with index management', 'strategic', 1, 'L', 'done', 'Search latency P99 < 80ms', false, 0, NULL),
('c1020015-0002-0000-0000-000000000001', 'a1020015-0000-0000-0000-000000000001', 'a9fa78aa-b9a2-4428-a0a6-14e8ff5de3e3', 'Complete ticket auto-routing', 'Tune routing accuracy, add fallback rules', 'development', 2, 'M', 'done', '89% accuracy on test data', false, 1, 'c1010015-0003-0000-0000-000000000001'),
('c1020016-0001-0000-0000-000000000001', 'a1020016-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Deploy churn prediction model v2', 'XGBoost model with usage and support features', 'strategic', 1, 'L', 'done', '85% accuracy, deployed to production', false, 0, NULL),
('c1020016-0002-0000-0000-000000000001', 'a1020016-0000-0000-0000-000000000001', '6f622686-0814-483c-8478-7453d1372799', 'Build healthcare market sizing model', 'TAM/SAM/SOM analysis for healthcare vertical', 'strategic', 2, 'M', 'done', 'Healthcare TAM: $2.1B', false, 0, NULL),
('c1020017-0001-0000-0000-000000000001', 'a1020017-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Complete remaining Helm charts', 'Charts for search, analytics, worker services', 'strategic', 1, 'L', 'done', 'All 8 services charted', false, 1, 'c1010017-0002-0000-0000-000000000001'),
('c1020017-0002-0000-0000-000000000001', 'a1020017-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Implement canary deployments', 'Progressive traffic shifting with automated rollback', 'strategic', 2, 'L', 'partial', 'Traffic shifting works, metrics-based rollback WIP', true, 0, NULL),
('c1020018-0001-0000-0000-000000000001', 'a1020018-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Ship new onboarding flow to all users', 'Roll out A/B winner to 100% of traffic', 'strategic', 1, 'M', 'done', 'Completion rate up 18%', false, 0, NULL),
('c1020018-0002-0000-0000-000000000001', 'a1020018-0000-0000-0000-000000000001', 'd501f72f-5962-4464-9bec-cb38f3c8e05c', 'Build in-app changelog with highlights', 'What''s new feed with feature screenshots', 'development', 2, 'M', 'done', NULL, false, 0, NULL),
('c1020019-0001-0000-0000-000000000001', 'a1020019-0000-0000-0000-000000000001', NULL, 'Onboard new senior backend hire', 'Set up access, pair programming, code walkthrough', 'operational', 1, 'M', 'done', 'Started strong, good cultural fit', false, 1, 'c1010019-0003-0000-0000-000000000001'),
('c1020019-0002-0000-0000-000000000001', 'a1020019-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Define SRE on-call rotation', 'PagerDuty setup with escalation policies', 'operational', 2, 'M', 'done', NULL, false, 0, NULL),
('c1020020-0001-0000-0000-000000000001', 'a1020020-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Review enterprise launch readiness', 'Cross-team checklist for enterprise GA', 'strategic', 1, 'M', 'done', 'All teams green', false, 0, NULL),
('c1020020-0002-0000-0000-000000000001', 'a1020020-0000-0000-0000-000000000001', NULL, 'Quarterly engineering all-hands', 'Present wins, roadmap, Q&A', 'operational', 2, 'M', 'done', 'Great engagement', false, 0, NULL);

-- ============================================================
-- WEEK 3: Mar 9, 2026 (RECONCILED)
-- ============================================================

INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at, reconciled_at, reflection_notes) VALUES
('a1030001-0000-0000-0000-000000000001', '7661cd28-27e7-4b23-ae4b-9734e61d37a5', '2026-03-09', 'reconciled', '2026-03-13 09:00:00', '2026-03-13 17:00:00', 'SSO admin panel shipped. LCP under 1.8s!'),
('a1030002-0000-0000-0000-000000000001', '9dfe8edb-dc30-4fef-bcf6-c7c06ff9e292', '2026-03-09', 'reconciled', '2026-03-13 09:00:00', '2026-03-13 17:00:00', 'Tenant isolation done. Rate limiting caught real abuse.'),
('a1030003-0000-0000-0000-000000000001', '15808d51-9fd2-4b74-accf-c1fb2a2134e5', '2026-03-09', 'reconciled', '2026-03-13 09:00:00', '2026-03-13 17:00:00', 'Coverage at 76%. Close to 80% target.'),
('a1030004-0000-0000-0000-000000000001', '986199bd-cd52-4d85-92c9-6b6e1e2ec1f6', '2026-03-09', 'reconciled', '2026-03-13 09:00:00', '2026-03-13 17:00:00', 'NPS widget launching next week.'),
('a1030005-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000020', '2026-03-09', 'reconciled', '2026-03-13 09:00:00', '2026-03-13 17:00:00', 'Audit logging complete. GDPR compliance checked.'),
('a1030006-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000021', '2026-03-09', 'reconciled', '2026-03-13 09:00:00', '2026-03-13 17:00:00', 'Dark mode shipped! Users love it.'),
('a1030007-0000-0000-0000-000000000001', '97508647-3a23-4fbc-b19d-ff6996baa4ea', '2026-03-09', 'reconciled', '2026-03-13 09:00:00', '2026-03-13 17:00:00', 'Acme onboarded. Team hitting stride.'),
('a1030008-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000030', '2026-03-09', 'reconciled', '2026-03-13 09:00:00', '2026-03-13 17:00:00', 'Real-time dashboard live. Data quality improving.'),
('a1030009-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000031', '2026-03-09', 'reconciled', '2026-03-13 09:00:00', '2026-03-13 17:00:00', 'Offline mode complete. App store rating 4.6 now.'),
('a1030010-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000032', '2026-03-09', 'reconciled', '2026-03-13 09:00:00', '2026-03-13 17:00:00', 'Dunning flow live. Zero payment failures this week.'),
('a1030011-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000033', '2026-03-09', 'reconciled', '2026-03-13 09:00:00', '2026-03-13 17:00:00', 'Feature flags shipped. Product team loves the control.'),
('a1030012-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000034', '2026-03-09', 'reconciled', '2026-03-13 09:00:00', '2026-03-13 17:00:00', 'Visual regression testing catching real bugs.'),
('a1030013-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000010', '2026-03-09', 'reconciled', '2026-03-13 09:00:00', '2026-03-13 17:00:00', 'Platform team on track for enterprise GA.'),
('a1030014-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000040', '2026-03-09', 'reconciled', '2026-03-13 09:00:00', '2026-03-13 17:00:00', 'Dashboard v2 in beta. Great internal feedback.'),
('a1030015-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000041', '2026-03-09', 'reconciled', '2026-03-13 09:00:00', '2026-03-13 17:00:00', 'Search relevance tuning paying off.'),
('a1030016-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000042', '2026-03-09', 'reconciled', '2026-03-13 09:00:00', '2026-03-13 17:00:00', 'Churn alerts live. Already saved 2 accounts.'),
('a1030017-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000043', '2026-03-09', 'reconciled', '2026-03-13 09:00:00', '2026-03-13 17:00:00', 'Canary deployments working. Zero-downtime verified.'),
('a1030018-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000044', '2026-03-09', 'reconciled', '2026-03-13 09:00:00', '2026-03-13 17:00:00', 'Engagement up 25% with new features.'),
('a1030019-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011', '2026-03-09', 'reconciled', '2026-03-13 09:00:00', '2026-03-13 17:00:00', 'K8s migration 80% complete. On track for full cutover.'),
('a1030020-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '2026-03-09', 'reconciled', '2026-03-13 09:00:00', '2026-03-13 17:00:00', 'Enterprise pipeline growing. 3 deals in final stage.');

-- Week 3 commits (mix of categories, some without outcomes)
INSERT INTO weekly_commits (id, weekly_plan_id, outcome_id, title, description, chess_category, priority, effort_size, reconciliation_status, reconciliation_notes, carry_forward, carry_forward_count, carried_forward_from_id) VALUES
-- Alex
('c1030001-0001-0000-0000-000000000001', 'a1030001-0000-0000-0000-000000000001', 'd501f72f-5962-4464-9bec-cb38f3c8e05c', 'Ship redesigned empty states', 'New contextual empty states for all pages', 'operational', 1, 'M', 'done', NULL, false, 1, 'c1020001-0003-0000-0000-000000000001'),
('c1030001-0002-0000-0000-000000000001', 'a1030001-0000-0000-0000-000000000001', '79c4fb6f-ef6f-464b-82d7-f4427df09311', 'Build SSO admin configuration panel', 'SAML settings, cert upload, test connection', 'strategic', 2, 'L', 'done', NULL, false, 0, NULL),
('c1030001-0003-0000-0000-000000000001', 'a1030001-0000-0000-0000-000000000001', '9b6edb43-f688-476c-a323-9596e79cfb66', 'Optimize images with blur placeholders', 'Blur-up technique for hero images', 'development', 3, 'M', 'done', 'LCP 2.1s→1.8s', false, 0, NULL),
-- Sarah
('c1030002-0001-0000-0000-000000000001', 'a1030002-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Complete tenant isolation migration', 'Row-level security policies applied', 'strategic', 1, 'L', 'done', 'Zero downtime migration', false, 1, 'c1020002-0002-0000-0000-000000000001'),
('c1030002-0002-0000-0000-000000000001', 'a1030002-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Build Acme Corp tenant provisioning', 'Automated setup for first enterprise customer', 'strategic', 2, 'M', 'done', 'Acme onboarded and verified', false, 0, NULL),
('c1030002-0003-0000-0000-000000000001', 'a1030002-0000-0000-0000-000000000001', NULL, 'Code review backlog cleanup', 'Review and merge 12 pending PRs', 'operational', 3, 'M', 'done', NULL, false, 0, NULL),
-- Mike
('c1030003-0001-0000-0000-000000000001', 'a1030003-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Complete ECS Terraform modules', 'Task definitions, services, ALB config', 'strategic', 1, 'L', 'done', 'Full staging infra in Terraform', false, 1, 'c1020003-0003-0000-0000-000000000001'),
('c1030003-0002-0000-0000-000000000001', 'a1030003-0000-0000-0000-000000000001', '8a0ea4b1-7fb0-4c2b-a765-70f43008a200', 'Increase billing module test coverage', 'Unit and integration tests for subscriptions', 'development', 2, 'L', 'done', 'Billing at 88% coverage', false, 0, NULL),
('c1030003-0003-0000-0000-000000000001', 'a1030003-0000-0000-0000-000000000001', '8a0ea4b1-7fb0-4c2b-a765-70f43008a200', 'Write SSO load test scenarios', '500 concurrent SSO logins', 'development', 3, 'M', 'partial', 'Scripts written, need prod-like data', true, 0, NULL),
-- Lisa
('c1030004-0001-0000-0000-000000000001', 'a1030004-0000-0000-0000-000000000001', 'd501f72f-5962-4464-9bec-cb38f3c8e05c', 'Ship in-app NPS widget', 'Trigger timing, dismiss cooldown, analytics', 'development', 1, 'M', 'done', 'First batch: NPS 42', false, 1, 'c1020004-0003-0000-0000-000000000001'),
('c1030004-0002-0000-0000-000000000001', 'a1030004-0000-0000-0000-000000000001', '8ab01b8d-1502-4a48-a3d8-a9766a096541', 'Build education pilot onboarding flow', 'Custom wizard for school district admins', 'strategic', 2, 'L', 'partial', '3 of 5 screens done', true, 0, NULL),
('c1030004-0003-0000-0000-000000000001', 'a1030004-0000-0000-0000-000000000001', '5eb693e9-25af-45cc-91a3-c1e9c903ebcf', 'Implement canned response shortcuts', 'Keyboard shortcuts for common responses', 'operational', 3, 'M', 'done', 'Handling time down 20%', false, 0, NULL),
-- Ryan
('c1030005-0001-0000-0000-000000000001', 'a1030005-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Build enterprise audit logging', 'Immutable audit trail for admin actions', 'strategic', 1, 'L', 'done', 'Queryable via API and CSV export', false, 0, NULL),
('c1030005-0002-0000-0000-000000000001', 'a1030005-0000-0000-0000-000000000001', NULL, 'Update API documentation', 'Add 15 new endpoints to OpenAPI spec', 'operational', 2, 'M', 'done', NULL, false, 0, NULL),
-- Emma
('c1030006-0001-0000-0000-000000000001', 'a1030006-0000-0000-0000-000000000001', '9b6edb43-f688-476c-a323-9596e79cfb66', 'Complete dark mode rollout', 'Theme third-party components', 'development', 1, 'L', 'done', 'Full dark mode support', false, 1, 'c1020006-0003-0000-0000-000000000001'),
('c1030006-0002-0000-0000-000000000001', 'a1030006-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Design and build empty state illustrations', '8 custom illustrations for key empty states', 'development', 2, 'L', 'done', NULL, false, 0, NULL),
-- Jordan
('c1030007-0001-0000-0000-000000000001', 'a1030007-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Run Acme onboarding kickoff', 'Technical deep-dive with Acme IT team', 'strategic', 1, 'M', 'done', 'Great session', false, 0, NULL),
('c1030007-0002-0000-0000-000000000001', 'a1030007-0000-0000-0000-000000000001', '8ab01b8d-1502-4a48-a3d8-a9766a096541', 'Secure education pilot marketing budget', '$15K for outreach to 10 school districts', 'strategic', 2, 'L', 'done', 'Approved with Q2 ROI condition', false, 0, NULL),
-- Priya's team week 3
('c1030008-0001-0000-0000-000000000001', 'a1030008-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Complete real-time dashboard alerting', 'Threshold-based alerts with Slack integration', 'strategic', 1, 'M', 'done', 'Alerts firing correctly', false, 1, 'c1020008-0002-0000-0000-000000000001'),
('c1030008-0002-0000-0000-000000000001', 'a1030008-0000-0000-0000-000000000001', '6f622686-0814-483c-8478-7453d1372799', 'Build cohort analysis pipeline', 'Weekly/monthly cohort retention analysis', 'strategic', 2, 'L', 'done', NULL, false, 0, NULL),
('c1030009-0001-0000-0000-000000000001', 'a1030009-0000-0000-0000-000000000001', '9b6edb43-f688-476c-a323-9596e79cfb66', 'Complete mobile offline sync engine', 'Bi-directional sync with conflict resolution', 'development', 1, 'L', 'done', 'Sync working reliably', false, 1, 'c1020009-0002-0000-0000-000000000001'),
('c1030009-0002-0000-0000-000000000001', 'a1030009-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Add app store screenshot automation', 'Auto-generate localized screenshots for 8 languages', 'operational', 2, 'M', 'done', NULL, false, 0, NULL),
('c1030010-0001-0000-0000-000000000001', 'a1030010-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Complete dunning notification emails', 'Payment failure, grace period, suspension notices', 'strategic', 1, 'M', 'done', 'All 4 email templates live', false, 1, 'c1020010-0002-0000-0000-000000000001'),
('c1030010-0002-0000-0000-000000000001', 'a1030010-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Build subscription upgrade/downgrade flow', 'Prorated billing with credit calculation', 'strategic', 2, 'L', 'partial', 'Upgrade works, downgrade prorating WIP', true, 0, NULL),
('c1030011-0001-0000-0000-000000000001', 'a1030011-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Build feature usage analytics component', 'Reusable React component for feature tracking', 'development', 1, 'M', 'done', NULL, false, 0, NULL),
('c1030011-0002-0000-0000-000000000001', 'a1030011-0000-0000-0000-000000000001', 'd501f72f-5962-4464-9bec-cb38f3c8e05c', 'Implement keyboard shortcuts system', 'Cmd+K search, ? help overlay', 'development', 2, 'L', 'done', 'Users discovering features faster', false, 0, NULL),
('c1030012-0001-0000-0000-000000000001', 'a1030012-0000-0000-0000-000000000001', 'cfce8c2f-2eb2-421f-b159-58b9b87c5e03', 'Build visual regression test suite', 'Playwright screenshots for 30 key pages', 'development', 1, 'L', 'done', 'Caught 3 regressions already', false, 0, NULL),
('c1030012-0002-0000-0000-000000000001', 'a1030012-0000-0000-0000-000000000001', '8a0ea4b1-7fb0-4c2b-a765-70f43008a200', 'Write API contract tests', 'Consumer-driven contract tests for 5 services', 'development', 2, 'M', 'done', NULL, false, 0, NULL),
('c1030013-0001-0000-0000-000000000001', 'a1030013-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Prepare enterprise GA checklist', 'Cross-team readiness assessment', 'strategic', 1, 'M', 'done', 'All teams ready', false, 0, NULL),
('c1030013-0002-0000-0000-000000000001', 'a1030013-0000-0000-0000-000000000001', NULL, 'Interview candidates for mobile lead', '4 final-round interviews', 'operational', 2, 'M', 'done', NULL, false, 0, NULL),
-- Marcus team week 3
('c1030014-0001-0000-0000-000000000001', 'a1030014-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Launch analytics dashboard v2 beta', 'Open beta for all internal users', 'strategic', 1, 'L', 'done', 'Great feedback from sales team', false, 0, NULL),
('c1030014-0002-0000-0000-000000000001', 'a1030014-0000-0000-0000-000000000001', NULL, 'Fix dashboard timezone handling', 'Charts showing wrong dates for non-US timezones', 'operational', 2, 'M', 'done', NULL, false, 0, NULL),
('c1030015-0001-0000-0000-000000000001', 'a1030015-0000-0000-0000-000000000001', '5eb693e9-25af-45cc-91a3-c1e9c903ebcf', 'Build search suggestions/autocomplete', 'Type-ahead with recent searches and popular queries', 'development', 1, 'M', 'done', '3x faster ticket finding', false, 0, NULL),
('c1030015-0002-0000-0000-000000000001', 'a1030015-0000-0000-0000-000000000001', 'a9fa78aa-b9a2-4428-a0a6-14e8ff5de3e3', 'Build escalation rules for SLA breaches', 'Auto-escalate tickets nearing SLA deadline', 'development', 2, 'L', 'done', NULL, false, 0, NULL),
('c1030016-0001-0000-0000-000000000001', 'a1030016-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Build churn risk alert system', 'Automated alerts when accounts show churn signals', 'strategic', 1, 'L', 'done', 'Saved 2 accounts in first week', false, 0, NULL),
('c1030016-0002-0000-0000-000000000001', 'a1030016-0000-0000-0000-000000000001', NULL, 'Train customer success team on data tools', '2hr workshop on Looker and dashboards', 'operational', 2, 'S', 'done', NULL, false, 0, NULL),
('c1030017-0001-0000-0000-000000000001', 'a1030017-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Complete canary deployment automation', 'Metrics-based rollback with Prometheus', 'strategic', 1, 'L', 'done', 'Zero-downtime verified', false, 1, 'c1020017-0002-0000-0000-000000000001'),
('c1030017-0002-0000-0000-000000000001', 'a1030017-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Implement log aggregation with Loki', 'Centralized logging across K8s cluster', 'operational', 2, 'L', 'partial', 'Loki deployed, Grafana dashboards WIP', true, 0, NULL),
('c1030018-0001-0000-0000-000000000001', 'a1030018-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Build user engagement scoring system', 'Score users by activity, feature usage, recency', 'strategic', 1, 'L', 'done', 'Scores correlating well with retention', false, 0, NULL),
('c1030018-0002-0000-0000-000000000001', 'a1030018-0000-0000-0000-000000000001', 'd501f72f-5962-4464-9bec-cb38f3c8e05c', 'Implement satisfaction survey after support', 'CSAT survey 24hrs after ticket resolution', 'operational', 2, 'M', 'done', 'First week: 4.2/5.0', false, 0, NULL),
('c1030019-0001-0000-0000-000000000001', 'a1030019-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Plan production K8s cutover sequence', 'Service-by-service migration plan with rollback', 'strategic', 1, 'L', 'done', 'Plan approved by all stakeholders', false, 0, NULL),
('c1030019-0002-0000-0000-000000000001', 'a1030019-0000-0000-0000-000000000001', NULL, 'Conduct team skill assessment', 'Identify training needs across team', 'operational', 2, 'M', 'done', NULL, false, 0, NULL),
('c1030020-0001-0000-0000-000000000001', 'a1030020-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Present Q1 enterprise pipeline to board', '3 deals in final stage, revenue projections', 'strategic', 1, 'L', 'done', 'Board approved sales hiring', false, 0, NULL),
('c1030020-0002-0000-0000-000000000001', 'a1030020-0000-0000-0000-000000000001', '6f622686-0814-483c-8478-7453d1372799', 'Approve healthcare market evaluation', 'Greenlight research phase for healthcare vertical', 'strategic', 2, 'M', 'done', NULL, false, 0, NULL);

-- ============================================================
-- WEEK 4: Mar 16, 2026 (RECONCILED)
-- ============================================================

INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at, reconciled_at, reflection_notes) VALUES
('a1040001-0000-0000-0000-000000000001', '7661cd28-27e7-4b23-ae4b-9734e61d37a5', '2026-03-16', 'reconciled', '2026-03-20 09:00:00', '2026-03-20 17:00:00', 'SSO feature complete! Page load target hit.'),
('a1040002-0000-0000-0000-000000000001', '9dfe8edb-dc30-4fef-bcf6-c7c06ff9e292', '2026-03-16', 'reconciled', '2026-03-20 09:00:00', '2026-03-20 17:00:00', 'Acme live on enterprise. Blue-green deploy needs more work.'),
('a1040003-0000-0000-0000-000000000001', '15808d51-9fd2-4b74-accf-c1fb2a2134e5', '2026-03-16', 'reconciled', '2026-03-20 09:00:00', '2026-03-20 17:00:00', 'Hit 80% coverage! Load tests revealed bottleneck.'),
('a1040004-0000-0000-0000-000000000001', '986199bd-cd52-4d85-92c9-6b6e1e2ec1f6', '2026-03-16', 'reconciled', '2026-03-20 09:00:00', '2026-03-20 17:00:00', 'First pilot school live! Education flow complete.'),
('a1040005-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000020', '2026-03-16', 'reconciled', '2026-03-20 09:00:00', '2026-03-20 17:00:00', 'SCIM provisioning API nearly done. Good progress.'),
('a1040006-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000021', '2026-03-16', 'reconciled', '2026-03-20 09:00:00', '2026-03-20 17:00:00', 'Design system v2 launched internally. Great adoption.'),
('a1040007-0000-0000-0000-000000000001', '97508647-3a23-4fbc-b19d-ff6996baa4ea', '2026-03-16', 'reconciled', '2026-03-20 09:00:00', '2026-03-20 17:00:00', 'SSO launched, enterprise customer live, pilot school. Huge week.'),
('a1040008-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000030', '2026-03-16', 'reconciled', '2026-03-20 09:00:00', '2026-03-20 17:00:00', 'Data pipeline reliability at 99.99%. Warehouse costs optimized.'),
('a1040009-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000031', '2026-03-16', 'reconciled', '2026-03-20 09:00:00', '2026-03-20 17:00:00', 'Widget SDK v1 shipped. Partner interest high.'),
('a1040010-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000032', '2026-03-16', 'reconciled', '2026-03-20 09:00:00', '2026-03-20 17:00:00', 'Subscription management solid. Multi-currency next.'),
('a1040011-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000033', '2026-03-16', 'reconciled', '2026-03-20 09:00:00', '2026-03-20 17:00:00', 'Email builder shipped. Marketing team thrilled.'),
('a1040012-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000034', '2026-03-16', 'reconciled', '2026-03-20 09:00:00', '2026-03-20 17:00:00', 'Performance test framework stable. Catching regressions.'),
('a1040013-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000010', '2026-03-16', 'reconciled', '2026-03-20 09:00:00', '2026-03-20 17:00:00', 'Enterprise GA successful. Team celebrating.'),
('a1040014-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000040', '2026-03-16', 'reconciled', '2026-03-20 09:00:00', '2026-03-20 17:00:00', 'Dashboard v2 GA. Export feature popular.'),
('a1040015-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000041', '2026-03-16', 'reconciled', '2026-03-20 09:00:00', '2026-03-20 17:00:00', 'Notification system rebuilt. Real-time delivery.'),
('a1040016-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000042', '2026-03-16', 'reconciled', '2026-03-20 09:00:00', '2026-03-20 17:00:00', 'Recommendation engine v1 live. Early results promising.'),
('a1040017-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000043', '2026-03-16', 'reconciled', '2026-03-20 09:00:00', '2026-03-20 17:00:00', 'Production K8s cutover complete. 99.99% uptime.'),
('a1040018-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000044', '2026-03-16', 'reconciled', '2026-03-20 09:00:00', '2026-03-20 17:00:00', 'Referral program driving 12% of new signups.'),
('a1040019-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011', '2026-03-16', 'reconciled', '2026-03-20 09:00:00', '2026-03-20 17:00:00', 'K8s cutover success. Costs down 30%.'),
('a1040020-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '2026-03-16', 'reconciled', '2026-03-20 09:00:00', '2026-03-20 17:00:00', 'Biggest week ever. SSO, enterprise, education all shipping.');

-- Week 4 commits
INSERT INTO weekly_commits (id, weekly_plan_id, outcome_id, title, description, chess_category, priority, effort_size, reconciliation_status, reconciliation_notes, carry_forward, carry_forward_count, carried_forward_from_id) VALUES
-- Alex
('c1040001-0001-0000-0000-000000000001', 'a1040001-0000-0000-0000-000000000001', '79c4fb6f-ef6f-464b-82d7-f4427df09311', 'SSO end-to-end QA and bug fixes', 'Fix 8 bugs found during QA', 'strategic', 1, 'L', 'done', 'SSO ready for GA', false, 0, NULL),
('c1040001-0002-0000-0000-000000000001', 'a1040001-0000-0000-0000-000000000001', '9b6edb43-f688-476c-a323-9596e79cfb66', 'Implement service worker for offline shell', 'Cache app shell for instant repeat loads', 'development', 2, 'L', 'done', 'Repeat load under 500ms', false, 0, NULL),
('c1040001-0003-0000-0000-000000000001', 'a1040001-0000-0000-0000-000000000001', 'd501f72f-5962-4464-9bec-cb38f3c8e05c', 'Fix color contrast accessibility issues', '12 elements with insufficient contrast', 'operational', 3, 'S', 'done', 'All WCAG AA compliant', false, 0, NULL),
-- Sarah
('c1040002-0001-0000-0000-000000000001', 'a1040002-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Migrate Acme to production enterprise tier', 'Production cutover, DNS, SSL, verification', 'strategic', 1, 'M', 'done', 'Acme live, zero issues', false, 0, NULL),
('c1040002-0002-0000-0000-000000000001', 'a1040002-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Implement blue-green deployment strategy', 'Zero-downtime deploys with health check rollback', 'development', 2, 'L', 'partial', 'Works for API, DB migrations need work', true, 0, NULL),
('c1040002-0003-0000-0000-000000000001', 'a1040002-0000-0000-0000-000000000001', '8a0ea4b1-7fb0-4c2b-a765-70f43008a200', 'Security audit on tenant isolation', 'Manual review of tenant-scoped queries', 'operational', 3, 'M', 'done', 'Found and fixed 2 missing checks', false, 0, NULL),
-- Mike
('c1040003-0001-0000-0000-000000000001', 'a1040003-0000-0000-0000-000000000001', '8a0ea4b1-7fb0-4c2b-a765-70f43008a200', 'Run SSO load tests', '500-user concurrent load test', 'development', 1, 'L', 'done', 'P99 latency 2.3s under load', false, 1, 'c1030003-0003-0000-0000-000000000001'),
('c1040003-0002-0000-0000-000000000001', 'a1040003-0000-0000-0000-000000000001', '8a0ea4b1-7fb0-4c2b-a765-70f43008a200', 'Add weekly planning module tests', 'Plan creation, locking, reconciliation', 'development', 2, 'M', 'done', 'Overall coverage 81%', false, 0, NULL),
('c1040003-0003-0000-0000-000000000001', 'a1040003-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Set up production Terraform', 'Adapt staging Terraform for production HA', 'strategic', 3, 'L', 'done', 'Prod infra provisioned', false, 0, NULL),
-- Lisa (carries forward education onboarding - now count=1)
('c1040004-0001-0000-0000-000000000001', 'a1040004-0000-0000-0000-000000000001', '8ab01b8d-1502-4a48-a3d8-a9766a096541', 'Complete education onboarding flow', 'Finish remaining 2 screens', 'strategic', 1, 'M', 'done', 'Full flow working E2E', false, 1, 'c1030004-0002-0000-0000-000000000001'),
('c1040004-0002-0000-0000-000000000001', 'a1040004-0000-0000-0000-000000000001', '8ab01b8d-1502-4a48-a3d8-a9766a096541', 'Onboard Lincoln Elementary', 'Hands-on setup with IT coordinator', 'strategic', 2, 'M', 'done', 'Live! 3 teachers using it', false, 0, NULL),
('c1040004-0003-0000-0000-000000000001', 'a1040004-0000-0000-0000-000000000001', '5eb693e9-25af-45cc-91a3-c1e9c903ebcf', 'Build knowledge base search', 'Full-text search across help articles', 'development', 3, 'L', 'partial', 'Search works, need to index 200+ articles', true, 0, NULL),
-- Ryan
('c1040005-0001-0000-0000-000000000001', 'a1040005-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Build SCIM user provisioning endpoint', 'Automatic user sync via SCIM 2.0', 'strategic', 1, 'L', 'partial', 'Create/update working, deprovisioning WIP', true, 0, NULL),
('c1040005-0002-0000-0000-000000000001', 'a1040005-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Add structured logging with correlation IDs', 'Request-scoped IDs for distributed tracing', 'operational', 2, 'M', 'done', NULL, false, 0, NULL),
-- Emma
('c1040006-0001-0000-0000-000000000001', 'a1040006-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Launch design system v2', 'Updated components with better accessibility', 'development', 1, 'L', 'done', 'Adopted by all frontend engineers', false, 0, NULL),
('c1040006-0002-0000-0000-000000000001', 'a1040006-0000-0000-0000-000000000001', 'd501f72f-5962-4464-9bec-cb38f3c8e05c', 'Build email template builder', 'WYSIWYG editor for transactional emails', 'development', 2, 'L', 'partial', 'Editor works, preview rendering WIP', true, 0, NULL),
-- Jordan
('c1040007-0001-0000-0000-000000000001', 'a1040007-0000-0000-0000-000000000001', '79c4fb6f-ef6f-464b-82d7-f4427df09311', 'Coordinate SSO GA launch', 'Align marketing, docs, support, engineering', 'strategic', 1, 'L', 'done', 'Launch went smoothly', false, 0, NULL),
('c1040007-0002-0000-0000-000000000001', 'a1040007-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Present Q1 enterprise metrics', 'Revenue impact, pipeline, feedback', 'strategic', 2, 'M', 'done', 'Leadership impressed', false, 0, NULL),
('c1040007-0003-0000-0000-000000000001', 'a1040007-0000-0000-0000-000000000001', '8ab01b8d-1502-4a48-a3d8-a9766a096541', 'Review education pilot metrics', 'Lincoln Elementary usage data', 'strategic', 3, 'M', 'done', 'Engagement higher than expected', false, 0, NULL),
-- Priya team week 4
('c1040008-0001-0000-0000-000000000001', 'a1040008-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Build executive analytics dashboard', 'C-suite dashboard with KPIs and trends', 'strategic', 1, 'L', 'done', 'CEO using it daily', false, 0, NULL),
('c1040008-0002-0000-0000-000000000001', 'a1040008-0000-0000-0000-000000000001', NULL, 'Optimize BigQuery costs', 'Partition tables, expire old data, fix expensive queries', 'operational', 2, 'M', 'done', 'Monthly cost down 40%', false, 0, NULL),
('c1040009-0001-0000-0000-000000000001', 'a1040009-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Ship mobile widget SDK v1', 'Embeddable widgets for partner apps', 'strategic', 1, 'L', 'done', '3 partners interested', false, 0, NULL),
('c1040009-0002-0000-0000-000000000001', 'a1040009-0000-0000-0000-000000000001', '9b6edb43-f688-476c-a323-9596e79cfb66', 'Implement mobile image caching', 'Smart cache with size limits and LRU eviction', 'development', 2, 'M', 'done', NULL, false, 0, NULL),
('c1040010-0001-0000-0000-000000000001', 'a1040010-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Complete subscription downgrade prorating', 'Credit calculation for mid-cycle downgrades', 'strategic', 1, 'L', 'done', 'All billing flows complete', false, 1, 'c1030010-0002-0000-0000-000000000001'),
('c1040010-0002-0000-0000-000000000001', 'a1040010-0000-0000-0000-000000000001', NULL, 'Document billing API for partners', 'OpenAPI spec with usage examples', 'operational', 2, 'M', 'done', NULL, false, 0, NULL),
('c1040011-0001-0000-0000-000000000001', 'a1040011-0000-0000-0000-000000000001', 'd501f72f-5962-4464-9bec-cb38f3c8e05c', 'Build email template builder preview', 'Live preview rendering for all email clients', 'development', 1, 'L', 'done', 'Marketing team thrilled', false, 0, NULL),
('c1040011-0002-0000-0000-000000000001', 'a1040011-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Implement A/B test framework for emails', 'Subject line and content variant testing', 'development', 2, 'M', 'partial', 'Framework built, reporting WIP', true, 0, NULL),
('c1040012-0001-0000-0000-000000000001', 'a1040012-0000-0000-0000-000000000001', 'cfce8c2f-2eb2-421f-b159-58b9b87c5e03', 'Build performance benchmarking suite', 'Automated perf tests for critical paths', 'development', 1, 'L', 'done', 'Running nightly, catching regressions', false, 0, NULL),
('c1040012-0002-0000-0000-000000000001', 'a1040012-0000-0000-0000-000000000001', '8a0ea4b1-7fb0-4c2b-a765-70f43008a200', 'Increase E2E test coverage to enterprise features', 'SSO, tenant isolation, audit logging tests', 'development', 2, 'L', 'done', 'Enterprise features 90% covered', false, 0, NULL),
('c1040013-0001-0000-0000-000000000001', 'a1040013-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Enterprise GA launch coordination', 'Press release, blog, customer communications', 'strategic', 1, 'L', 'done', 'Smooth launch', false, 0, NULL),
('c1040013-0002-0000-0000-000000000001', 'a1040013-0000-0000-0000-000000000001', NULL, 'Q2 roadmap planning session', 'Prioritize next quarter features', 'operational', 2, 'M', 'done', NULL, false, 0, NULL),
-- Marcus team week 4
('c1040014-0001-0000-0000-000000000001', 'a1040014-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Ship analytics dashboard v2 GA', 'Public launch with export and sharing', 'strategic', 1, 'L', 'done', 'Export feature most popular', false, 0, NULL),
('c1040014-0002-0000-0000-000000000001', 'a1040014-0000-0000-0000-000000000001', NULL, 'Write dashboard v2 documentation', 'User guide with examples and tutorials', 'operational', 2, 'M', 'done', NULL, false, 0, NULL),
('c1040015-0001-0000-0000-000000000001', 'a1040015-0000-0000-0000-000000000001', '5eb693e9-25af-45cc-91a3-c1e9c903ebcf', 'Build notification service with WebSockets', 'Real-time notifications without polling', 'strategic', 1, 'L', 'done', 'Real-time delivery working', false, 0, NULL),
('c1040015-0002-0000-0000-000000000001', 'a1040015-0000-0000-0000-000000000001', 'a9fa78aa-b9a2-4428-a0a6-14e8ff5de3e3', 'Implement SLA reporting dashboard', 'Weekly/monthly SLA compliance reports', 'operational', 2, 'M', 'done', NULL, false, 0, NULL),
('c1040016-0001-0000-0000-000000000001', 'a1040016-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Build recommendation engine v1', 'Content recommendations based on user behavior', 'strategic', 1, 'L', 'done', 'CTR 8% on recommended content', false, 0, NULL),
('c1040016-0002-0000-0000-000000000001', 'a1040016-0000-0000-0000-000000000001', '6f622686-0814-483c-8478-7453d1372799', 'Healthcare compliance requirements analysis', 'HIPAA, SOC2 requirements for healthcare entry', 'strategic', 2, 'M', 'done', 'Requirements documented', false, 0, NULL),
('c1040017-0001-0000-0000-000000000001', 'a1040017-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Complete production K8s cutover', 'Final service migrations and DNS cutover', 'strategic', 1, 'L', 'done', '99.99% uptime maintained', false, 0, NULL),
('c1040017-0002-0000-0000-000000000001', 'a1040017-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Complete Grafana logging dashboards', 'Finish Loki+Grafana log exploration', 'operational', 2, 'M', 'done', 'All services searchable', false, 1, 'c1030017-0002-0000-0000-000000000001'),
('c1040018-0001-0000-0000-000000000001', 'a1040018-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Build referral program', 'Invite friends with tracking and rewards', 'strategic', 1, 'L', 'done', '12% of new signups from referrals', false, 0, NULL),
('c1040018-0002-0000-0000-000000000001', 'a1040018-0000-0000-0000-000000000001', 'd501f72f-5962-4464-9bec-cb38f3c8e05c', 'Implement NPS follow-up workflow', 'Auto-reply to detractors, thank promoters', 'operational', 2, 'M', 'done', NULL, false, 0, NULL),
('c1040019-0001-0000-0000-000000000001', 'a1040019-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Post-cutover infrastructure optimization', 'Right-size K8s nodes, optimize resource requests', 'operational', 1, 'L', 'done', 'Infra costs down 30%', false, 0, NULL),
('c1040019-0002-0000-0000-000000000001', 'a1040019-0000-0000-0000-000000000001', NULL, 'Write runbook for K8s operations', 'Incident response, scaling, troubleshooting guides', 'operational', 2, 'M', 'done', NULL, false, 0, NULL),
('c1040020-0001-0000-0000-000000000001', 'a1040020-0000-0000-0000-000000000001', '79c4fb6f-ef6f-464b-82d7-f4427df09311', 'SSO launch communications', 'Customer announcement, blog post, docs', 'strategic', 1, 'M', 'done', 'Blog got 5K views', false, 0, NULL),
('c1040020-0002-0000-0000-000000000001', 'a1040020-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Q1 enterprise revenue review', 'ARR impact and pipeline analysis', 'strategic', 2, 'M', 'done', 'ARR up 35% QoQ', false, 0, NULL);

-- ============================================================
-- WEEK 5: Mar 23, 2026 (CURRENT - MIXED STATUSES)
-- ============================================================

-- Jordan's team: alex=locked, sarah=draft, mike=reconciling, lisa=draft, ryan=locked, emma=draft
INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at) VALUES
('a1050001-0000-0000-0000-000000000001', '7661cd28-27e7-4b23-ae4b-9734e61d37a5', '2026-03-23', 'locked', '2026-03-27 09:00:00'),
('a1050002-0000-0000-0000-000000000001', '9dfe8edb-dc30-4fef-bcf6-c7c06ff9e292', '2026-03-23', 'draft', NULL),
('a1050003-0000-0000-0000-000000000001', '15808d51-9fd2-4b74-accf-c1fb2a2134e5', '2026-03-23', 'reconciling', '2026-03-26 09:00:00'),
('a1050004-0000-0000-0000-000000000001', '986199bd-cd52-4d85-92c9-6b6e1e2ec1f6', '2026-03-23', 'draft', NULL),
('a1050005-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000020', '2026-03-23', 'locked', '2026-03-27 09:00:00'),
('a1050006-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000021', '2026-03-23', 'draft', NULL),
('a1050007-0000-0000-0000-000000000001', '97508647-3a23-4fbc-b19d-ff6996baa4ea', '2026-03-23', 'draft', NULL);

-- Priya's team: david=locked, nina=draft, sam=reconciling, olivia=locked, jake=draft
INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at) VALUES
('a1050008-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000030', '2026-03-23', 'locked', '2026-03-27 09:00:00'),
('a1050009-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000031', '2026-03-23', 'draft', NULL),
('a1050010-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000032', '2026-03-23', 'reconciling', '2026-03-26 09:00:00'),
('a1050011-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000033', '2026-03-23', 'locked', '2026-03-27 09:00:00'),
('a1050012-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000034', '2026-03-23', 'draft', NULL),
('a1050013-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000010', '2026-03-23', 'draft', NULL);

-- Marcus's team: chloe=locked, ethan=draft, maya=locked, liam=reconciling, zoe=draft
INSERT INTO weekly_plans (id, user_id, week_start_date, status, locked_at) VALUES
('a1050014-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000040', '2026-03-23', 'locked', '2026-03-27 09:00:00'),
('a1050015-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000041', '2026-03-23', 'draft', NULL),
('a1050016-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000042', '2026-03-23', 'locked', '2026-03-26 09:00:00'),
('a1050017-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000043', '2026-03-23', 'reconciling', '2026-03-25 09:00:00'),
('a1050018-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000044', '2026-03-23', 'draft', NULL),
('a1050019-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011', '2026-03-23', 'locked', '2026-03-27 09:00:00'),
('a1050020-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '2026-03-23', 'draft', NULL);

-- Week 5 commits - draft/locked have no reconciliation_status, reconciling have some filled in
INSERT INTO weekly_commits (id, weekly_plan_id, outcome_id, title, description, chess_category, priority, effort_size, reconciliation_status, reconciliation_notes, carry_forward, carry_forward_count, carried_forward_from_id) VALUES
-- Alex (locked - no recon status)
('c1050001-0001-0000-0000-000000000001', 'a1050001-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Build enterprise admin dashboard', 'Tenant management, user provisioning, analytics', 'strategic', 1, 'L', NULL, NULL, false, 0, NULL),
('c1050001-0002-0000-0000-000000000001', 'a1050001-0000-0000-0000-000000000001', '9b6edb43-f688-476c-a323-9596e79cfb66', 'Implement skeleton loading screens', 'Content-aware skeleton placeholders', 'development', 2, 'M', NULL, NULL, false, 0, NULL),
('c1050001-0003-0000-0000-000000000001', 'a1050001-0000-0000-0000-000000000001', NULL, 'Fix flaky Cypress test in SSO flow', 'Intermittent timeout on redirect', 'operational', 3, 'S', NULL, NULL, false, 0, NULL),
-- Sarah (draft)
('c1050002-0001-0000-0000-000000000001', 'a1050002-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Complete blue-green DB migrations', 'Backward-compatible migration strategy', 'development', 1, 'L', NULL, NULL, false, 1, 'c1040002-0002-0000-0000-000000000001'),
('c1050002-0002-0000-0000-000000000001', 'a1050002-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Build SCIM deprovisioning', 'Handle user deactivation from IdP', 'strategic', 2, 'M', NULL, NULL, false, 0, NULL),
('c1050002-0003-0000-0000-000000000001', 'a1050002-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Onboard TechFlow Inc', 'Second enterprise customer setup', 'strategic', 3, 'M', NULL, NULL, false, 0, NULL),
('c1050002-0004-0000-0000-000000000001', 'a1050002-0000-0000-0000-000000000001', NULL, 'Fix slow query in analytics endpoint', 'Timeout on large date ranges', 'operational', 4, 'S', NULL, NULL, false, 0, NULL),
-- Mike (reconciling - some statuses filled)
('c1050003-0001-0000-0000-000000000001', 'a1050003-0000-0000-0000-000000000001', '8a0ea4b1-7fb0-4c2b-a765-70f43008a200', 'Fix SSO cert validation bottleneck', 'Cache cert results, reduce P99', 'development', 1, 'L', 'done', 'P99 down to 400ms', false, 0, NULL),
('c1050003-0002-0000-0000-000000000001', 'a1050003-0000-0000-0000-000000000001', 'cfce8c2f-2eb2-421f-b159-58b9b87c5e03', 'Build enterprise regression test suite', 'Nightly SSO, isolation, audit tests', 'development', 2, 'L', 'done', NULL, false, 0, NULL),
('c1050003-0003-0000-0000-000000000001', 'a1050003-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Set up PagerDuty integration', 'Alert rules for error rate and latency', 'strategic', 3, 'M', 'partial', 'Alert rules set, runbook WIP', true, 0, NULL),
('c1050003-0004-0000-0000-000000000001', 'a1050003-0000-0000-0000-000000000001', NULL, 'Fix 3 flaky webhook tests', 'Intermittent failures in delivery tests', 'operational', 4, 'S', 'not_done', 'Deprioritized for cert fix', false, 0, NULL),
-- Lisa (draft)
('c1050004-0001-0000-0000-000000000001', 'a1050004-0000-0000-0000-000000000001', '5eb693e9-25af-45cc-91a3-c1e9c903ebcf', 'Complete KB article indexing', 'Index 200+ help articles', 'operational', 1, 'M', NULL, NULL, false, 1, 'c1040004-0003-0000-0000-000000000001'),
('c1050004-0002-0000-0000-000000000001', 'a1050004-0000-0000-0000-000000000001', '8ab01b8d-1502-4a48-a3d8-a9766a096541', 'Onboard 2 more pilot schools', 'Westfield and Parkview setup', 'strategic', 2, 'L', NULL, NULL, false, 0, NULL),
('c1050004-0003-0000-0000-000000000001', 'a1050004-0000-0000-0000-000000000001', 'd501f72f-5962-4464-9bec-cb38f3c8e05c', 'Analyze NPS detractor feedback', 'Deep dive into 15 responses', 'strategic', 3, 'M', NULL, NULL, false, 0, NULL),
-- Ryan (locked)
('c1050005-0001-0000-0000-000000000001', 'a1050005-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Complete SCIM provisioning', 'Add deprovisioning and group sync', 'strategic', 1, 'L', NULL, NULL, false, 1, 'c1040005-0001-0000-0000-000000000001'),
('c1050005-0002-0000-0000-000000000001', 'a1050005-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Implement request rate limiting dashboard', 'Real-time view of rate limit hits per tenant', 'operational', 2, 'M', NULL, NULL, false, 0, NULL),
('c1050005-0003-0000-0000-000000000001', 'a1050005-0000-0000-0000-000000000001', NULL, 'Fix webhook signature verification bug', 'HMAC comparison fails on certain payloads', 'operational', 3, 'S', NULL, NULL, false, 0, NULL),
-- Emma (draft)
('c1050006-0001-0000-0000-000000000001', 'a1050006-0000-0000-0000-000000000001', 'd501f72f-5962-4464-9bec-cb38f3c8e05c', 'Complete email template preview', 'Preview rendering for Outlook, Gmail, Apple Mail', 'development', 1, 'L', NULL, NULL, false, 1, 'c1040006-0002-0000-0000-000000000001'),
('c1050006-0002-0000-0000-000000000001', 'a1050006-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Build interactive product walkthrough', 'Guided tour for top 5 features', 'strategic', 2, 'L', NULL, NULL, false, 0, NULL),
('c1050006-0003-0000-0000-000000000001', 'a1050006-0000-0000-0000-000000000001', NULL, 'Update brand assets for Q2 campaign', 'New icons, illustrations, color palette refresh', 'operational', 3, 'M', NULL, NULL, false, 0, NULL),
-- Jordan (draft)
('c1050007-0001-0000-0000-000000000001', 'a1050007-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Close TechFlow enterprise deal', 'Final contract and signing', 'strategic', 1, 'L', NULL, NULL, false, 0, NULL),
('c1050007-0002-0000-0000-000000000001', 'a1050007-0000-0000-0000-000000000001', '8ab01b8d-1502-4a48-a3d8-a9766a096541', 'Plan education pilot expansion', 'Strategy for next 3 schools', 'strategic', 2, 'M', NULL, NULL, false, 0, NULL),
('c1050007-0003-0000-0000-000000000001', 'a1050007-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Prepare Q1 team retrospective', 'Compile achievements and learnings', 'operational', 3, 'M', NULL, NULL, false, 0, NULL),
('c1050007-0004-0000-0000-000000000001', 'a1050007-0000-0000-0000-000000000001', '6f622686-0814-483c-8478-7453d1372799', 'Evaluate healthcare vertical', 'HIPAA compliance requirements research', 'strategic', 4, 'M', NULL, NULL, false, 0, NULL),
-- David (locked)
('c1050008-0001-0000-0000-000000000001', 'a1050008-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Build ML feature store', 'Centralized feature computation for models', 'strategic', 1, 'L', NULL, NULL, false, 0, NULL),
('c1050008-0002-0000-0000-000000000001', 'a1050008-0000-0000-0000-000000000001', '6f622686-0814-483c-8478-7453d1372799', 'Healthcare market data analysis', 'Analyze healthcare customer acquisition costs', 'strategic', 2, 'M', NULL, NULL, false, 0, NULL),
('c1050008-0003-0000-0000-000000000001', 'a1050008-0000-0000-0000-000000000001', NULL, 'Fix data pipeline alert noise', 'Too many false positive alerts', 'operational', 3, 'S', NULL, NULL, false, 0, NULL),
-- Nina (draft)
('c1050009-0001-0000-0000-000000000001', 'a1050009-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Build mobile biometric auth', 'Face ID / fingerprint login', 'development', 1, 'L', NULL, NULL, false, 0, NULL),
('c1050009-0002-0000-0000-000000000001', 'a1050009-0000-0000-0000-000000000001', '9b6edb43-f688-476c-a323-9596e79cfb66', 'Optimize mobile list rendering', 'FlatList optimization for 500+ items', 'development', 2, 'M', NULL, NULL, false, 0, NULL),
('c1050009-0003-0000-0000-000000000001', 'a1050009-0000-0000-0000-000000000001', NULL, 'Fix iOS 18 keyboard avoidance bug', 'Input fields hidden behind keyboard', 'operational', 3, 'S', NULL, NULL, false, 0, NULL),
-- Sam (reconciling)
('c1050010-0001-0000-0000-000000000001', 'a1050010-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Build multi-currency billing support', 'EUR, GBP, CAD support with exchange rates', 'strategic', 1, 'L', 'done', 'All 3 currencies live', false, 0, NULL),
('c1050010-0002-0000-0000-000000000001', 'a1050010-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Implement tax calculation integration', 'Stripe Tax for automatic tax collection', 'strategic', 2, 'M', 'partial', 'US taxes working, international WIP', true, 0, NULL),
('c1050010-0003-0000-0000-000000000001', 'a1050010-0000-0000-0000-000000000001', NULL, 'Fix invoice PDF rendering bug', 'Line items overlapping on long invoices', 'operational', 3, 'S', 'done', NULL, false, 0, NULL),
-- Olivia (locked)
('c1050011-0001-0000-0000-000000000001', 'a1050011-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Complete A/B test reporting', 'Statistical significance calculator and reports', 'development', 1, 'M', NULL, NULL, false, 1, 'c1040011-0002-0000-0000-000000000001'),
('c1050011-0002-0000-0000-000000000001', 'a1050011-0000-0000-0000-000000000001', 'd501f72f-5962-4464-9bec-cb38f3c8e05c', 'Build custom theme builder', 'White-label customization for enterprise', 'development', 2, 'L', NULL, NULL, false, 0, NULL),
('c1050011-0003-0000-0000-000000000001', 'a1050011-0000-0000-0000-000000000001', '9b6edb43-f688-476c-a323-9596e79cfb66', 'Optimize image lazy loading', 'Intersection Observer with blur-up', 'development', 3, 'M', NULL, NULL, false, 0, NULL),
-- Jake (draft)
('c1050012-0001-0000-0000-000000000001', 'a1050012-0000-0000-0000-000000000001', '8a0ea4b1-7fb0-4c2b-a765-70f43008a200', 'Build chaos testing framework', 'Simulated failures for resilience testing', 'development', 1, 'L', NULL, NULL, false, 0, NULL),
('c1050012-0002-0000-0000-000000000001', 'a1050012-0000-0000-0000-000000000001', 'cfce8c2f-2eb2-421f-b159-58b9b87c5e03', 'Automate release notes generation', 'Generate notes from PR titles and labels', 'operational', 2, 'M', NULL, NULL, false, 0, NULL),
('c1050012-0003-0000-0000-000000000001', 'a1050012-0000-0000-0000-000000000001', NULL, 'Fix BrowserStack timeout issues', 'Tests timing out on slow Android emulators', 'operational', 3, 'S', NULL, NULL, false, 0, NULL),
-- Priya (draft)
('c1050013-0001-0000-0000-000000000001', 'a1050013-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Define enterprise self-service roadmap', 'Features for enterprise admin autonomy', 'strategic', 1, 'L', NULL, NULL, false, 0, NULL),
('c1050013-0002-0000-0000-000000000001', 'a1050013-0000-0000-0000-000000000001', NULL, 'Quarterly platform team retro', 'Review Q1 wins and improvement areas', 'operational', 2, 'M', NULL, NULL, false, 0, NULL),
-- Chloe (locked)
('c1050014-0001-0000-0000-000000000001', 'a1050014-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Build embedded analytics for enterprise', 'Iframe-embeddable dashboard widgets', 'strategic', 1, 'L', NULL, NULL, false, 0, NULL),
('c1050014-0002-0000-0000-000000000001', 'a1050014-0000-0000-0000-000000000001', '9b6edb43-f688-476c-a323-9596e79cfb66', 'Implement dashboard data caching', 'Redis cache for expensive aggregation queries', 'development', 2, 'M', NULL, NULL, false, 0, NULL),
('c1050014-0003-0000-0000-000000000001', 'a1050014-0000-0000-0000-000000000001', NULL, 'Fix chart export SVG rendering', 'Exported SVGs missing fonts', 'operational', 3, 'S', NULL, NULL, false, 0, NULL),
-- Ethan (draft)
('c1050015-0001-0000-0000-000000000001', 'a1050015-0000-0000-0000-000000000001', '5eb693e9-25af-45cc-91a3-c1e9c903ebcf', 'Build AI-powered ticket classification', 'Auto-categorize support tickets with ML', 'strategic', 1, 'L', NULL, NULL, false, 0, NULL),
('c1050015-0002-0000-0000-000000000001', 'a1050015-0000-0000-0000-000000000001', 'a9fa78aa-b9a2-4428-a0a6-14e8ff5de3e3', 'Implement priority prediction model', 'ML model to predict ticket priority', 'strategic', 2, 'L', NULL, NULL, false, 0, NULL),
('c1050015-0003-0000-0000-000000000001', 'a1050015-0000-0000-0000-000000000001', NULL, 'Upgrade Elasticsearch to v8.12', 'Security patches and performance improvements', 'operational', 3, 'M', NULL, NULL, false, 0, NULL),
-- Maya (locked)
('c1050016-0001-0000-0000-000000000001', 'a1050016-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Build personalization engine v1', 'Content personalization based on user segment', 'strategic', 1, 'L', NULL, NULL, false, 0, NULL),
('c1050016-0002-0000-0000-000000000001', 'a1050016-0000-0000-0000-000000000001', '6f622686-0814-483c-8478-7453d1372799', 'Healthcare segment profiling', 'Usage patterns of healthcare customers', 'strategic', 2, 'M', NULL, NULL, false, 0, NULL),
('c1050016-0003-0000-0000-000000000001', 'a1050016-0000-0000-0000-000000000001', NULL, 'Retrain churn model with Q1 data', 'Incorporate 3 months of new signals', 'development', 3, 'M', NULL, NULL, false, 0, NULL),
-- Liam (reconciling)
('c1050017-0001-0000-0000-000000000001', 'a1050017-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Implement GitOps with ArgoCD', 'Declarative deployments from Git', 'strategic', 1, 'L', 'done', 'ArgoCD managing all services', false, 0, NULL),
('c1050017-0002-0000-0000-000000000001', 'a1050017-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Build disaster recovery playbook', 'Multi-region failover procedures', 'operational', 2, 'L', 'partial', 'Playbook written, drill scheduled', true, 0, NULL),
('c1050017-0003-0000-0000-000000000001', 'a1050017-0000-0000-0000-000000000001', 'cfce8c2f-2eb2-421f-b159-58b9b87c5e03', 'Automate certificate rotation', 'Auto-renew TLS certs with cert-manager', 'operational', 3, 'M', 'done', NULL, false, 0, NULL),
-- Zoe (draft)
('c1050018-0001-0000-0000-000000000001', 'a1050018-0000-0000-0000-000000000001', 'c0ad2499-c431-49de-b42b-6700816098a7', 'Build community forum MVP', 'User discussions, questions, announcements', 'strategic', 1, 'L', NULL, NULL, false, 0, NULL),
('c1050018-0002-0000-0000-000000000001', 'a1050018-0000-0000-0000-000000000001', 'd501f72f-5962-4464-9bec-cb38f3c8e05c', 'Implement micro-interactions', 'Subtle animations for button clicks, hovers, transitions', 'development', 2, 'M', NULL, NULL, false, 0, NULL),
('c1050018-0003-0000-0000-000000000001', 'a1050018-0000-0000-0000-000000000001', NULL, 'Fix Safari CSS grid rendering bug', 'Layout broken in Safari 17.3', 'operational', 3, 'S', NULL, NULL, false, 0, NULL),
-- Marcus (locked)
('c1050019-0001-0000-0000-000000000001', 'a1050019-0000-0000-0000-000000000001', '843f0327-2099-441a-8c00-21833b0d42df', 'Define SRE maturity framework', 'Levels and criteria for SRE practices', 'strategic', 1, 'L', NULL, NULL, false, 0, NULL),
('c1050019-0002-0000-0000-000000000001', 'a1050019-0000-0000-0000-000000000001', '6f622686-0814-483c-8478-7453d1372799', 'Healthcare market go/no-go analysis', 'Final recommendation on healthcare entry', 'strategic', 2, 'M', NULL, NULL, false, 0, NULL),
('c1050019-0003-0000-0000-000000000001', 'a1050019-0000-0000-0000-000000000001', NULL, 'Q1 team performance reviews', 'Complete reviews for 5 direct reports', 'operational', 3, 'M', NULL, NULL, false, 0, NULL),
-- Dana (draft)
('c1050020-0001-0000-0000-000000000001', 'a1050020-0000-0000-0000-000000000001', 'a2c14e38-7af7-4f3b-b0aa-bf0b55cc8bb2', 'Define enterprise tier 2 roadmap', 'Features for mid-market enterprise', 'strategic', 1, 'L', NULL, NULL, false, 0, NULL),
('c1050020-0002-0000-0000-000000000001', 'a1050020-0000-0000-0000-000000000001', '6f622686-0814-483c-8478-7453d1372799', 'Healthcare market investment decision', 'Go/no-go based on research', 'strategic', 2, 'M', NULL, NULL, false, 0, NULL),
('c1050020-0003-0000-0000-000000000001', 'a1050020-0000-0000-0000-000000000001', NULL, 'Q2 budget finalization', 'Approve headcount and tool budgets', 'operational', 3, 'M', NULL, NULL, false, 0, NULL);

-- ============================================================
-- MANAGER COMMENTS (spread across weeks and managers)
-- ============================================================
INSERT INTO plan_comments (id, weekly_plan_id, author_id, content, created_at, updated_at) VALUES
-- Jordan's comments on his team
('d0000001-0000-0000-0000-000000000001', 'a1040001-0000-0000-0000-000000000001', '97508647-3a23-4fbc-b19d-ff6996baa4ea', 'Incredible work on SSO, Alex. Performance improvements are a great bonus.', NOW(), NOW()),
('d0000002-0000-0000-0000-000000000001', 'a1040002-0000-0000-0000-000000000001', '97508647-3a23-4fbc-b19d-ff6996baa4ea', 'Acme going live was a milestone. Good catch on the security audit findings.', NOW(), NOW()),
('d0000003-0000-0000-0000-000000000001', 'a1040003-0000-0000-0000-000000000001', '97508647-3a23-4fbc-b19d-ff6996baa4ea', 'Hitting 80% coverage was huge. Let''s discuss the load test bottleneck in our 1:1.', NOW(), NOW()),
('d0000004-0000-0000-0000-000000000001', 'a1040004-0000-0000-0000-000000000001', '97508647-3a23-4fbc-b19d-ff6996baa4ea', 'Lincoln Elementary is a great win. CSAT scores look promising.', NOW(), NOW()),
('d0000005-0000-0000-0000-000000000001', 'a1030005-0000-0000-0000-000000000001', '97508647-3a23-4fbc-b19d-ff6996baa4ea', 'Audit logging is critical for enterprise. Nice thoroughness, Ryan.', NOW(), NOW()),
('d0000006-0000-0000-0000-000000000001', 'a1030006-0000-0000-0000-000000000001', '97508647-3a23-4fbc-b19d-ff6996baa4ea', 'Dark mode shipped fast! The design system work is paying dividends.', NOW(), NOW()),
-- Priya's comments on her team
('d0000007-0000-0000-0000-000000000001', 'a1040009-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000010', 'Widget SDK is a game changer for partnerships. Great execution, Nina.', NOW(), NOW()),
('d0000008-0000-0000-0000-000000000001', 'a1040010-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000010', 'Billing flows are solid. Multi-currency will open up international.', NOW(), NOW()),
('d0000009-0000-0000-0000-000000000001', 'a1030012-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000010', 'Visual regression tests already catching bugs. Well done, Jake.', NOW(), NOW()),
-- Marcus's comments on his team
('d0000010-0000-0000-0000-000000000001', 'a1040014-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011', 'Dashboard v2 GA is a big delivery. Export feature is exactly what sales needed.', NOW(), NOW()),
('d0000011-0000-0000-0000-000000000001', 'a1040017-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011', 'K8s cutover with 99.99% uptime — outstanding work, Liam.', NOW(), NOW()),
('d0000012-0000-0000-0000-000000000001', 'a1040018-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011', 'Referral program driving real growth. The engagement scoring was a smart foundation, Zoe.', NOW(), NOW()),
('d0000013-0000-0000-0000-000000000001', 'a1030016-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011', 'Churn alert system saving accounts already. Great impact, Maya.', NOW(), NOW()),
-- Dana's comments on managers
('d0000014-0000-0000-0000-000000000001', 'a1040007-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Incredible coordination this week, Jordan. SSO + enterprise + education all shipping.', NOW(), NOW()),
('d0000015-0000-0000-0000-000000000001', 'a1040013-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Enterprise GA was smooth thanks to your prep work, Priya. Well done.', NOW(), NOW()),
('d0000016-0000-0000-0000-000000000001', 'a1040019-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'K8s cutover and 30% cost reduction — impressive results, Marcus.', NOW(), NOW());
