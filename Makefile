

dev:
	docker run --rm -dp 3000:3000 \
	-v ${PWD}/backend:/app \
	-w /app \
	--name backend node:24.22.2 npm run start:dev

	docker logs -f backend

dev-down:
	docker stop backend

re: dev-down dev