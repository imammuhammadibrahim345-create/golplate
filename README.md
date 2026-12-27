# Goldplate — Online Restaurant Marketplace

A responsive multi-vendor restaurant marketplace starter designed for a Kano-first launch. The project contains a customer-facing storefront, six role dashboard previews, an Express API, PostgreSQL schema, and PWA shell.

> This is a functional starter, not a finished commercial marketplace. The storefront menu and dashboard figures are demo data. Real ordering requires restaurant/product management endpoints, role-specific dashboard pages, delivery dispatch, payment-provider integration, operational testing, and production deployment.

## 1. Business plan

### Business model
Goldplate connects customers with independent restaurant partners. Restaurants own and prepare their food; Goldplate provides discovery, ordering, payment coordination, customer support, and delivery coordination.

### Target market
- Initial market: selected neighbourhoods in Kano State.
- Customers: students, workers, families, offices, and visitors.
- Supply partners: restaurants, food vendors, caterers, and quick-service kitchens.
- Delivery partners: vetted independent riders or contracted fleets.

### Revenue streams
1. Restaurant commission on completed orders. Example planning assumption: 8–15%, negotiated by partner.
2. Delivery coordination margin, only where transparent and agreed.
3. Paid featured placement and promotions.
4. Optional restaurant subscription for premium tools.
5. Corporate/group ordering services.

### Illustrative unit economics
Example only; validate with local pilot data:
- Food subtotal: ₦10,000
- Commission at 10%: ₦1,000
- Delivery coordination margin: ₦250
- Gross platform revenue: ₦1,250
- Less payment charges, customer promotions, support, refunds, hosting and operations to calculate contribution/profit.

Do not treat gross order value as marketplace revenue. Track restaurant payouts and delivery-agent earnings separately.

### Kano launch plan
**Phase 1 — Validate (weeks 1–2):** Interview 15–20 customers and 10–15 restaurants; choose a small service zone; map realistic delivery times and costs.

**Phase 2 — Supply onboarding (weeks 3–4):** Sign 5–10 restaurants; collect menus, prices, opening hours, food photos, preparation times, business contacts, and food-safety documentation.

**Phase 3 — Controlled pilot (weeks 5–6):** Test staff orders and a small group of invited customers. Run test payments/refunds, order cancellation, unavailable items, delivery delays, and customer support.

**Phase 4 — Public launch (weeks 7–8):** Launch within the service zone, promote through restaurant QR codes, WhatsApp business communication, local partnerships, and referral offers.

**Phase 5 — Expansion:** Expand only when order accuracy, fulfilment, support response, repeat purchase, and unit economics meet targets.

### Key operating policies
- Restaurant onboarding and verification checklist.
- Food hygiene, packaging, allergen and accurate menu information standards.
- Transparent delivery fees and estimated delivery times.
- Cancellation, refund, failed delivery and dispute rules.
- Restaurant settlement timetable and commission agreement.
- Delivery-agent identity, safety and service standards.
- Customer privacy, data retention and access controls.
- Daily reconciliation of orders, payment-provider settlements and restaurant payouts.

### Core metrics
Orders/day, completed-order rate, cancellation rate, average order value, repeat customer rate, restaurant acceptance time, delivery time, support resolution time, refund rate, contribution per order, and partner retention.

## 2. Six dashboards

1. **Customer:** browse, search, cart, checkout, addresses, order history, ratings and support.
2. **Restaurant:** profile, approval, menus, stock/availability, incoming orders, preparation status, sales and settlement reports.
3. **Delivery:** availability, assigned jobs, pickup/drop-off status, proof of delivery and earnings.
4. **Finance:** payment verification, commission ledger, refunds, reconciliation, settlement batches and reports.
5. **Support:** tickets, order lookup, complaint categories, escalation and resolution history.
6. **Administrator:** account and partner approvals, platform settings, orders, service zones, commission rules, audit logs and performance.

The current homepage demonstrates the six roles; production role screens and permissions must be completed before launch.

## 3. Technology
- Frontend: HTML, CSS, vanilla JavaScript; responsive and installable PWA shell.
- Backend: Node.js, Express.
- Database: PostgreSQL.
- Authentication: bcrypt password hashing and short-lived JWT access tokens.
- Security foundation: Helmet, API rate limiting, parameterized SQL queries, input checks.
- Future integrations: Paystack or Flutterwave, maps/geocoding, SMS/email notifications, object storage for food images.

## 4. Run locally

### Requirements
- Node.js 18 or newer
- PostgreSQL 14 or newer
- A terminal (Android users can use a supported Node.js environment, or develop on a computer/cloud IDE)

### Setup
1. Create a PostgreSQL database named `goldplate`.
2. Run the schema:
   `psql -d goldplate -f database/schema.sql`
3. Copy `.env.example` to `.env`.
4. Set `DATABASE_URL` and a strong random `JWT_SECRET`.
5. Install dependencies: `npm install`
6. Start: `npm start`
7. Open `http://localhost:3000`

Health check: `http://localhost:3000/api/health`

## 5. Current API endpoints
- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/me` (Bearer token)
- `GET /api/restaurants` (approved restaurants)
- `GET /api/menu` (available products)
- `POST /api/restaurants` (restaurant role; creates pending application)
- `POST /api/orders` (customer role; creates unpaid order)
- `GET /api/orders` (customer's, restaurant owner's, or admin's orders)

## 6. Important implementation gaps before real launch
- Add administrator provisioning and complete RBAC for admin, finance and support.
- Add restaurant menu/product create, edit, delete and image upload endpoints.
- Add restaurant order accept/reject and status-transition endpoints.
- Add delivery assignment, agent status and proof-of-delivery endpoints.
- Add a payment initiation endpoint and verified provider webhook. Never mark an order paid based on browser input.
- Add refund and restaurant payout workflows with an auditable ledger.
- Add address validation, delivery pricing, maps and GPS consent controls.
- Add email/phone verification, password reset, refresh-token/session revocation and MFA for privileged accounts.
- Add validation schemas, audit logs, backups, monitoring, automated tests and production secrets management.
- Add privacy notice, terms, refund policy and partner agreements.

## 7. Security and payment rules
- Never commit `.env` or secret keys to GitHub.
- Use HTTPS in production.
- Keep payment secret keys on the server only.
- Verify payment signatures using the provider's official server-side webhook documentation.
- Use idempotency for payment callbacks and order creation.
- Restrict each role to its own data; add object-level authorization on every resource.
- Do not store card numbers, CVV or online banking passwords.
- Use a trusted payment checkout; reconcile provider settlements before payouts.
- Obtain user consent before collecting GPS location and provide manual address entry.

## 8. Deployment outline
Deploy the Node service to a Node-compatible host and PostgreSQL to a managed database. Set environment variables in the host dashboard, enable HTTPS, configure a production origin, run schema migrations, and test backups/restore. Configure a domain and monitor logs and uptime. The included service worker is a basic shell cache; do not cache private account or payment responses.

## 9. Brand and legal note
“Goldplate” is a placeholder project brand. Check CAC name availability, trademarks, domain and social handles before using it commercially. Confirm applicable Nigerian business registration, tax, food-premises/food-handling, consumer-protection and data-protection obligations with qualified local advisers and relevant authorities.
