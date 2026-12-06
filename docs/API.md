# Sahan Restaurant — API Documentation

Base URL: `http://localhost:5000/api`

- Content type: `application/json` (except image upload which is `multipart/form-data`).
- Authenticated requests send `Authorization: Bearer <JWT>`.
- Success shape: `{ "success": true, "data": ..., "meta"?: ... }`
- Error shape: `{ "success": false, "message": "...", "details"?: [{ "field", "message" }] }`

Status codes: `200` OK · `201` Created · `400` Validation · `401` Unauthorized · `403` Forbidden · `404` Not found · `409` Conflict · `429` Rate limited · `500` Server error.

---

## Health

### GET `/health`
```json
{ "success": true, "message": "Sahan Restaurant API is running", "timestamp": "..." }
```

---

## Authentication

### POST `/auth/register`
Body:
```json
{ "name": "Amina Yusuf", "email": "amina@example.com", "phone": "+15550111001", "password": "Customer@123" }
```
Response `201`:
```json
{ "success": true, "data": { "user": { "id": "...", "name": "...", "email": "...", "role": "CUSTOMER" }, "token": "jwt..." } }
```

### POST `/auth/login`
Body:
```json
{ "email": "admin@sahanrestaurant.com", "password": "Admin@12345" }
```
Response `200`: `{ "success": true, "data": { "user": {...}, "token": "..." } }`

### GET `/auth/me` 🔒
Header: `Authorization: Bearer <token>` → `{ "success": true, "data": { "user": {...} } }`

---

## Foods

### GET `/foods`
Public. Query params:
- `category` — category **id or slug**
- `search` — matches name/description
- `featured` — `true` / `false`
- `available` — `true` / `false`
- `sort` — `newest` | `price_asc` | `price_desc` | `name`
- `page`, `limit` (max 100)

Response:
```json
{
  "success": true,
  "data": [
    {
      "id": "clx...",
      "name": "Somali Bariis Iskukaris",
      "slug": "somali-bariis-iskukaris",
      "description": "...",
      "price": 15,
      "imageUrl": "https://...",
      "available": true,
      "availableQuantity": 30,
      "featured": true,
      "categoryId": "clx...",
      "category": { "id": "...", "name": "Traditional Somali Food", "slug": "traditional-somali-food" }
    }
  ],
  "meta": { "total": 30, "page": 1, "limit": 60, "totalPages": 1 }
}
```

### GET `/foods/:id`
Public. `:id` can be a food id **or** slug.

### POST `/foods` 🔐 Admin
```json
{
  "name": "Lemon Herb Salmon",
  "description": "Atlantic salmon ...",
  "price": 21.5,
  "categoryId": "clx...",
  "imageUrl": "https://...",
  "available": true,
  "availableQuantity": 18,
  "featured": false
}
```

### PUT `/foods/:id` 🔐 Admin
Partial update; same fields as create.

### PATCH `/foods/:id/availability` 🔐 Admin
```json
{ "available": false }
```

### DELETE `/foods/:id` 🔐 Admin
Deletes the food. If the food appears in existing orders it is instead marked unavailable (archived) to preserve order history. The response `data.archived` indicates which happened.

---

## Categories

### GET `/categories`
Public. Returns categories ordered by `sortOrder`, each with `_count.foods`.

### POST `/categories` 🔐 Admin
```json
{ "name": "Desserts", "description": "Sweet treats", "imageUrl": "https://...", "sortOrder": 6 }
```

### PUT `/categories/:id` 🔐 Admin
Partial update.

### DELETE `/categories/:id` 🔐 Admin
Returns `409` if the category still contains food items.

---

## Orders

### POST `/orders` (public, optional auth)
If a valid bearer token is supplied, the order is linked to that customer.

```json
{
  "items": [
    { "foodId": "clx...", "quantity": 2 },
    { "foodId": "clx...", "quantity": 1 }
  ],
  "customerName": "Amina Yusuf",
  "customerPhone": "+15550111001",
  "customerEmail": "amina@example.com",
  "orderType": "DELIVERY",
  "deliveryAddress": "45 Maple Street, Downtown",
  "notes": "Extra napkins please"
}
```

