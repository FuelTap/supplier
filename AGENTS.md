<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

- Project structure: Explain app/ routes, components/, lib/server/, lib/validators/, and public/.
- Commands: Document pnpm install, pnpm dev, pnpm build, and pnpm lint.
- Code conventions: Follow surrounding TypeScript style; use PascalCase components and existing @/ imports.
- Access control: Document current supplier-only guards. Require server-side role and station checks when adding manager access.
- Backend integration: Reuse existing request helpers. Clearly distinguish real API operations from mock or local state.
- Verification: Run lint and build. No test script currently exists; record manual checks for affected flows.
- Security: Never commit secrets or expose session tokens. Keep ADMIN_MOCK_AUTH limited to local development.
- Commits and PRs: Follow <type>: <description>, with descriptions capped at 50 characters. Include validation results and screenshots for UI changes.
- Agent documentation: Preserve the generated Next.js block. Add your Context7 instructions so future sessions retain them.

Also fix contradictory commit examples in CONTRIBUTING.MD: several “bad” examples follow its stated convention.


## Project guide

- `app/` contains App Router routes. `(auth)` covers sign-in and recovery; `(dashboard)` contains supplier pages; `(manager)/sub` contains manager dashboard, orders, and inventory; `(focused)` contains focused setup flows.
- `components/` contains shared UI, supplier components in `admin/`, and manager components in `substation/`. Manager inventory components live in `substation/inventory/`, with one component per file. Use PascalCase component names, surrounding TypeScript style, and existing `@/` imports.
- `lib/server/` contains authenticated backend requests and access guards. Reuse these request helpers for real API operations.
- `lib/validators/` contains input schemas. `public/` contains static assets served from the site root.
- Run `pnpm install` to install dependencies, `pnpm dev` for development, `pnpm build` for production validation, and `pnpm lint` for lint checks. No test script currently exists; record manual checks for affected flows.
- Supplier route layouts use server-side `requireAccess("supplier")`; manager routes use `requireAccess("manager")`. Verified profile roles determine access. Any manager data API must also verify the assigned station on the server; never trust a client station ID.
- `/sub/inventory` requests `/api/v1/products` with the manager's session and displays an access message on `403`. Creation uses the verified manager profile's `id` as the station ID. The product PUT sends `name`, `unit`, and `base_price`. The availability switch also sends `isAvailable` and checks the value returned by the backend. FuelTap authorizes each update for the manager's station. Mutations revalidate inventory after success. The More menu includes Update Price and a disabled Remove Product action. `/sub/inventory?add=true` opens the Add Product dialog when inventory is accessible. Supplier inventory uses its existing API reads.
- The supplier dashboard uses `month` and `year` URL filters. Choosing a station opens `/stations/[id]` with those filters. Station detail uses the same dashboard API with the supplier-owned station ID. The API period initializes the month/year picker, with absent filters using the backend default. Both pages show `/empty.png` in the fixed-height chart area when all trend entries are null.
- The manager dashboard requests `/api/v1/supplier/station/dashboard` with the verified manager session. It renders the station details, order counts, and recent orders from the response.
- `/sub/orders` uses the verified manager session to request `/api/v1/supplier/station/orders`. Search, status, payment status, fuel type, dates, and pagination use API query filters. Date filters cover calendar days in Lagos. The API documents a page of orders without an overall total, so the page uses Previous and Next.
- Order links open `/sub/orders/[id]` under the manager layout. The details, delivery route, and delivery actions are previews backed by mock data. Changes stay in the open page.
- Never commit secrets or expose session tokens. Keep `ADMIN_MOCK_AUTH` restricted to local development.

## Context7 documentation

Use Context7 for library, framework, SDK, API, CLI, or cloud-service syntax, configuration, migrations, setup, and library-specific debugging. Start with `resolve-library-id` unless given an exact `/org/project` ID. Select the closest reputable match, then call `query-docs` for one specific concept at a time. Use separate queries for distinct concepts. Prefer Context7 over web search. General programming, business-logic debugging, code review, and refactoring do not require Context7.
