# MERN Ecommerce Web App

An online store built with MongoDB, Express, React and Node.js, in TypeScript.

## Features

**Customers**
- Search products, filter by category and price, sort, and browse by page
- Cart that is remembered between visits, with coupons
- Register, log in, order with cash on delivery, and follow the order's status
- Rate and review products after they are delivered

**Admins**
- Dashboard and charts built from real store data
- Add, edit and delete products, with photo upload
- Move orders from processing to shipped to delivered
- Create and delete coupons, and manage customers

**How it stays safe and correct**
- Passwords are hashed with bcrypt, and sessions use an HTTP-only cookie
- Prices and totals are worked out on the server, never taken from the browser
- Stock is reserved atomically, so two customers can't buy the same last item
- Every admin request is checked on the server

## Run it

You need Node.js 22.12 or newer, and MongoDB running on your computer.

**1. Backend**

```bash
cd ecommerce-backend
npm install
```

Copy `.env.example` to `.env`, then set `JWT_SECRET` and `ADMIN_PASSWORD`.

```bash
npm run seed
npm run dev
```

`npm run seed` adds sample products, the `SAVE400` coupon and your admin account.

**2. Frontend**, in a second terminal

```bash
cd ecommerce-frontend
npm install
npm run dev
```

Open http://localhost:5173.

To run everything from one server instead, run `npm run build` in both folders, then `npm start` in `ecommerce-backend`, and open http://localhost:4000.

## Tests

With MongoDB running:

```bash
cd ecommerce-backend
npm test
```

GitHub runs these tests, the type checks, lint and both builds on every pull request.

The tests use their own database, `mern_ecommerce_test`, and clear it on each run.

## Put it online

`render.yaml` sets up free hosting on [Render](https://render.com), with a free [MongoDB Atlas](https://www.mongodb.com/atlas) database.

1. In Atlas, create a free cluster and a database user, and allow access from anywhere (`0.0.0.0/0`), because Render's free plan has no fixed address.
2. In Atlas, choose Connect, then Drivers, and pick an older Node.js version (2.2.12 or later) to get the address that starts with `mongodb://`. Put your password in it, and `mern_ecommerce` as the database name.
3. In Render, choose New, then Blueprint, and select this repository.
4. Enter `MONGO_URI` (the Atlas address), `ADMIN_EMAIL` and `ADMIN_PASSWORD` (8 or more characters). Render creates `JWT_SECRET` itself.

A free Render site goes to sleep when nobody uses it, so the first visit can take about a minute.

## Limits

- Cash on delivery is the only payment method.
- Mongoose is pinned to 8.9 because newer versions need MongoDB 4.2 or later. `npm audit` therefore still lists MongoDB driver warnings. They affect `mongodb+srv://` addresses, OIDC login and the `timeoutMS` option, none of which this app uses by default. **With a cloud database such as MongoDB Atlas, use the longer address that starts with `mongodb://`, not `mongodb+srv://`.**
