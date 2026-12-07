# Feature: MVP — sistema de ventas CELL-PHONE

Objective: single-store mobile phone sales system with IMEI-tracked inventory, mixed-payment sales, printable receipt and defective-return workflow.
Branch: `main` (baseline) → feature branches from here. Delivery: ask-on-risk. Checks: `npm run build` + `npm run lint` (frontend); `php artisan test` + `php vendor/bin/pint --test` (backend).

## Specs

- **S1 — Single store.** One point of sale, global stock, no branch entities. Source: "si es solo una tienda".
- **S2 — Payment methods.** Cash, bank transfer, debit card, credit card. A sale may combine several methods. Source: "todos lo metodos: efectivo, transferencia y tarjetas debito/credito."
- **S3 — Full payment.** Every sale is paid in full at the moment of sale; no installments, no outstanding balances. Source: "cada venta completa en el momento".
- **S4 — Roles.** Today only the owner exists as `admin`; the schema reserves `vendedor` and `cajero` for future employees. Source: "un unico dueño pero si se abre la posibilidad de tener empleados a un futuro".
- **S5 — IMEI inventory.** Each handset is an individual unit serialized by IMEI with its own cost and price; no quantity-based stock. Source: "tienen imei".
- **S6 — Phones only.** No accessories or non-serialized items in this version. Source: "por el momento solo celulares".
- **S7 — Returns.** A returned unit is marked `defectuoso` and remains linked to its original sale; it never returns to sellable stock. Source: "marcado como defectuoso".
- **S8 — Manual intake.** Units are registered by hand (IMEI, model, cost, price); no purchase orders or suppliers. Source: "por ahora alcanza con dar de alta cada equipo a mano".
- **S9 — Receipt.** Each sale must produce a printable receipt. Source: "impresion de recibo".
- **S10 — Stack.** Laravel backend API + React frontend. Source: initial request.
- **S11 — Phase 1 scope.** Project scaffolding, frontend shell, authentication skeleton. Source: "arranca con la fase 1".
- **S12 — Public online store.** Customers browse the available phones, build a cart and place an order from a public web page; the admin panel manages those orders. Source: "quiero un panel de administrador si pero es una pagina web de celulares" + choice "Tienda online".
- **S13 — Online payment with MercadoPago.** Orders placed in the online store are paid through MercadoPago. Source: choice "Pago online con MercadoPago".

## Tasks

- **T1** Frontend scaffold: Vite + React 19 + TS, Tailwind v4, Router 7, TanStack Query, axios client, auth context, protected routes, layout, page shells. Route: inline. Status: done — `npm run build` and `npm run lint` pass; dev server answers HTTP 200 on `/login`.
- **T2** Backend scaffold: Laravel 13.45 + Sanctum 4 + SQLite. Route: inline. Status: done — PHP 8.3.37 and Composer 2.10.3 from Laragon 8.9.0; migrations and seeder ran.
- **T3** Auth end-to-end: `POST /api/login`, `POST /api/logout`, `GET /api/user`, seeded admin. Route: inline. Status: done — `AuthTest` (4 cases) plus manual HTTP flow through the Vite proxy: login 200 → session 200 → logout 204 → post-logout 401.
- **T4** Inventory module (S5, S8): `modelos` + `unidades`, CRUD, IMEI search, statuses. Route: inline. Status: done — backend `ModeloTest` + `UnidadTest` (16 cases, 83 assertions total suite) with Pint clean; frontend inventory list, unit form (new/edit), models catalog; manual E2E through the Vite proxy: login → create model → register unit → IMEI search → update → delete → logout.
- **T5** Sales module (S2, S3): cart by IMEI, mixed payments, atomic transaction. Route: inline. Status: done — `VentaTest` (8 cases; suite 30 tests / 126 assertions), Pint clean; frontend cart, IMEI lookup, mixed payment rows and exact-total guard; manual E2E via Vite proxy: 2 units sold for 150.50 with cash + credit card, units became `vendido`, resale rejected 422, listing and detail correct.
- **T6** Receipt (S9): 80 mm printable layout. Route: inline. Status: done — standalone `/ventas/:id/recibo` route with 80 mm monospace receipt, print styles and a print button; the sale detail links to it.
- **T7** Returns (S7): defective workflow linked to the sale. Route: inline. Status: done — `DevolucionTest` (5 cases; suite 35 tests / 155 assertions), Pint clean; `POST /api/ventas/{id}/devoluciones` marks the unit `defectuoso` in one transaction, keeps it linked to the sale and rejects units from another sale, double returns and a missing motivo. The sale detail shows the return with its motivo and date; manual E2E via Vite proxy verified the full flow and the unit state.
- **T8** Public storefront (S12): public catalog of available phones, cart and checkout without login. Route: inline. Status: done — `/tienda` public routes (catalog, cart with localStorage, checkout form with pickup/shipping) backed by `GET /api/store/catalogo` and `POST /api/store/pedidos`.
- **T9** Orders domain (S12): `pedidos` + `pedido_items` linked to concrete units, admin order management, stock reservation. Route: inline. Status: done — units are reserved when the order is created, sold when paid and released when cancelled; `PedidoAdminTest` + `TiendaTest` (12 cases; suite 47 tests / 212 assertions); admin `/pedidos` list and detail with deliver/cancel actions.
- **T10** MercadoPago checkout (S13): preference creation, webhook/return confirmation and payment reconciliation. Blocked until MercadoPago credentials are available. Provisional: the simulated payment (`pagar-simulado`) implements the same state transitions so the flow can be tested end to end.

