.PHONY: setup dev dev-remote stop clean test lint typecheck check db-up db-migrate db-seed db-reset

# Start everything: DB + migrate + seed + dev server
dev: db-up db-wait db-migrate db-seed
	npm run dev -- -p 3200

# Start in remote/integration mode for micro-frontend testing
dev-remote: db-up db-wait db-migrate db-seed
	INTEGRATION_MODE=remote MODULE_BASE_PATH=/weekly-commits RENDER_MODE=fragment PA_HOST_ORIGIN=http://localhost:3000 PA_JWT_SECRET=dev-remote-secret npm run dev -- -p 3200

# Start just the database
db-up:
	docker compose up -d

# Wait for Postgres to be healthy
db-wait:
	@echo "Waiting for Postgres..."
	@until docker compose exec -T db pg_isready -U weekly_commit > /dev/null 2>&1; do \
		sleep 1; \
	done
	@echo "Postgres is ready."

# Run migrations
db-migrate:
	npm run db:migrate

# Seed the database
db-seed:
	npm run db:seed

# Reset DB: tear down volume, recreate, migrate, seed
db-reset: stop
	docker compose down -v
	$(MAKE) db-up db-wait db-migrate db-seed

# Stop all services
stop:
	docker compose down

# Run tests
test:
	npm run test

# Run linter
lint:
	npm run lint

# Run TypeScript check
typecheck:
	npx tsc --noEmit

# Run all checks (tests + lint + types)
check: test lint typecheck

# Install dependencies + full setup
init:
	npm install
	$(MAKE) dev

# Remove all generated/ephemeral files
clean: stop
	docker compose down -v
	rm -rf .next node_modules
