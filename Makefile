# Interview Drills - Development Makefile

.PHONY: help up down logs clean seed test build

# Default target
help:
	@echo "Interview Drills - Available Commands:"
	@echo ""
	@echo "  up       - Start all services with docker-compose"
	@echo "  down     - Stop all services"
	@echo "  logs     - View logs from all services"
	@echo "  clean    - Remove all containers and volumes"
	@echo "  seed     - Seed the database with sample data"
	@echo "  test     - Run performance tests with k6"
	@echo "  build    - Build production images"
	@echo ""

# Start all services
up:
	@echo "🚀 Starting Interview Drills services..."
	docker-compose up -d
	@echo "✅ Services started!"
	@echo ""
	@echo "📊 Access points:"
	@echo "  Frontend:    http://localhost:3000"
	@echo "  Backend API: http://localhost:4000"
	@echo "  MongoDB UI:  http://localhost:8081"
	@echo ""

# Stop all services
down:
	@echo "🛑 Stopping Interview Drills services..."
	docker-compose down
	@echo "✅ Services stopped!"

# View logs
logs:
	docker-compose logs -f

# Clean up everything
clean:
	@echo "🧹 Cleaning up containers and volumes..."
	docker-compose down -v --remove-orphans
	docker system prune -f
	@echo "✅ Cleanup complete!"

# Seed database
seed:
	@echo "🌱 Seeding database with sample data..."
	docker-compose exec api npm run seed
	@echo "✅ Database seeded!"

# Run performance tests
test:
	@echo "🧪 Running performance tests..."
	k6 run k6/script.js
	@echo "✅ Performance tests completed!"

# Build production images
build:
	@echo "🔨 Building production images..."
	docker-compose build
	@echo "✅ Images built!"

# Development helpers
dev-api:
	docker-compose up -d mongo mongo-express
	cd api && npm run dev

dev-web:
	docker-compose up -d mongo mongo-express api
	cd web && npm run dev

# Database operations
db-shell:
	docker-compose exec mongo mongosh -u admin -p password --authenticationDatabase admin upivot

db-backup:
	docker-compose exec mongo mongodump --username admin --password password --authenticationDatabase admin --db upivot --out /backup

db-restore:
	docker-compose exec mongo mongorestore --username admin --password password --authenticationDatabase admin --db upivot /backup/upivot