- `orderType`: `DELIVERY` or `PICKUP`
- `deliveryAddress` required for delivery
- Delivery fee is `$5.00`; pickup is free
- Payment defaults: `CASH_ON_DELIVERY` / `PAY_AT_PICKUP`
- Stock is validated and decremented inside a transaction.

Response `201`: full order object with `orderNumber`, `status`, `subtotal`, `deliveryFee`, `total`, `items[]`.

### GET `/orders/track`
Public. Query: `?orderNumber=SHN-20260101-00001&phone=+15550111001`

Response: order object. `404` if number/phone do not match.

### GET `/orders/my` 🔒
Returns the authenticated customer's orders.

### GET `/orders` 🔐 Admin
Query: `status`, `search` (order number / name / phone), `page`, `limit`. Paginated.

### GET `/orders/:id` 🔒 (owner or admin)
Full order with items and customer.

### PUT `/orders/:id/status` 🔐 Admin
```json
{ "status": "PREPARING" }
```
Allowed statuses: `PENDING`, `CONFIRMED`, `PREPARING`, `READY`, `OUT_FOR_DELIVERY`, `DELIVERED`, `CANCELLED`.
Delivered/cancelled orders cannot be reopened.

### PUT `/orders/:id/cancel` 🔐 Admin
Sets status to `CANCELLED`.

---

## Customers 🔐 Admin

### GET `/customers`
Query: `search`, `page`, `limit`. Returns customers with `orderCount`, `totalSpent`, `createdAt`.

### GET `/customers/:id`
Customer profile + full order history.

---

## Dashboard 🔐 Admin

### GET `/dashboard/stats`
```json
{
  "success": true,
  "data": {
    "totalOrders": 12,
    "totalRevenue": 842.5,
    "totalCustomers": 3,
    "totalFoods": 30,
    "pendingOrders": 2,
    "completedOrders": 6,
    "cancelledOrders": 0,
    "activeOrders": 3,
    "recentOrders": [ ... ]
  }
}
```

### GET `/dashboard/sales`
```json
{
  "success": true,
  "data": {
    "sales": [{ "date": "2026-01-01", "orders": 3, "revenue": 120.5 }],
    "statusBreakdown": [{ "status": "DELIVERED", "count": 6 }],
    "topItems": [{ "foodId": "...", "name": "...", "quantity": 20, "revenue": 300 }]
  }
}
```

---

## Contact

### POST `/contact` (public)
```json
{ "name": "Khadija", "email": "k@example.com", "phone": "+1555...", "subject": "Catering", "message": "Hello..." }
```

### GET `/contact` 🔐 Admin
List messages (`page`, `limit`).

### PATCH `/contact/:id/read` 🔐 Admin
Marks a message as read.

---

## Settings

### GET `/settings` (public)
Returns the restaurant profile (name, tagline, contact, address, opening hours, socials, logo).

### PUT `/settings` 🔐 Admin
Partial update of any settings field.

---

## Uploads 🔐 Admin

### POST `/uploads`
`multipart/form-data` with field `image` (JPG/PNG/WEBP/GIF/AVIF, max 5MB).

Response `201`:
```json
{ "success": true, "data": { "url": "https://.../file.jpg" } }
```

Use the returned URL as `imageUrl` when creating/updating a food item.

---

## Status Values

| Status | Meaning |
| --- | --- |
| `PENDING` | Order received, awaiting confirmation |
| `CONFIRMED` | Order accepted by the restaurant |
| `PREPARING` | Kitchen is preparing the order |
| `READY` | Ready for pickup / dispatch |
| `OUT_FOR_DELIVERY` | On the way to the customer |
| `DELIVERED` | Completed |
| `CANCELLED` | Cancelled |

## Payment Methods

- `CASH_ON_DELIVERY`
- `PAY_AT_PICKUP`
