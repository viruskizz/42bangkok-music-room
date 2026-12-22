

dev:
	docker compose up -d
	docker logs -f backend

rb:
	docker compose restart backend
	docker logs -f backend

down:
	docker compose down

re: down dev

clean:
	docker compose down -v

test:
	cd backend && npm run test
	cd backend && npm run test:e2e