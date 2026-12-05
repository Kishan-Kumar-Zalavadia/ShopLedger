# Repository Guidelines

## Project Structure

ShopLedger is a small Node.js and Express application. `server.js` starts the app and mounts API routes from `routes/`. Business logic lives in `lib/` (pricing, inventory, tax, orders, ledger, and reports). The browser interface is in `public/` (`index.html`, `js/`, and `css/`); `data/db.json` is the local JSON store. `config.js` contains runtime, shop, tax, and inventory settings. `docs/architecture.svg` is the architecture diagram. There is no separate test directory currently.

## Build, Run, and Test

- `npm install` installs the dependencies listed in `package.json`.
- `npm start` launches the server at `http://localhost:3000` (or the configured `PORT`).
- `npm test` is currently a placeholder that exits with an error; no test framework or build step is configured.

When making API or data changes, run the server and exercise the affected flow manually. Keep generated or temporary data files out of commits.

## Coding Style

Use the existing CommonJS JavaScript style: two-space indentation, single-quoted strings, semicolons, and `var` declarations. Follow the current module pattern (`module.exports` / `require`) and keep route handlers in `routes/` and reusable domain logic in `lib/`. Use descriptive lower-case filenames (for example, `lib/inventory.js`) and camelCase for functions and variables. No formatter or linter is configured, so match nearby code.

## Data and Configuration

The app reads and writes `data/db.json`; it is operational application data, so avoid resetting or replacing it casually. Keep machine-specific secrets and environment values out of source control. The current `config.js` includes an admin key; do not copy that pattern for new credentials.

## Commits and Pull Requests

The available history has only “Initial project” and “Module Installations,” so no established commit convention is visible. Use short, imperative subjects (for example, `Add stock validation`). PRs should explain user-visible changes, mention relevant API or data impacts, link an issue when applicable, and include screenshots for UI changes. State manual checks performed and note any data migration needs.
