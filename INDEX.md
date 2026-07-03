# 📋 Project Index — ShopWave MVP

A quick map of every file in the project, what it does, and where to look first.

## 🚀 To run the app (TL;DR)

```bash
# Terminal 1 — backend
cd backend
cp .env.example .env       # edit JWT_SECRET, STRIPE_SECRET_KEY
npm install
npm run seed               # creates 12 products, 2 coupons, 1 admin, 1 user
npm run dev                # http://localhost:5000

# Terminal 2 — frontend
cd frontend
cp .env.example .env       # edit REACT_APP_STRIPE_PUBLISHABLE_KEY
npm install
npm start                  # http://localhost:3000
```

Then sign in with `admin@shop.dev` / `admin123` (or `jane@example.com` / `password123`).

---

## 🗂️ Backend (Express + MongoDB)

| File | Purpose |
| --- | --- |
| `src/server.js` | Entry — connects DB, starts Express |
| `src/app.js` | Express app — middleware, routes, error handling, Stripe webhook |
| `src/config/db.js` | MongoDB connection |
| `src/config/stripe.js` | Stripe SDK singleton |
| **Models** | |
| `src/models/User.js` | User schema (bcrypt, addresses, reset tokens) |
| `src/models/Product.js` | Product schema (reviews, discount, virtual `finalPrice`) |
| `src/models/Cart.js` | Persistent per-user cart |
| `src/models/Order.js` | Order + embedded OrderItem (auto `orderNumber`) |
| `src/models/Coupon.js` | Discount coupons (percent or fixed) |
| **Middleware** | |
| `src/middleware/auth.js` | `protect`, `authorize(...roles)`, `optionalAuth` |
| `src/middleware/error.js` | 404 + global error handler |
| `src/middleware/validate.js` | `express-validator` runner |
| **Controllers** | |
| `src/controllers/authController.js` | Register, login, profile, password |
| `src/controllers/productController.js` | List, get, create, update, delete, review |
| `src/controllers/cartController.js` | Get/add/update/remove + coupon + price calc |
| `src/controllers/orderController.js` | Create (with PaymentIntent), list, pay, webhook |
| `src/controllers/adminController.js` | Stats + user list |
| **Routes** | One file per resource, mounted in `app.js` |
| **Validators** | express-validator chains per resource |
| **Utils** | |
| `src/utils/asyncHandler.js` | Catches async errors |
| `src/utils/generateToken.js` | JWT signing |
| `src/utils/calcPrices.js` | **Single source of truth** for money |
| `src/utils/seed.js` | Seeds 12 products, 2 coupons, admin & user |
| **Tests** | Jest + Supertest + mongodb-memory-server |
| `tests/auth.test.js` | 5 auth tests (all passing ✅) |
| `tests/products.test.js` | 4 product-list tests (all passing ✅) |

## 🎨 Frontend (React)

| File | Purpose |
| --- | --- |
| `src/index.js` | React root |
| `src/App.js` | Router + Auth/Cart providers + Toaster |
| `src/services/api.js` | Axios instance w/ JWT interceptor + 401 redirect |
| `src/context/AuthContext.js` | user state, login(), register(), logout() |
| `src/context/CartContext.js` | cart state, server or localStorage; merges on login |
| `src/styles/global.css` | Design system (colors, buttons, grid, cards) |
| **Components** | |
| `components/Navbar.js` | Sticky header, search, cart badge |
| `components/ProductCard.js` | Card with image, price, "Add" |
| `components/Filters.js` | Category / sort / price sidebar |
| `components/StripePaymentForm.js` | Stripe `<PaymentElement>` form |
| `components/ProtectedRoute.js` | Auth + admin guard |
| **Pages** | |
| `pages/HomePage.js` | Hero + top-rated + new arrivals |
| `pages/CatalogPage.js` | Full catalog w/ filters + pagination + search |
| `pages/ProductDetailPage.js` | Detail + reviews |
| `pages/CartPage.js` | Cart items + coupon + order summary |
| `pages/CheckoutPage.js` | Address → Stripe PaymentElement → success |
| `pages/OrderListPage.js` | "My orders" table |
| `pages/OrderDetailPage.js` | Receipt view |
| `pages/auth/LoginPage.js` | Sign in |
| `pages/auth/RegisterPage.js` | Sign up |
| `pages/admin/AdminDashboard.js` | KPIs + recent orders + low-stock |
| `pages/admin/AdminProducts.js` | CRUD products + stock |
| `pages/admin/AdminOrders.js` | All orders + status changer |

## 🐳 Docker

- `docker-compose.yml` — mongo + api + client (one command)
- `backend/Dockerfile` — production Node image
- `frontend/Dockerfile` — multi-stage React → nginx
- `docker/nginx.conf` — reverse proxy `/api/*` → api container

## 📚 Docs

| File | Covers |
| --- | --- |
| `README.md` | Project overview, quick start, ER summary |
| `docs/API.md` | Full endpoint reference (request/response) |
| `docs/ARCHITECTURE.md` | Layered design, security checklist, decisions |
| `docs/DEPLOYMENT.md` | Local / Docker / AWS / Stripe webhook setup |
| `docs/ERD.md` | ASCII ER diagram + cardinality table |
| `docs/homepage-mockup.png` | Generated UI mockup |
| `docs/admin-mockup.png` | Generated admin dashboard mockup |
| `INDEX.md` | **This file** |

## ✅ Status vs. roadmap

| Milestone                     | Status |
| ----------------------------- | :----: |
| 1. Project Setup              |   ✅   |
| 2. User Auth & UI             |   ✅   |
| 3. Product Catalog (filter)   |   ✅   |
| 4. Shopping Cart              |   ✅   |
| 5. Checkout & Payment         |   ✅   |
| 6. Order Processing           |   ✅   |
| 7. Admin Panel                |   ✅   |
| 8. Testing (Jest) & Deploy    |   ✅   |

**9/9 tests passing.** ~3,200 LoC across 73 files.
