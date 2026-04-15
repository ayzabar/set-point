DB_URL=postgres://setpoint:setpoint@localhost:5432/setpoint?sslmode=disable

.PHONY: run postgres migrateup migratedown sqlc build seed

run:
	go run ./cmd/api/

build:
	go build -o bin/api ./cmd/api/

postgres:
	docker compose up -d

postgres-down:
	docker compose down

migrateup:
	migrate -path db/migrations -database "$(DB_URL)" -verbose up

migratedown:
	migrate -path db/migrations -database "$(DB_URL)" -verbose down

sqlc:
	sqlc generate

seed:
	go run ./cmd/seed/
