import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { config } from "./config.js";
import { Coupon } from "./models/coupon.js";
import { Product } from "./models/product.js";
import { User } from "./models/user.js";

const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?w=800&q=80`;

const products = [
  { name: "Puma Running Shoes", category: "shoes", price: 2999, stock: 25, photo: unsplash("1542291026-7eec264c27ff"), description: "Lightweight running shoes with a cushioned sole." },
  { name: "MacBook Air", category: "laptops", price: 92900, stock: 10, photo: "https://m.media-amazon.com/images/I/71TPda7cwUL._SX679_.jpg", description: "Thin and light laptop with all-day battery life." },
  { name: "Wireless Headphones", category: "audio", price: 7499, stock: 18, photo: unsplash("1505740420928-5e560c06d30e"), description: "Over-ear headphones with soft cushions." },
  { name: "Smart Watch", category: "watches", price: 4999, stock: 12, photo: unsplash("1523275335684-37898b6baf30"), description: "Minimal smart watch with a white strap." },
  { name: "Instant Camera", category: "cameras", price: 8999, stock: 6, photo: unsplash("1526170375885-4d8ecf77b99f"), description: "Take and print photos in seconds." },
  { name: "Blue Denim Jeans", category: "clothing", price: 1799, stock: 40, photo: unsplash("1542272604-787c3835535d"), description: "Regular fit denim for everyday wear." },
];

const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8)
  throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters) in .env first");

await mongoose.connect(config.MONGO_URI, { serverSelectionTimeoutMS: 5000 });

// Runs on every deploy, so it must never bring back things an admin deleted.
if (!(await User.exists({ role: "admin" })) && !(await Product.exists({}))) {
  await Product.insertMany(products);
  await Coupon.updateOne({ code: "SAVE400" }, { $setOnInsert: { amount: 400 } }, { upsert: true });
}

if (!(await User.exists({ email: ADMIN_EMAIL.toLowerCase() })))
  await User.create({
    name: "Store Admin",
    email: ADMIN_EMAIL,
    passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 10),
    role: "admin",
    gender: "other",
    dob: new Date("2000-01-01"),
  });

console.log("Sample products, coupon and admin account are ready");
await mongoose.disconnect();
