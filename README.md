# ShopLedger

**A lightweight point-of-sale, inventory, billing, and customer credit ledger for a neighborhood retail and wholesale shop.**

ShopLedger is a small Node.js and Express application with a browser-based dashboard and a JSON-file data store. It brings checkout, stock tracking, customer khata, printable GST invoices, and reconciliation into one simple workflow.

> This repository is a compact starter application. Review the security and operational notes before exposing it beyond a trusted local environment.

## At a glance

- Point-of-sale checkout with cash, UPI, and registered-customer khata payment modes
- Product catalog with SKU search, category filtering, sellable stock, and reorder visibility
- HSN-based GST calculation with cart-level coupon discounts
- Order history with search, status and date filters, cancellation, and printable invoices
- Customer balances, credit limits, and settlement recording
- Dashboard KPIs, inventory overview, audit trail, and GST reconciliation
- Local persistence in `data/db.json`; no database server required

## Requirements

- Node.js 18 or later (the invoice tests use the built-in `node:test` runner)
- npm

## Quick start

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000). Set `PORT` to use a different port:

```bash
PORT=4000 npm start
```

The application serves its frontend from `public/` and its API under `/api`. `data/db.json` is read and updated directly by the server, so ensure the process has write access to that file.

## Using the dashboard

1. **New Order (POS):** Search or filter the catalog, enter quantities, choose a customer and payment mode, and optionally apply a coupon. The preview shows subtotal, discount, GST, and payable total before checkout.
2. **Order History:** Search and filter orders by status or date, open an order, print its invoice, or cancel it. Cancellation restores item quantities to stock and reverses a khata debit when applicable.
3. **Customer Khata:** Review registered customer balances and record settlements.
4. **Inventory & GST Audit:** Review inventory and GST reconciliation information from the dashboard.

Checkout validates available stock and applicable coupon rules. Khata checkout requires a registered customer and is subject to that account's credit limit.

## Configuration

Runtime and shop settings are in [`config.js`](config.js):

- `port`: defaults to `3000`; the `PORT` environment variable takes precedence.
- `shop`: shop name, address, phone, GSTIN, and state details used by the UI and reports/invoices.
- `tax.defaultRate` and `tax.hsnSlabs`: fallback GST rate and HSN-prefix slab mapping.
- `inventory.defaultReorderLevel` and `inventory.allowBackorder`: inventory defaults.
- `coupons`: legacy coupon definitions retained for compatibility; active validation is implemented in `lib/coupons.js`.

Change shop-specific values before using the app with real business data. The current configuration contains sample shop details and an embedded admin key. Do not deploy the app publicly with that key or commit real credentials; move secrets to environment-based configuration and add appropriate access control first.

## API reference

All request and response bodies use JSON unless noted. Errors generally return `{ "error": "..." }`.

| Method and path | Purpose |
| --- | --- |
| `GET /api/products` | List products. Optional query parameters: `category`, `search` (name, SKU, or HSN). Includes GST percentage and sellable stock. |
| `GET /api/coupons` | List active coupons. |
| `POST /api/pricing/preview` | Calculate totals for a cart without placing an order. Body: `{ "items": [{"id":"...", "qty":1}], "coupon":"SAVE10" }`. |
| `GET /api/orders` | List newest-first. Optional filters: `status`, `search`, `from`, `to`. |
| `GET /api/orders/:id` | Fetch one order. Returns 404 if not found. |
| `POST /api/orders` | Place an order. Body supports `items` (`id`, `qty`), `customer`, `customerId`, `paymentMode` (`cash`, `upi`, or `khata`), `status` (`completed` or `pending`), and `coupon`. Returns the created order. |
| `POST /api/orders/:id/cancel` | Cancel an order and restore stock. Optional body: `{ "reason":"..." }`. |
| `GET /api/customers` | List customer account balances and the 25 most recent settlements. |
| `POST /api/customers/:id/settle` | Record a payment. Body: `{ "amount":100, "mode":"upi", "note":"..." }`. Returns 201 on success. |
| `GET /api/reports/dashboard` | Shop details, dashboard summary, and recent audit events. |
| `GET /api/reports/gst-reconciliation` | Compare stored order totals with recalculated invoice figures. |
| `GET /orders/:id/invoice` | Render a printable HTML invoice. |
| `GET /api/admin/export?key=…` | Export the complete JSON store. Requires the configured admin key. |

Invalid order items or coupon codes return 400; insufficient stock and credit-limit violations return 409. The export endpoint currently has key-based access only, so keep the app on a trusted network until authentication and stronger access controls are added.

## Tax and totals

GST is resolved per product from an explicit `gstRate` when present, otherwise from the configured HSN mapping, then the fallback rate. The application prorates a valid cart-level coupon discount across line items before calculating tax. For the configured Maharashtra shop, tax is split into CGST and SGST. Invoice figures are recalculated from order line items and coupon data.

Tax rules are sample application settings, not a substitute for verifying current tax treatment for your products and jurisdiction.

## Data and backup

The JSON store lives at [`data/db.json`](data/db.json) and contains products, customers, orders, settlements, audit entries, and ID counters. The app writes this file synchronously during mutations. Back up the file before upgrading or making operational changes, and avoid replacing it with a sample dataset once it contains business records. Do not commit customer or transaction data to a public repository.

## Development

Project layout:

```text
server.js           Express app and invoice route
routes/             Product, order, customer, and report APIs
lib/                Pricing, tax, inventory, orders, ledger, invoices, reports
public/             Browser dashboard, JavaScript, and styles
data/db.json        Local application data
config.js           Port, shop, tax, inventory, and coupon settings
docs/architecture.svg  Architecture diagram
test/               Node.js invoice behavior tests
```

Run the invoice tests directly with Node:

```bash
node --test
```

The `npm test` script is currently a placeholder that exits with an error; use `node --test` to run the existing test file. There is no build step or configured linter.

## Known limitations

- The JSON file is suitable for a small single-process local deployment, not concurrent multi-instance use.
- There is no user authentication or role management for the dashboard or most API routes.
- The configured sample admin key is not safe for deployment; the admin export endpoint is not a substitute for authentication.
- No PDF invoice endpoint is implemented; invoices are printable HTML.
- `npm test` has not been wired to the existing Node test suite.

## License

ISC. See [`package.json`](package.json).
