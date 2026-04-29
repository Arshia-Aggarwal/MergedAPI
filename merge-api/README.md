# Sorted Array Merge API

A REST API that merges two sorted integer arrays and persists every request/response to PostgreSQL. Built with **TypeScript**, **Express**, **Prisma ORM**, and **Zod** validation.

---

## Overview

**Endpoints:**

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/v1/merge` | Merge two sorted integer arrays |
| `GET` | `/api/v1/merge/by-length/:length` | Find records by result array length |
| `GET` | `/api/v1/merge/:id` | Get a single record by ID |
| `GET` | `/health` | Health check |

**Tech stack:** Node.js 20 · TypeScript 5 · Express 4 · Prisma 5 · PostgreSQL 16 · Zod · Jest

---

## Prerequisites

**Docker setup:** [Docker Desktop](https://www.docker.com/products/docker-desktop/) ≥ 24

**Manual setup:** Node.js ≥ 18, npm ≥ 9, PostgreSQL ≥ 14

---

## Setup & Run – Docker (recommended)

```bash
# 1. Enter the project directory
cd merge-api

# 2. Copy environment file (defaults work as-is)
cp .env.example .env

# 3. Build and start everything (Postgres + migrations + API)
docker compose up --build
```

The API will be available at **http://localhost:3000**.

```bash
# Stop containers
docker compose down

# Stop and wipe the database volume
docker compose down -v
```

---

## Setup & Run – Manual

### 1. Install dependencies

```bash
cd merge-api
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Set DATABASE_URL in .env to point at your PostgreSQL instance
```

### 3. Create the database

```bash
psql -U postgres -c "CREATE DATABASE mergedb;"
psql -U postgres -c "CREATE USER mergeuser WITH PASSWORD 'mergesecret';"
psql -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE mergedb TO mergeuser;"
```

### 4. Run migrations

```bash
npm run prisma:migrate
```

### 5. Start the server

```bash
npm run dev
```

Server starts at **http://localhost:3000** with hot-reload.

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `NODE_ENV` | `development` | `development` / `production` / `test` |
| `PORT` | `3000` | HTTP port |
| `DATABASE_URL` | — | **Required.** Prisma connection string |
| `RATE_LIMIT_WINDOW_MS` | `60000` | Rate-limit window in ms |
| `RATE_LIMIT_MAX` | `100` | Max requests per IP per window |

---

## API Reference

### `POST /api/v1/merge`

Both arrays must be sorted in non-decreasing order.

**Request**
```json
{
  "arrayA": [1, 3, 5],
  "arrayB": [2, 4, 6]
}
```

**Response `201`**
```json
{
  "success": true,
  "data": {
    "id": "clx1abc123",
    "resultArray": [1, 2, 3, 4, 5, 6],
    "resultLength": 6,
    "durationMs": 0,
    "createdAt": "2024-06-01T12:00:00.000Z"
  }
}
```

---

### `GET /api/v1/merge/by-length/:length`

Returns paginated records whose result array has the given length.

**Query params:** `page` (default `1`), `limit` (default `20`, max `100`)

**Response `200`**
```json
{
  "success": true,
  "data": [...],
  "pagination": { "total": 1, "page": 1, "limit": 20, "totalPages": 1 }
}
```

---

### `GET /api/v1/merge/:id`

Returns a single merge record by ID.

---

## Running Tests

No database needed — Prisma is fully mocked.

```bash
# Run all tests
npm test

# Run with coverage report
npm run test:coverage
```
