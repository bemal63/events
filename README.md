# Events

Local development stack:

- Frontend: Vite + React
- API: Express
- Database: PostgreSQL
- ORM: Prisma

## Run with Docker

```bash
docker compose up --build
```

Frontend: http://127.0.0.1:5174

API: http://127.0.0.1:3001

PostgreSQL from host: localhost:55432

## Prisma

Create a migration after changing `server/prisma/schema.prisma`:

```bash
docker compose exec server npx prisma migrate dev
```

Open Prisma Studio:

```bash
docker compose exec server npx prisma studio
```

## Local server without Docker

Create `server/.env` from `server/.env.example`, then:

```bash
cd server
npm install
npm run db:migrate
npm run start:dev
```

## Image storage

The post form uploads JPEG, PNG, WebP or GIF files (up to 10 MiB) using
`POST /upload` with an authenticated multipart request. Files receive unique
names and are stored in `server/uploads`. Posts store only `/uploads/<name>`
in PostgreSQL; the frontend resolves this path against the API URL.

With the provided Compose setup, `./server:/app` keeps uploaded files on the
host across container rebuilds and restarts. PostgreSQL uses the persistent
`postgres_data` volume. Back up both the database and `server/uploads`.
Uploaded files are public. Deleting a post currently does not delete its file;
failed publications after upload may also leave unused files.

## User profiles

Signed-in navigation is restored from `/auth/me` and updates immediately after
login, registration, profile edits or logout. `/profile` and `/create` require
an authenticated session. Existing accounts keep working with their email;
they can choose a separate unique login in their profile. Login accepts email
or login, case-insensitively.

`PATCH /auth/me` updates the current user's display name (`username`), login,
email and avatar path. Avatars use the same persistent upload storage as post
images. `PATCH /auth/password` requires the current password, stores a bcrypt
hash and invalidates earlier tokens while returning a new current session.

Run the local API integration check (creates and removes temporary users):

```bash
docker compose exec -T server node --test tests/profile.integration.test.js
```
