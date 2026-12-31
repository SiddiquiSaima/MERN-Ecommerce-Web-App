import cookieParser from "cookie-parser";
import express from "express";
import helmet from "helmet";
import { existsSync } from "node:fs";
import path from "node:path";
import { config } from "./config.js";
import { loadUser } from "./middleware/auth.js";
import { errorHandler, notFound } from "./middleware/errors.js";
import authRoutes from "./routes/auth.js";
import couponRoutes from "./routes/coupons.js";
import orderRoutes from "./routes/orders.js";
import photoRoutes from "./routes/photos.js";
import productRoutes from "./routes/products.js";
import reviewRoutes from "./routes/reviews.js";
import statsRoutes from "./routes/stats.js";
import userRoutes from "./routes/users.js";

const app = express();

// The host's proxy passes on each visitor's address, which the login limiter needs.
if (config.NODE_ENV === "production") app.set("trust proxy", 1);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: { "img-src": ["'self'", "data:", "https:"], "upgrade-insecure-requests": null },
    },
  })
);
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

app.use("/uploads", photoRoutes);

app.use("/api", loadUser);
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes, reviewRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/users", userRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api", notFound);

// After "npm run build" in the frontend, this one server runs the whole app.
const frontend = path.resolve("../ecommerce-frontend/dist");
if (existsSync(frontend)) {
  app.use(express.static(frontend));
  app.get("/{*path}", (_req, res) => res.sendFile(path.join(frontend, "index.html")));
}

app.use(notFound);
app.use(errorHandler);

export default app;
