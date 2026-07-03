# Architecture

## Layered Design

```
┌──────────────────────────────────────────────┐
│  React SPA  (port 3000)                      │
│  • Pages, components, contexts               │
│  • React Router for navigation               │
│  • @stripe/react-stripe-js for PaymentElement│
└────────────────────┬─────────────────────────┘
                     │  axios (JWT in header)
                     ▼
┌──────────────────────────────────────────────┐
│  Express REST API  (port 5000)               │
│  • Routes → Validators → Controllers → Models│
│  • Auth middleware (JWT)                     │
│  • Stripe SDK for PaymentIntents + webhooks  │
└────────────────────┬─────────────────────────┘
                     │  Mongoose ODM
                     ▼
┌──────────────────────────────────────────────┐
│  MongoDB                                     │
│  users · products · carts · orders · coupons │
└──────────────────────────────────────────────┘
```

## Entity-Relationship Model

```
USER (1) ────────< (N) CART ─┐
   │                          │
   │ (1)                      │ refs Product
   │                          ▼
   └────< (N) ORDER ──> (N) ORDER_ITEM ──> (1) PRODUCT
                              │
                              └─ (1) PRODUCT ──< (N) REVIEW >── (1) USER
```

### Key design decisions
- **OrderItem is embedded** in `Order` (an order is owned by one user; items never migrate across orders). This avoids the cost of `$lookup` for the most common read pattern.
- **Cart is its own collection** so it's reusable for wishlist, persistence, and per-user restoration across devices.
- **Coupon** is a separate collection for easy admin CRUD and atomic `usedCount` increments.
- **Product** stores an embedded `reviews[]` so the product page is one fetch.

## Price-calc discipline
The server is the **single source of truth** for all money (see `backend/src/utils/calcPrices.js`). The client only displays; it never decides the total. This prevents client-side tampering from altering the amount Stripe charges.

## Security checklist
- ✅ Passwords hashed with **bcrypt (12 rounds)**
- ✅ JWT signed with strong secret, expires in 7d
- ✅ All cart/order routes behind `protect` middleware
- ✅ Admin actions behind `authorize("admin")`
- ✅ Input validation with **express-validator**
- ✅ Stripe PaymentIntent created server-side; secret key never reaches the browser
- ✅ CORS allowlist
- ✅ Webhook signature verification
- ⚠️ For production: add **rate-limit** (`express-rate-limit`) and **helmet** for security headers

## Project layout
See `README.md` for the full directory tree.
