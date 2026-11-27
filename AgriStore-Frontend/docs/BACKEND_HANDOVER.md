# Backend Handover

The frontend uses React 19, TypeScript, React Router and Vite. Data is currently illustrative. No backend credentials are included.

## Connect data in this order

1. Public catalogue and product details.
2. Authentication and current-user identity.
3. Account-owned cart, wishlist and farm profile.
4. Server-confirmed pricing, inventory and shipping.
5. Orders and payment initiation/verification.
6. Support tickets and shipment tracking.
7. Farm calendar/records, weather and reminder services.
8. Expert-reviewed crop recommendations, product passport and photo cases.

## Existing AgriStore project alignment

The prior project context uses Spring Boot/Java, Firebase Auth, Firestore and Firebase Storage. This frontend has no dependency on those services yet. The API map below is a proposed handover contract, not proof that the existing backend exposes every route. Confirm the backend OpenAPI document before wiring it.

Copy .env.example to .env.local and set VITE_API_BASE_URL to the backend API origin. src/services/api.ts is the request boundary. VITE_* values are public in browser builds. Never put service-account JSON, payment secrets or privileged keys in them.

| Capability                | Suggested API boundary                                                     | Frontend source                                |
| ------------------------- | -------------------------------------------------------------------------- | ---------------------------------------------- |
| Products                  | GET /products?category=&crop=&q=&sort=                                     | data/catalogue.ts, pages/Shop.tsx              |
| Product detail / variants | GET /products/:id                                                          | pages/Product.tsx                              |
| Categories                | GET /categories                                                            | components/Header.tsx, pages/Shop.tsx          |
| Current identity          | GET /auth/me with Firebase ID token                                        | pages/Account.tsx                              |
| Cart                      | GET /cart, POST /cart/items, PATCH /cart/items/:id, DELETE /cart/items/:id | context/Store.tsx, lib/cart.ts, pages/Cart.tsx |
| Wishlist                  | GET/POST/DELETE /wishlist                                                  | context/Store.tsx, pages/Wishlist.tsx          |
| Comparison                | Local initially; optional saved compare list                               | pages/Compare.tsx                              |
| Addresses                 | GET/POST/PATCH /addresses                                                  | pages/Cart.tsx                                 |
| Quote / checkout          | POST /checkout/quote                                                       | pages/Cart.tsx                                 |
| Orders                    | POST /orders, GET /orders/:id                                              | pages/Cart.tsx                                 |
| Payment                   | POST /payments/order, POST /payments/verify                                | Backend only for private credentials           |
| Shipments                 | GET /orders/:id/tracking                                                   | pages/Support.tsx                              |
| Farm                      | GET/PUT /farms/:id                                                         | pages/MyFarm.tsx                               |
| Farm activities / notes   | GET/POST/PATCH/DELETE /farms/:id/activities and /records                   | pages/Calendar.tsx, pages/Records.tsx          |
| Weather                   | GET /weather?location=                                                     | pages/Home.tsx, pages/MyFarm.tsx               |
| Crop advice               | GET /recommendations?crop=&stage=                                          | pages/CropSolutions.tsx, pages/MyFarm.tsx      |
| Crop photo case           | POST /crop-cases with upload reference and symptoms                        | pages/CropDoctor.tsx                           |
| Product passport          | GET /products/:id/passport                                                 | pages/Product.tsx                              |
| Support request           | POST /support/tickets                                                      | pages/Support.tsx                              |
| Approved learning content | GET /learning                                                              | pages/Learning.tsx                             |

## Data requirements

A product needs a stable product ID, variant SKU, category slug, name, brand, crop tags, clean images, pack label, authoritative price/MRP, stock and availability. Do not use display names as database IDs.

Cart lines must distinguish product ID and variant SKU. This demo distinguishes product ID and pack label. Preserve pack-specific prices, but recalculate every price, discount, delivery charge and tax on the server. Frontend totals cannot authorize payments.

Farm records need authenticated user ownership, farm/field ID, crop, location, acreage, sowing date and lifecycle stage. The demo progress percentages and weather are static visual examples.

Product passport records need the actual manufacturer, batch, dates, registration, composition, official document links and verification response. Never copy screenshot batch or expiry details into real product records.

## Auth and HTTP behavior

- Get a current Firebase ID token from the auth SDK and pass it to apiRequest.
- Decide which catalogue routes are public; protect account/cart/farm routes.
- Handle 401 with reauthentication, and 403 with a real permission message.
- Configure backend CORS for the deployed frontend.
- Handle loading, empty and API failure states in each page.
- Resolve browser-local drafts into the user's account only through an explicit ownership-aware merge.
- Backend must validate crop photo uploads, limits and access controls.
- Payment success requires server verification and a confirmed order state.

## Hosting

npm run build produces dist. A static host must route paths such as /product/isabion and /my-farm to index.html. public/.htaccess contains the Apache SPA rewrite example. For a host with a different router, configure its equivalent fallback.

For mobile visual signoff, test at 390px, 768px, 1200px and the exact desktop widths of the client references. Obtain original assets and compare each approved variant before promising a pixel-identical delivery.
