# Entity-Relationship Diagram

```
                        ┌─────────────────┐
                        │      USER       │
                        ├─────────────────┤
                        │ _id  (PK)       │
                        │ name            │
                        │ email  (UNIQUE) │
                        │ passwordHash    │
                        │ role            │
                        │ addresses[]     │
                        │ createdAt       │
                        └────────┬────────┘
                  ┌──────────────┼──────────────┬──────────────┐
                  │ places       │ writes       │ contains     │ purchased in
                  ▼              ▼              ▼              ▼
        ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
        │     CART     │  │    REVIEW    │  │   ORDER      │  │   ORDER      │
        ├──────────────┤  ├──────────────┤  ├──────────────┤  ├──────────────┤
        │ _id  (PK)    │  │ _id  (PK)    │  │ _id  (PK)    │  │  OrderItem   │
        │ user  (FK)   │  │ user   (FK)  │  │ user  (FK)   │  │  (embedded)  │
        │ items[]      │  │ product(FK)  │  │ orderNumber  │  │              │
        │ couponCode   │  │ rating 1-5   │  │ items[] ────►│  product (FK) │
        │ createdAt    │  │ comment      │  │ shippingAddr │  │ title        │
        └──────┬───────┘  │ createdAt    │  │ itemsPrice   │  │ image        │
               │          └──────┬───────┘  │ taxPrice     │  │ qty          │
               │ contains        │ is reviewed in │ shippingPrice │  │ price        │
               ▼                 │             │ discountAmount  │  └──────┬───────┘
        ┌──────────────┐         │             │ totalPrice      │         │ is for
        │   PRODUCT    │◄────────┴─────────────│ isPaid          │         │
        ├──────────────┤                       │ status          │         │
        │ _id  (PK)    │                       │ createdAt       │         │
        │ title        │                       └─────────────────┘         │
        │ description  │                                                     │
        │ brand        │◄────────────────────────────────────────────────────┘
        │ category     │
        │ price        │       ┌──────────────────┐
        │ discount %   │       │     COUPON       │
        │ stock        │       ├──────────────────┤
        │ images[]     │       │ _id  (PK)        │
        │ ratings      │       │ code   (UNIQUE)  │
        │ numReviews   │       │ type (%|fixed)   │
        │ reviews[]    │       │ value            │
        │ tags[]       │       │ minOrderAmount   │
        │ isActive     │       │ maxUses          │
        │ createdAt    │       │ usedCount        │
        └──────────────┘       │ expiresAt        │
                               └──────────────────┘
```

## Cardinality summary
| From    | Relationship | To        | Notes                                |
| ------- | ------------ | --------- | ------------------------------------ |
| USER    | places       | ORDER     | 1-to-many                            |
| USER    | contains     | CART      | 1-to-1 (one persistent cart per user)|
| USER    | writes       | REVIEW    | 1-to-many                            |
| ORDER   | purchased in | ORDER_ITEM| 1-to-many (embedded)                 |
| ORDER_ITEM | is for    | PRODUCT   | many-to-1                            |
| PRODUCT | is reviewed in | REVIEW   | 1-to-many (embedded)                 |
| CART    | contains     | PRODUCT   | many-to-many via `items[].product`   |
| ORDER   | applies      | COUPON    | many-to-1 (optional)                 |
