# CELL-PHONE — Sales system

Single-store mobile phone sales system. Every handset is tracked as an individual
IMEI-serialized unit, so sales, returns and defective stock stay traceable.

## Repository layout

| Path        | Stack                                                                  |
| ----------- | ---------------------------------------------------------------------- |
| `frontend/` | React 19 + TypeScript + Vite, Tailwind CSS v4, React Router, TanStack Query |
| `backend/`  | Laravel 12 REST API + Sanctum (not scaffolded yet)                      |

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

### API (phase 1)

| Method | Route        | Auth        | Purpose                    |
| ------ | ------------ | ----------- | -------------------------- |
| `POST` | `/api/login` | guest       | Start a stateful session   |
| `GET`  | `/api/user`  | sanctum     | Current user profile       |
| `POST` | `/api/logout`| sanctum     | End the session            |

Roles are stored as a string column and cast to `App\Enums\UserRole`
(`admin`, `vendedor`, `cajero`). New accounts default to `vendedor`.

## Domain model (planned)

```
users        id, name, email, password, role (admin | vendedor | cajero)
modelos      id, marca, modelo, gama
unidades     id, imei UNIQUE, modelo_id, costo, precio,
             estado (disponible | vendido | defectuoso)
ventas       id, numero, user_id, fecha, total, estado
venta_items  id, venta_id, unidad_id, precio
pagos        id, venta_id, metodo, monto, referencia
devoluciones id, venta_id, unidad_id, motivo, fecha
```

Decisions that shape the schema:

- One sale may contain several payments (mixed cash/card/transfer).
- Sales reference concrete units, never quantities.
- A return moves the unit to `defectuoso`; it never becomes sellable again.
- Sale creation runs inside a single database transaction.

## Roadmap

1. Scaffolding: frontend shell + auth skeleton (done).
2. Backend scaffolding: Laravel project, Sanctum, users/roles, login endpoint (done).
3. Inventory: IMEI units, manual registration, search, statuses.
4. Sales: cart by IMEI, mixed payments, atomic commit.
5. Receipt: printable 80 mm layout.
6. Returns: defective workflow.
