.PHONY: dev dev-remote stop clean test backend-test frontend-test backend-test-unit backend-test-integration backend-dev frontend-dev frontend-install db-up db-wait db-reset init lint typecheck check

# Start everything: DB + backend + frontend in parallel
dev: db-up db-wait
	@echo "Starting backend and frontend..."
	@$(MAKE) backend-dev & $(MAKE) frontend-dev & wait

# Start in remote/integration mode for micro-frontend testing
dev-remote: db-up db-wait
	@$(MAKE) backend-dev &
	cd frontend && INTEGRATION_MODE=remote PA_HOST_ORIGIN=http://localhost:4000 npm run dev -- -p 3200

# --- Database ---

db-up:
	docker compose up -d

db-wait:
	@echo "Waiting for Postgres..."
	@until docker compose exec -T db pg_isready -U weekly_commit > /dev/null 2>&1; do \
		sleep 1; \
	done
	@echo "Postgres is ready."

db-reset: stop
	docker compose down -v
	$(MAKE) db-up db-wait

stop:
	docker compose down

# --- Backend (Spring Boot) ---

backend-dev:
	cd backend && ./mvnw spring-boot:run -Dspring-boot.run.profiles=dev

backend-test:
	cd backend && ./mvnw test

backend-test-unit:
	cd backend && ./mvnw test

backend-test-integration:
	cd backend && ./mvnw verify -Dsurefire.skip=true

# --- Frontend (Next.js) ---

frontend-install:
	cd frontend && npm install

frontend-dev:
	cd frontend && npm run dev -- -p 3200

frontend-test:
	cd frontend && npx vitest run

# --- Combined ---

test: backend-test frontend-test

lint:
	cd frontend && npm run lint

typecheck:
	cd frontend && npx tsc --noEmit

check: test lint typecheck

init: frontend-install dev

# --- Cleanup ---

clean: stop
	docker compose down -v
	rm -rf frontend/.next frontend/node_modules backend/target
