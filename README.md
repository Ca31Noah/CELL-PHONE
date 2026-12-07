# CELL-PHONE — Sales system

Single-store mobile phone sales system. Every handset is tracked as an individual
IMEI-serialized unit, so sales, returns and defective stock stay traceable.

## Repository layout

| Path        | Stack                                                                  |
| ----------- | ---------------------------------------------------------------------- |
| `frontend/` | React 19 + TypeScript + Vite, Tailwind CSS v4, React Router, TanStack Query |
| `backend/`  | Laravel 13 REST API + Sanctum                                          |

## Requirements

- Node.js 20+ and npm (tested with Node 24 / npm 12).
- PHP 8.3+ with the `pdo_sqlite` extension, plus Composer 2.
- A database: SQLite for local development, MySQL for production.

Both PHP and Composer come from [Laragon](https://laragon.org) on this machine:

```
C:\laragon\bin\php\php-8.3.37-Win32-vs16-x64
C:\laragon\bin\composer
```

They are already on the user `PATH`; reopen your terminal if `php -v` is not found.

## Frontend

```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production bundle
npm run lint
```

The dev server proxies `/api` and `/sanctum` to `http://localhost:8000`, so the
browser talks to a single origin and Sanctum's cookie-based SPA authentication
works without CORS configuration.

The public storefront lives at `http://localhost:5173/tienda` (catalog, cart and
checkout). The admin panel is behind `/login`.

### Authentication flow

1. `GET /sanctum/csrf-cookie` issues the `XSRF-TOKEN` cookie.
2. `POST /api/login` starts the session; axios forwards the token as `X-XSRF-TOKEN`.
3. `GET /api/user` resolves the session on boot.
4. `POST /api/logout` closes it.

## Backend

```bash
cd backend
composer install
cp .env.example .env        # first checkout only
php artisan key:generate
php artisan migrate --seed
php artisan serve --port=8000
php artisan test            # PHPUnit
php vendor/bin/pint --test  # code style
```

Local development uses SQLite (`backend/database/database.sqlite`), so no
database server is required to run it.

The seeder creates the owner account from `ADMIN_NAME`, `ADMIN_EMAIL` and
`ADMIN_PASSWORD` in `.env`. Defaults: `admin@cellphone.test` / `password`.
**Change that password before the system leaves your machine.**

### API

| Method        | Route                        | Auth    | Purpose                              |
| ------------- | ---------------------------- | ------- | ------------------------------------ |
| `POST`        | `/api/login`                 | guest   | Start a stateful session             |
| `GET`         | `/api/user`                  | sanctum | Current user profile                 |
| `POST`        | `/api/logout`                | sanctum | End the session                      |
| `GET`         | `/api/unidades`              | sanctum | List units (search, estado, modelo_id, page) |
| `POST`        | `/api/unidades`              | sanctum | Register a unit                      |
| `GET`         | `/api/unidades/{id}`         | sanctum | Unit detail                          |
| `PUT`         | `/api/unidades/{id}`         | sanctum | Update a unit (available only)       |
| `DELETE`      | `/api/unidades/{id}`         | sanctum | Delete a unit (available only)       |
| `GET`         | `/api/unidades/por-imei/{imei}` | sanctum | Find one unit by IMEI             |
| `GET`         | `/api/modelos`               | sanctum | List models with unit counts         |
| `POST`        | `/api/modelos`               | sanctum | Create a model                       |
| `PUT`         | `/api/modelos/{id}`          | sanctum | Rename a model                       |
| `DELETE`      | `/api/modelos/{id}`          | sanctum | Delete an empty model                |
| `GET`         | `/api/ventas`                | sanctum | List sales (search, page)            |
| `POST`        | `/api/ventas`                | sanctum | Register a sale with mixed payments  |
| `GET`         | `/api/ventas/{id}`           | sanctum | Sale detail with items and payments  |
| `POST`        | `/api/ventas/{id}/devoluciones` | sanctum | Return a unit (marks it defective) |
| `GET`         | `/api/pedidos`               | sanctum | List online orders (search, estado, page) |
| `GET`         | `/api/pedidos/{id}`          | sanctum | Online order detail                 |
| `POST`        | `/api/pedidos/{id}/entregar`  | sanctum | Mark a paid order as delivered      |
| `POST`        | `/api/pedidos/{id}/cancelar`  | sanctum | Cancel a pending order              |

Public storefront (no account needed):

| Method | Route                                    | Purpose                              |
| ------ | ---------------------------------------- | ------------------------------------ |
| `GET`  | `/api/store/catalogo`                    | Available models with price from     |
| `POST` | `/api/store/pedidos`                     | Place an order (reserves units)      |
| `GET`  | `/api/store/pedidos/{token}`             | Order detail by secret token         |
| `POST` | `/api/store/pedidos/{token}/pagar-simulado` | Simulated payment (MercadoPago pending) |
| `POST` | `/api/store/pedidos/{token}/cancelar`     | Cancel a pending order               |

Roles are stored as a string column and cast to `App\Enums\UserRole`
(`admin`, `vendedor`, `cajero`). New accounts default to `vendedor`.

Unit states are `disponible`, `vendido` and `defectuoso` (`App\Enums\EstadoUnidad`).
A sold or defective unit is historical evidence and can no longer be edited or
deleted; only available units can.

A sale is paid in full: the payments must add up exactly to the units' prices,
and unit prices come from the database, never from the client. Creating a sale
locks the units, marks them `vendido`, and stores items and payments in a single
transaction.

## Domain model

```
users        id, name, email, password, role (admin | vendedor | cajero)
modelos      id, marca, nombre            (unique together)
unidades     id, imei UNIQUE, modelo_id, costo, precio,
             estado (disponible | vendido | defectuoso)
ventas       id, numero, user_id, total, fecha
venta_items  id, venta_id, unidad_id, precio
pagos        id, venta_id, metodo, monto, referencia
devoluciones id, venta_id, unidad_id UNIQUE, motivo, fecha
pedidos      id, numero, token, cliente_nombre, cliente_telefono, cliente_email,
             entrega (retiro | envio), direccion, total,
             estado (pendiente | pagado | cancelado | entregado),
             metodo_pago, referencia_pago, pagado_en, entregado_en
pedido_items id, pedido_id, unidad_id, precio
```

Decisions that shape the schema:

- One sale may contain several payments (mixed cash/card/transfer).
- Sales reference concrete units, never quantities.
- A return moves the unit to `defectuoso`; it never becomes sellable again.
- Sale creation runs inside a single database transaction.

## Roadmap

1. Scaffolding: frontend shell + auth skeleton (done).
2. Backend scaffolding: Laravel project, Sanctum, users/roles, login endpoint (done).
3. Inventory: IMEI units, manual registration, search, statuses (done).
4. Sales: cart by IMEI, mixed payments, atomic commit (done).
5. Receipt: printable 80 mm layout (done).
6. Returns: defective workflow (done).
7. Online store: public catalog, cart, orders and simulated payment (done). MercadoPago integration is pending its credentials.
