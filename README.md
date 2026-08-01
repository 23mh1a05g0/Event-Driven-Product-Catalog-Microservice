# Event-Driven Product Catalog Microservice

[![Architecture](https://img.shields.io/badge/Architecture-Clean%20%26%20SOLID-blue.svg)](https://github.com/clean-architecture)
[![Node.js](https://img.shields.io/badge/Node.js-v20.x-green.svg)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-v4.x-lightgrey.svg)](https://expressjs.com/)
[![RabbitMQ](https://img.shields.io/badge/RabbitMQ-3.12-orange.svg)](https://www.rabbitmq.com/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-blue.svg)](https://www.mysql.com/)
[![Docker](https://img.shields.io/badge/Docker-Compose-cyan.svg)](https://www.docker.com/)

A production-ready, enterprise-level **Event-Driven Product Catalog Microservice** built with Node.js, Express, RabbitMQ, and MySQL.

The application follows **Clean Architecture**, **SOLID Principles**, **Repository Pattern**, **Service Layer Pattern**, **Dependency Injection**, structured logging with Winston, Joi validation, idempotency guards, transient fault retry policies, Dead Letter Queues (DLQ), and automated testing with Jest & Supertest.

---

## 📐 Architecture Overview

The system consists of two completely independent microservices communicating asynchronously via RabbitMQ and persisting data in MySQL.

```
Client (REST)
    │
    ▼
[ Producer API ] ────── (Publishes Event) ──────► [ RabbitMQ Exchange: product_exchange ]
  Port 3001                                                    │
                                                               ▼
                                                  [ RabbitMQ Queue: product_queue ]
                                                               │
                                                               ▼
[ Search API ] ◄─── (Queries Index) ─────────────── [ Consumer Service ]
  Port 3002             (HashMap)                      Port 3002
                                                           │
                                                           ▼
                                                [ MySQL 8 Database ]
                                                (products & processed_events)
```

### Component Flow
1. **Producer Service (`:3001`)**: Accepts HTTP requests (`POST /api/products/events`), validates payload using Joi, enriches event with UUID (`event_id`) and ISO UTC timestamp, then publishes to `product_exchange` in RabbitMQ.
2. **RabbitMQ Broker**: Routes events from `product_exchange` using `product_routing_key` to `product_queue`. On failed retries (>3), messages are automatically dead-lettered to `product_dlx` and stored in `product_dlq`.
3. **Consumer Service (`:3002`)**: Continuously listens to `product_queue`. Evaluates idempotency against `processed_events` in MySQL. If unprocessed, updates `products` in MySQL and maintains an **in-memory HashMap Search Index**. Only ACKs after both database and index write succeed.
4. **Search API (`GET /api/products/search?q=...`)**: Exposed on the Consumer Service, queries the **in-memory HashMap index** instantly without hitting MySQL.

---

## 🛠️ Technology Stack

- **Backend Framework**: Node.js v20 (LTS), Express.js
- **Database**: MySQL 8.0 with Sequelize ORM & connection pooling
- **Message Broker**: RabbitMQ 3.12 (AMQP) with Management Plugin
- **Validation**: Joi (Two-pass structural & payload-specific schema validation)
- **Logging**: Winston (Structured JSON logging in production, colorized formatting in development)
- **Containerization**: Multi-stage Dockerfiles & Docker Compose
- **Documentation**: Swagger / OpenAPI 3.0 UI
- **Testing**: Jest & Supertest
- **Security & Quality**: Helmet, CORS, Compression, Express Rate Limit, UUID v4

---

## 📁 Project Structure

```
Event-Driven Product Catalog Microservice/
├── docker-compose.yml              # Container orchestration for 4 services
├── .env.example                    # Environment variable template
├── .env                            # Active environment configuration
├── package.json                    # Root package scripts
├── README.md                       # Complete documentation
├── postman/
│   └── Product-Catalog-Microservice.postman_collection.json
├── producer-service/
│   ├── Dockerfile                  # Multi-stage container build
│   ├── package.json
│   └── src/
│       ├── config/                 # Config loader, Swagger, Constants
│       ├── controllers/            # Event & Health controllers
│       ├── middlewares/            # Error, Correlation ID, Request logging
│       ├── rabbitmq/               # Connection manager & Publisher
│       ├── repositories/           # Event repository (Broker abstraction)
│       ├── routes/                 # Event & Health route modules
│       ├── services/               # Event validation & enrichment logic
│       ├── utils/                  # Winston logger, Errors, Response helpers
│       ├── validators/             # Joi validation schemas
│       ├── app.js                  # Express application setup
│       └── server.js               # Server bootstrap & graceful shutdown
├── consumer-service/
│   ├── Dockerfile                  # Multi-stage container build
│   ├── package.json
│   └── src/
│       ├── config/                 # Config loader, DB connection, Constants
│       ├── consumers/              # Event consumer wrapper
│       ├── controllers/            # Search & Health controllers
│       ├── middlewares/            # Error, Request ID, Logging
│       ├── models/                 # Sequelize models (Product, ProcessedEvent)
│       ├── rabbitmq/               # Connection manager & Consumer handler
│       ├── repositories/           # Product & ProcessedEvent repositories
│       ├── routes/                 # Search & Health routes
│       ├── search/                 # In-Memory HashMap Search Index
│       ├── services/               # Product CRUD & Event processing engine
│       ├── utils/                  # Winston logger, Errors, Retry utility
│       ├── app.js                  # Express application setup
│       └── server.js               # Server bootstrap, DB sync & startup
└── tests/
    ├── unit/
    │   ├── producer/               # Validation & Event service tests
    │   └── consumer/               # Search index, Repository & Service tests
    └── integration/
        ├── producer-api.test.js    # Supertest Producer integration
        └── consumer-search.test.js # Supertest Search API integration
```

---

## ⚡ Quick Start with Docker

### Prerequisites
- Docker (v20.10+)
- Docker Compose (v2.0+)

### Step-by-Step Launch

1. **Clone the repository & enter workspace**:
   ```bash
   git clone <repository-url>
   cd "Event-Driven Product Catalog Microservice"
   ```

2. **Verify Environment Configuration**:
   The project comes with pre-configured `.env` and `.env.example` files.

3. **Start all services**:
   ```bash
   docker compose up --build
   ```

4. **Verify Health Endpoints**:
   - **Producer Health**: [http://localhost:3001/api/health](http://localhost:3001/api/health)
   - **Consumer Health**: [http://localhost:3002/api/health](http://localhost:3002/api/health)
   - **RabbitMQ Dashboard**: [http://localhost:15672](http://localhost:15672) *(Credentials: guest / guest)*
   - **Producer Swagger UI**: [http://localhost:3001/api-docs](http://localhost:3001/api-docs)

---

## 📡 API Reference & Usage Examples

### 1. Producer Service (`http://localhost:3001`)

#### **POST** `/api/products/events`
Publishes a product lifecycle event.

##### **a. ProductCreated Event**
```json
POST /api/products/events
Content-Type: application/json

{
  "event_type": "ProductCreated",
  "product_id": "P101",
  "payload": {
    "name": "Laptop",
    "description": "Gaming Laptop",
    "price": 70000,
    "stock": 20
  }
}
```
**Response (`201 Created`)**:
```json
{
  "success": true,
  "message": "Event published successfully",
  "timestamp": "2026-07-30T13:00:00.000Z",
  "data": {
    "event_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "event_type": "ProductCreated",
    "product_id": "P101",
    "timestamp": "2026-07-30T13:00:00.000Z"
  }
}
```

##### **b. ProductUpdated Event**
```json
POST /api/products/events
Content-Type: application/json

{
  "event_type": "ProductUpdated",
  "product_id": "P101",
  "payload": {
    "price": 65000,
    "stock": 15
  }
}
```

##### **c. ProductDeleted Event**
```json
POST /api/products/events
Content-Type: application/json

{
  "event_type": "ProductDeleted",
  "product_id": "P101",
  "payload": {}
}
```

---

### 2. Consumer Search API (`http://localhost:3002`)

#### **GET** `/api/products/search?q=laptop`
Searches product name and description in the in-memory search index.

**Response (`200 OK`)**:
```json
{
  "success": true,
  "message": "Search results retrieved",
  "timestamp": "2026-07-30T13:00:05.000Z",
  "data": {
    "query": "laptop",
    "count": 1,
    "products": [
      {
        "product_id": "P101",
        "name": "Laptop",
        "description": "Gaming Laptop",
        "price": 65000,
        "stock": 15
      }
    ]
  }
}
```

---

## 🗄️ Database Schema & Idempotency

### MySQL Tables

#### `products` Table
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `VARCHAR(50)` | `PRIMARY KEY` | Product ID (e.g. `P101`) |
| `name` | `VARCHAR(255)` | `NOT NULL` | Product name |
| `description` | `TEXT` | `NULL` | Product description |
| `price` | `DECIMAL(10,2)` | `NOT NULL` | Unit price |
| `stock` | `INT` | `NOT NULL, DEFAULT 0` | Available stock |
| `status` | `ENUM('active','deleted')` | `NOT NULL, DEFAULT 'active'` | Logical deletion flag |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | Record creation time |
| `updated_at` | `TIMESTAMP` | `ON UPDATE CURRENT_TIMESTAMP` | Last update time |

#### `processed_events` Table (Idempotency Guard)
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `event_id` | `VARCHAR(50)` | `PRIMARY KEY` | Event UUID |
| `processed_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | Processing timestamp |

---

## 🔄 Message Processing, Retries & Dead Letter Queue (DLQ)

```
                     ┌──────────────────┐
                     │ Message Received │
                     └────────┬─────────┘
                              │
                    Idempotency Check
                  (processed_events table)
                   ┌──────────┴──────────┐
               [Exists]               [New]
                   │                     │
                ACK & Skip          Route Event
                                (DB + Search Index)
                                         │
                                 ┌───────┴───────┐
                              [Success]       [Failure]
                                 │               │
                            Store event_id    Retry (Max 3)
                             & ACK Message   With Backoff
                                                 │
                                         ┌───────┴───────┐
                                     [Resolved]     [Exceeded Max]
                                         │               │
                                     ACK & Store    NACK (requeue=false)
                                                         │
                                                    Move to DLQ
                                                   (product_dlq)
```

1. **Idempotency**: Before executing business logic, the consumer checks if `event_id` exists in `processed_events`. If found, the message is ACKed immediately and skipped.
2. **Retry Strategy**: Transient failures (DB connection timeout, lock contention) trigger up to **3 retries** with exponential backoff and jitter.
3. **Dead Letter Queue (DLQ)**: If retries are exhausted, the consumer NACKs the message without requeueing. RabbitMQ routes the poison message to `product_dlx` exchange and `product_dlq` for inspection.
4. **ACK Sequencing**: A message is ACKed **only after both database commit and search index update succeed**.

---

## 🧪 Testing

### Running Unit & Integration Tests

```bash
# Run unit & integration tests for Producer Service
cd producer-service
npm test

# Run unit & integration tests for Consumer Service
cd consumer-service
npm test
```

From root directory:
```bash
npm run test:all
```

---

## 📮 Postman Collection

Import the included Postman Collection:
- **File**: `postman/Product-Catalog-Microservice.postman_collection.json`
- Includes pre-configured environment variables (`{{producer_url}}`, `{{consumer_url}}`).
- Contains sample requests for `ProductCreated`, `ProductUpdated`, `ProductDeleted`, `Search API`, `Health`, and `Metrics`.

---

## 🌟 Enterprise Standards & Highlights

- **Clean Architecture & SOLID**: Strict separation of concerns across Repository, Service, Controller, and Infrastructure layers.
- **Dependency Injection**: Services and controllers receive repository dependencies via constructor injection.
- **Distributed Tracing**: `X-Request-ID` correlation ID header attached to every request and logged across winston transports.
- **Graceful Shutdown**: Server captures `SIGTERM` and `SIGINT`, allowing pending HTTP requests and RabbitMQ channels to finish cleanly before exiting.
- **Production Security**: Security headers enforced via `helmet`, CORS restriction support, and request rate limiting.

---

## 🚀 Future Improvements

- Add Redis as a multi-node distributed search index cache.
- Implement GraphQL search interface alongside REST.
- Add Prometheus exporter middleware for production metric gathering.
- Integrate WebSockets/Server-Sent Events (SSE) for real-time frontend catalog updates.

---

## 📄 License

This project is licensed under the MIT License.
