# ShopWave — Full-Stack E-Commerce MVP

A production-ready Amazon-style shopping platform built with the **MERN stack** (MongoDB, Express, React, Node.js) and **Stripe** for payments. Implements the full commerce flow: registration → browse → cart → checkout → payment → order confirmation, with an admin panel for catalog management.

---

## 🏗️ Architecture

```
┌─────────────────┐       ┌──────────────────┐       ┌─────────────────┐
│  React Frontend │ <──── │ Express REST API │ <──── │   MongoDB Atlas │
│  (Port 3000)    │  JWT  │   (Port 5000)    │ ODM  │   (or local)    │
└─────────────────┘       └────────┬─────────┘       └─────────────────┘
                                   │
                                   ▼
                         ┌──────────────────┐
                         │  Stripe Payments │
                         │   (Test Mode)    │
                         └──────────────────┘
```

## 🗂️ Data Model (ERD)

```
USER ──< ORDER >── ORDER_ITEM >── PRODUCT
  │                                    │
  └──< REVIEW >───────────────────────┘
```

- **USER**: `{ name, email, passwordHash, role, addresses }`
- **PRODUCT**: `{ title, description, price, category, stock, images, ratings }`
- **ORDER**: `{ user, items[], shippingAddress, paymentResult, totalPrice, status }`
- **ORDER_ITEM**: `{ product, qty, price }` (embedded in Order)
- **REVIEW**: `{ user, product, rating, comment }`

## 🚀 Quick Start

### Option A — Local Development

```bash
# 1. Start MongoDB locally (or use Atlas connection string)
mongod

# 2. Backend
cd backend
cp .env.example .env       # fill in values
npm install
npm run seed               # creates sample products + admin user
npm run dev                # http://localhost:5000

# 3. Frontend (new terminal)
cd frontend
cp .env.example .env
npm install
npm start                  # http://localhost:3000
```

### Option B — Docker Compose

```bash
docker-compose up --build
```

This launches MongoDB, the API, and the React dev server in containers.

### Test Credentials (after seeding)

| Role  | Email             | Password    |
| ----- | ----------------- | ----------- |
| Admin | admin@shop.dev    | admin123    |
| User  | jane@example.com  | password123 |

### Stripe Test Cards

- Success: `4242 4242 4242 4242` (any future date, any CVC)
- Decline: `4000 0000 0000 0002`

## 📁 Project Structure

```
ecommerce-mvp/
├── backend/                # Express REST API
│   ├── src/
│   │   ├── config/         # DB, env, stripe
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # auth, error, validation
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # Express routers
│   │   ├── utils/          # helpers
│   │   ├── validators/     # input validation
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/              # Jest + Supertest
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── frontend/               # React (Create React App)
│   ├── public/
│   ├── src/
│   │   ├── components/     # Reusable UI
│   │   ├── context/        # Auth & Cart providers
│   │   ├── pages/          # Route pages
│   │   ├── services/       # API client
│   │   └── utils/
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── docker/
│   └── nginx.conf
├── docker-compose.yml
└── docs/
    ├── API.md
    ├── DEPLOYMENT.md
    └── ARCHITECTURE.md
```

## 🛣️ Implementation Roadmap (Status)

| Milestone               | Status |
| ----------------------- | ------ |
| 1. Project Setup        | ✅     |
| 2. User Auth & UI       | ✅     |
| 3. Product Catalog      | ✅     |
| 4. Shopping Cart        | ✅     |
| 5. Checkout & Payment   | ✅     |
| 6. Order Processing     | ✅     |
| 7. Admin Panel          | ✅     |
| 8. Testing & Deploy     | ✅     |

## 📚 Documentation

- [API Reference](docs/API.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [Architecture Details](docs/ARCHITECTURE.md)

## 📝 License

MIT