## Log

- **L1** (user) "Desarrollar un sistema de ventas para celulares de todos los modelos y gamas usando React y Laravel."
- **L2** (user) "si es solo una tienda"
- **L3** (user) "todos lo metodos: efectivo, transferencia y tarjetas debito/credito."
- **L4** (user) "cada venta completa en el momento"
- **L5** (user) "un unico dueño pero si se abre la posibilidad de tener empleados a un futuro"
- **L6** (user) "tienen imei"
- **L7** (user) "por el momento solo celulares"
- **L8** (user) "marcado como defectuoso"
- **L9** (user) "por ahora alcanza con dar de alta cada equipo a mano"
- **L10** (user) "impresion de recibo"
- **L11** (user) "arranca con la fase 1"
- **L12** (evidence) Environment audit: Node 24.18.0, npm 12.0.1, Git 2.51 available. PHP absent from PATH; `C:\mfc\php\php.exe` is a broken PHP 5 (exit `0xC0000135`, missing DLLs). Composer, MySQL, PostgreSQL, Docker, winget, choco and scoop are all absent. SQLite CLI exists only as part of the Android SDK.
- **L13** (decision) Sanctum cookie-based SPA auth via Vite proxy, instead of bearer tokens. Rationale: no token storage in the browser, and `/api` + `/sanctum` proxied to `:8000` keeps a single origin.
- **L14** (decision) UI copy in neutral Spanish, code/comments/docs in English. The app is operated by the owner and future staff of a local store.
- **L15** (evidence) TypeScript 7 removed `baseUrl`; path aliases now resolve relative to the tsconfig file. Adjusted `tsconfig.app.json` accordingly.
- **L16** (evidence) Installed Laragon 8.9.0 from the official signed installer (`laragon-wamp.exe`, valid signature by DEVYRA LABS LLC) into `C:\laragon`. Ships PHP 8.3.37, Composer 2.10.3, MySQL 8.4.3.
- **L17** (config) Laragon's PHP shipped without an active `php.ini`. Generated one from `php.ini-development` with `extension_dir` plus curl, fileinfo, gd, intl, mbstring, openssl, pdo_mysql, pdo_sqlite, sqlite3, zip. Added PHP and Composer to the user `PATH`.
- **L18** (bugfix) Laravel 13 registers `redirectGuestsTo(fn () => route('login'))` by default, so an unauthenticated API request crashed with `RouteNotFoundException` (500). Overrode it with `redirectGuestsTo(fn () => null)`; guests now get a JSON 401.
- **L19** (discovery) `session()->regenerate()` inside login rotates the CSRF token, so the pre-login `X-XSRF-TOKEN` is stale for the next mutating request. Axios re-reads the cookie automatically; any manual client must refresh it.
- **L20** (decision) Installed `laravel/boost --dev` and ran `boost:install`, as requested by the project's `AGENTS.md`. Generated `backend/AGENTS.md`, `CLAUDE.md`, `opencode.json` and `.agents/skills/`.
- **L21** (evidence) `php artisan test` → 6 passed / 21 assertions. `pint --test` clean. Frontend `npm run build` and `npm run lint` clean.
- **L22** (decision) Inventory domain: `modelos` (marca + nombre, unique together) and `unidades` (imei UNIQUE, modelo_id, costo, precio, estado). Unit states live in `App\Enums\EstadoUnidad` (`disponible`, `vendido`, `defectuoso`). Only available units may be edited or deleted: a sold or defective unit is historical evidence for its sale.
- **L23** (bugfix) `apiResource('unidades')` generated the route parameter `{unidade}` (English inflector), so route-model binding did not match `$unidad` and the container injected an empty model. Forced `->parameters(['unidades' => 'unidad'])`.
- **L24** (bugfix) Eloquent pluralized `Unidad` as `unidads`; declared `protected $table = 'unidades'` on the model.
- **L25** (evidence) Backend suite 22 passed / 83 assertions, Pint clean, dev SQLite migrated. Frontend build + lint clean. Manual E2E via Vite proxy: modelo 201, unidad 201, IMEI search 1 match, update 200, delete 204, model delete 204, logout 204.
- **L26** (user) "pero sabes asi no quiero, en si quiero un panel de administrador si pero es una pagina web de celulares"
- **L27** (decision) The product is a public online phone store plus the admin panel: the public site shows the phones, takes a cart and an order; the panel keeps managing stock, sales and orders.
- **L28** (decision) Online orders are paid with MercadoPago.
- **L29** (pending) MercadoPago credentials (test access token) are required to implement and test the payment flow end-to-end; T10 stays blocked until they exist.
- **L30** (decision) Sale model: `ventas` (numero V-000001 derived from the id, user_id, total, fecha), `venta_items` (one row per concrete unit with its price) and `pagos` (one row per payment method). The unit price is read server-side; the client only sends unit ids and payments. Creation locks the units, checks availability, requires payments to equal the total exactly, marks units `vendido` and writes everything in one transaction.
- **L31** (evidence) `VentaTest` 8 cases: mixed payments, exact-total rejection (under and over), unavailable units, rollback on failure, duplicate units, invalid payment method, listing and detail. Full suite 30 passed / 126 assertions, Pint clean.
- **L32** (decision) The receipt is a standalone protected route `/ventas/:id/recibo` outside the admin layout, so printing produces only the 80 mm receipt; `@page` margin lives in `index.css`.
- **L33** (decision) Returns: `devoluciones` (venta_id, unidad_id UNIQUE, motivo, fecha). A return runs in one transaction: the unit must belong to the sale, must still be `vendido` and must not have been returned before; then it becomes `defectuoso` for good. No money movement is recorded in this version.
- **L34** (bugfix) Eloquent pluralized `Devolucion` as `devolucions`; declared `protected $table = 'devoluciones'` (same class of bug as L24).
- **L35** (evidence) `DevolucionTest` 5 cases; full suite 35 passed / 155 assertions; Pint clean; frontend build + lint clean; manual E2E via Vite proxy: sale 201 → return 201 → unit `defectuoso` → sale detail shows 1 return → second return 422. Test data cleaned up.
- **L36** (user) "por ahora has una simulacion"
- **L37** (decision) The online store is built with the same domain: `pedidos` (cliente, entrega, total, estado, payment data, secret token for the public page) and `pedido_items` (concrete units). A new unit state `reservado` holds stock while the order waits for payment; paying marks units `vendido`, cancelling releases them to `disponible`.
- **L38** (decision) Until MercadoPago credentials exist, the payment step is simulated (`POST /api/store/pedidos/{token}/pagar-simulado`), with the same transitions the real gateway will drive. The public order page is reachable only through the order's UUID token.
- **L39** (evidence) `TiendaTest` (8 cases) + `PedidoAdminTest` (4 cases); full suite 47 passed / 212 assertions; Pint clean; frontend build + lint clean; manual E2E via Vite proxy: catalog 2 units from 450 → order 201 total 950 → units `reservado` → simulated payment → units `vendido` → admin list → delivered. Test data cleaned up.
