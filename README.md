# Smart Incentive Calculator with Dynamic Slab Admin Panel

Production-ready full-stack Toyota dealership incentive management platform with role-based access for Admin and Sales Officer.

## Tech Stack

- Frontend: React (Vite), Tailwind CSS, React Router, Axios, React Hook Form, Recharts, React Toastify
- Backend: Node.js, Express.js, MongoDB Atlas, Mongoose, JWT, bcryptjs
- Deployment targets: Vercel (client), Render (server)

## Features

- JWT authentication and protected routes
- RBAC with `admin` and `sales_officer`
- Admin modules
1. Car model management (CRUD + search + pagination)
2. Dynamic incentive slab management with overlap validation
3. Sales officer management (CRUD + password reset)
4. Dashboard analytics cards and Recharts line charts
5. Reports with employee/month/year filters
- Sales officer modules
1. Monthly sales entry by car model
2. Real-time incentive calculator while typing quantities
3. Sales and incentive history

## Project Structure

```text
client/
  src/
    components/
    pages/
    layouts/
    services/
    hooks/
    utils/
    context/
server/
  controllers/
  routes/
  models/
  middleware/
  config/
  utils/
  seed/
```

## Quick Start

### 1) Install dependencies

```bash
npm install
npm install --prefix server
npm install --prefix client
```

### 2) Configure environment

- Copy `server/.env.example` to `server/.env` and fill values.
- Copy `client/.env.example` to `client/.env`.

Required server vars:

- `PORT`
- `NODE_ENV`
- `MONGO_URI`
- `JWT_SECRET`
- `CLIENT_URL`

Required client vars:

- `VITE_API_URL` (example: `http://localhost:5000/api`)

### 3) Seed initial data

```bash
npm run seed
```

Seed inserts:

- Default admin: `admin@dealership.com` / `Admin@123`
- Slabs:
1. `1-3` => `1000`
2. `4-7` => `2000`
3. `8+` => `3500`

### 4) Run app

```bash
npm run dev
```

- Client: `http://localhost:5173`
- Server: `http://localhost:5000`

## API Endpoints

### Auth

- `POST /api/auth/login`

### Users (admin)

- `GET /api/users`
- `POST /api/users`
- `PUT /api/users/:id`
- `DELETE /api/users/:id`
- `POST /api/users/:id/reset-password`

### Car Models

- `GET /api/models`
- `POST /api/models`
- `PUT /api/models/:id`
- `DELETE /api/models/:id`

### Slabs

- `GET /api/slabs`
- `POST /api/slabs`
- `PUT /api/slabs/:id`
- `DELETE /api/slabs/:id`

### Sales

- `GET /api/sales`
- `POST /api/sales`
- `GET /api/sales/:id`

### Analytics

- `GET /api/analytics/dashboard`

## Validation Rules

- Slabs cannot overlap.
- `incentivePerCar` must be positive.
- `minCars` required.
- `maxCars` optional only for open-ended last slab.
- Sales month/year required and quantities must be non-negative.

## Build

```bash
npm run build
```

## Deployment

Detailed guide: see `DEPLOYMENT.md`.
