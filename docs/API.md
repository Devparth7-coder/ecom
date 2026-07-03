# API Reference

Base URL: `http://localhost:5000/api`

All authenticated endpoints require `Authorization: Bearer <token>`.

---

## 🔐 Auth (`/auth`)

| Method | Path                | Auth | Description                |
| ------ | ------------------- | ---- | -------------------------- |
| POST   | `/auth/register`    | —    | Register new user          |
| POST   | `/auth/login`       | —    | Log in, returns JWT        |
| GET    | `/auth/me`          | ✅   | Get current user           |
| PATCH  | `/auth/me`          | ✅   | Update name/email          |
| PATCH  | `/auth/me/password` | ✅   | Change password            |

### Register / Login body
```json
{ "name": "Jane", "email": "jane@x.com", "password": "secret123" }
```

### Response shape
```json
{ "user": { "id": "...", "name": "Jane", "email": "jane@x.com", "role": "user" }, "token": "..." }
```

---

## 🛍️ Products (`/products`)

| Method | Path                       | Auth          | Description                        |
| ------ | -------------------------- | ------------- | ---------------------------------- |
| GET    | `/products`                | —             | List with search/filter/sort/page  |
| GET    | `/products/categories`     | —             | List distinct categories           |
| GET    | `/products/top`            | —             | Top 8 by rating                    |
| GET    | `/products/:id`            | —             | Detail with reviews                |
| POST   | `/products/:id/reviews`    | ✅            | Add review (1–5 stars + comment)   |
| POST   | `/products`                | ✅ admin      | Create product                     |
| PATCH  | `/products/:id`            | ✅ admin      | Update product                     |
| DELETE | `/products/:id`            | ✅ admin      | Remove product                     |

### Query parameters for `GET /products`
`keyword`, `category`, `minPrice`, `maxPrice`, `sort` (`-createdAt`|`price`|`-price`|`-ratings`), `page`, `limit`

---

## 🛒 Cart (`/cart`) — all require auth

| Method | Path                | Description                  |
| ------ | ------------------- | ---------------------------- |
| GET    | `/cart`             | Get current cart + totals    |
| POST   | `/cart`             | Add item `{ productId, qty }`|
| PATCH  | `/cart/:productId`  | Update qty `{ qty }`         |
| DELETE | `/cart/:productId`  | Remove item                  |
| DELETE | `/cart`             | Clear cart                   |
| POST   | `/cart/coupon`      | Apply `{ code }`             |
| DELETE | `/cart/coupon`      | Remove applied coupon        |

### Cart response
```json
{
  "items": [
    { "productId": "...", "title": "...", "image": "...", "price": 100,
      "discountPercent": 10, "finalPrice": 90, "qty": 2, "stock": 50,
      "lineTotal": 180 }
  ],
  "coupon": "WELCOME10",
  "totals": {
    "itemsPrice": 180, "discountAmount": 18, "taxPrice": 12.96,
    "shippingPrice": 0, "totalPrice": 174.96
  }
}
```

---

## 📦 Orders (`/orders`)

| Method | Path                          | Auth      | Description                 |
| ------ | ----------------------------- | --------- | --------------------------- |
| POST   | `/orders`                     | ✅         | Create order, returns Stripe PaymentIntent `clientSecret` |
| GET    | `/orders/mine`                | ✅         | My orders                   |
| GET    | `/orders/:id`                 | ✅         | Order detail (owner/admin)  |
| POST   | `/orders/:id/pay`             | ✅         | Confirm payment from client |
| GET    | `/orders`                     | ✅ admin   | All orders                  |
| PATCH  | `/orders/:id/status`          | ✅ admin   | Update status               |
| POST   | `/orders/webhook/stripe`      | —         | Stripe webhook (raw body)   |

### Create-order body
```json
{
  "shippingAddress": {
    "fullName": "Jane", "street": "123 Main", "city": "NY",
    "state": "NY", "zip": "10001", "country": "US", "phone": "555-1234"
  },
  "paymentMethod": "stripe"
}
```

---

## 👑 Admin (`/admin`) — all require admin

| Method | Path           | Description       |
| ------ | -------------- | ----------------- |
| GET    | `/admin/stats` | Dashboard KPIs    |
| GET    | `/admin/users` | All users         |

---

## 🩺 Health

`GET /api/health` → `{ "status": "ok", "uptime": 123.45 }`
