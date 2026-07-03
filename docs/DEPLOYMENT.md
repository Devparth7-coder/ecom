# Deployment Guide

## Option A — Local

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Stripe account (test keys)

### Backend
```bash
cd backend
cp .env.example .env
# Fill in MONGO_URI, JWT_SECRET, STRIPE_SECRET_KEY
npm install
npm run seed     # creates admin user + 12 products + 2 coupons
npm run dev      # http://localhost:5000
```

### Frontend
```bash
cd frontend
cp .env.example .env
# Fill in REACT_APP_STRIPE_PUBLISHABLE_KEY
npm install
npm start        # http://localhost:3000
```

---

## Option B — Docker Compose (local containers)

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# Edit values
docker-compose up --build
```

This brings up:
- `mongo` on `:27017`
- `api` on `:5000`
- `client` on `:3000`

---

## Option C — AWS / Heroku

### MongoDB
- Provision an **Atlas** free-tier cluster
- Whitelist `0.0.0.0/0` (or container egress IPs)
- Copy the connection string into `MONGO_URI`

### Backend (e.g. AWS ECS / Heroku)
1. Build: `docker build -t shopwave-api ./backend`
2. Push to ECR / Container Registry
3. Configure env vars (`MONGO_URI`, `JWT_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `CLIENT_URL`)
4. Expose port 5000
5. Set up a Stripe webhook pointing to `https://<api-domain>/api/orders/webhook/stripe`

### Frontend (S3 + CloudFront / Heroku)
1. `cd frontend && npm run build`
2. Upload `build/` to S3 / static hosting **OR** serve from same domain via nginx (already wired in `docker/nginx.conf`)

### Recommended: Single-domain setup
Serve the React `build/` from the same Express process (already configured in `backend/src/app.js`). One container, one domain, simpler CORS.

---

## Stripe Webhook (Local)

```bash
# Install Stripe CLI
stripe login
stripe listen --forward-to localhost:5000/api/orders/webhook/stripe
# Copy the whsec_... it prints into STRIPE_WEBHOOK_SECRET
```

---

## CI/CD Sketch (GitHub Actions)

```yaml
name: CI
on: [push]
jobs:
  test:
    runs-on: ubuntu-latest
    services:
      mongo:
        image: mongo:7
        ports: ['27017:27017']
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: cd backend && npm ci
      - run: cd backend && npm test
        env:
          JWT_SECRET: test-secret
          MONGO_URI: mongodb://localhost:27017/test
```
