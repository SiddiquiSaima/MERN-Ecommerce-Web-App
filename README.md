# MERN Ecommerce Web App

An online store built with MongoDB, Express, React and Node.js, in TypeScript.

## Features

**Customers**
- Search products, filter by category and price, sort, and browse by page
- Cart that is remembered between visits, with coupons
- Register, log in, order with cash on delivery, and follow the order's status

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

The tests use their own database, `mern_ecommerce_test`, and clear it on each run.

## Limits

- Cash on delivery is the only payment method.
- Uploaded photos are stored on the server's disk, so a host that resets its disk will lose them.
- Mongoose is pinned to 8.9 because newer versions need MongoDB 4.2 or later. `npm audit` therefore still lists MongoDB driver warnings. They affect `mongodb+srv://` addresses, OIDC login and the `timeoutMS` option, none of which this app uses by default. **Before using a cloud database such as MongoDB Atlas, upgrade to Mongoose 9.**
