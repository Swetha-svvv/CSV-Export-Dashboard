# Live CSV Export Dashboard with Real-Time Progress (WebSockets)

## Project Overview

This project implements a backend service that exports large datasets into CSV files while providing real-time progress updates to users through WebSockets. The system demonstrates asynchronous job processing, streaming large datasets efficiently, and delivering live status updates to a frontend dashboard.

The application simulates a common feature in SaaS platforms where users export large reports or datasets.

---

## Architecture

The system contains the following components:

1. **Application Server**

   * Built with **Node.js + TypeScript**
   * Provides REST APIs
   * Handles WebSocket connections

2. **PostgreSQL Database**

   * Stores user data
   * Seeded with **100,000 records** for export simulation

3. **Redis**

   * Used for message communication and scalable architecture

4. **Background Worker**

   * Streams database records
   * Writes them to CSV in chunks

5. **WebSocket Server**

   * Sends real-time progress updates to connected clients

6. **Frontend Dashboard**

   * Simple HTML page
   * Shows export progress
   * Allows cancellation and download

---

## Tech Stack

* Node.js
* TypeScript
* Express
* Socket.IO
* PostgreSQL
* Redis
* Docker
* Docker Compose

---

## Features

* Start CSV export job
* Real-time progress updates via WebSockets
* Export large datasets using streaming
* Cancel export while running
* Download generated CSV file
* Dockerized multi-service architecture
* Database seeded with large dataset (100k users)

---

## API Endpoints

### Start Export

POST /api/exports

Response:

```json
{
  "exportId": "uuid"
}
```

---

### List Recent Exports

GET /api/exports

Response:

```json
{
  "exports": [
    {
      "exportId": "uuid",
      "status": "processing | completed | failed",
      "createdAt": "timestamp",
      "completedAt": "timestamp"
    }
  ]
}
```

---

### Download CSV

GET /api/exports/{exportId}/download

Response:

* Content-Type: text/csv
* Returns generated CSV file

---

### Health Check

GET /health

Response:

```
OK
```

---

## WebSocket Endpoint

```
ws://localhost:8080/ws/exports/{exportId}
```

The client receives real-time messages such as:

```json
{
  "exportId": "uuid",
  "status": "processing",
  "progress": {
    "total": 100000,
    "processed": 20000,
    "percentage": 20
  }
}
```

Completion message:

```json
{
  "exportId": "uuid",
  "status": "completed",
  "downloadUrl": "/api/exports/{exportId}/download"
}
```

---

## Project Setup

### 1. Clone Repository

```
git clone <repository-url>
cd csv-export-dashboard
```

---

### 2. Configure Environment

Create a `.env` file from `.env.example`.

```
PORT=8080
DATABASE_URL=postgresql://user:password@db:5432/mydatabase
REDIS_URL=redis://redis:6379
JWT_SECRET=a_secure_secret_for_dev
```

---

### 3. Run with Docker

```
docker compose up --build
```

This starts:

* Application Server
* PostgreSQL Database
* Redis

---

### 4. Access Application

Frontend Dashboard:

```
http://localhost:8080
```

Health Check:

```
http://localhost:8080/health
```

---

## Database Seeding

The database is automatically seeded on container startup using:

```
seeds/seed.sql
```

This script:

* Creates a `users` table
* Inserts **100,000 sample records**

---

## Project Structure

```
csv-export-dashboard
│
├── src
│   ├── db/
│   ├── routes/
│   ├── websocket/
│   ├── workers/
│   └── server.ts
│
├── seeds
│   └── seed.sql
│
├── exports
├── dist/
├── docker-compose.yml
├── Dockerfile
├── index.html
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

---

## How the Export Works

1. User starts export from dashboard.
2. API creates a new export job.
3. Worker reads database records in chunks (10,000 rows).
4. Each chunk is written to a CSV file.
5. Progress updates are sent via WebSocket.
6. When export completes, a download link is provided.

---

## Learning Outcomes

This project demonstrates:

* Real-time systems using WebSockets
* Background job processing
* Streaming large datasets
* Dockerized microservice architecture
* Real-time dashboards

---

## Author

Swetha
B.Tech Computer Science Engineering
