import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, beforeEach } from "vitest";
import app from "../src/app.js";
import { Coupon } from "../src/models/coupon.js";
import { Order } from "../src/models/order.js";
import { Photo } from "../src/models/photo.js";
import { Product } from "../src/models/product.js";
import { Review } from "../src/models/review.js";
import { User } from "../src/models/user.js";

export const useDatabase = () => {
  beforeAll(async () => {
    const uri = process.env.MONGO_URI!;
    if (!uri.endsWith("_test")) throw new Error("Tests must use a _test database");
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
    await Promise.all([User.init(), Review.init()]);
  });

  beforeEach(async () => {
    await Promise.all([
      User.deleteMany(),
      Product.deleteMany(),
      Order.deleteMany(),
      Coupon.deleteMany(),
      Photo.deleteMany(),
      Review.deleteMany(),
    ]);
  });

  afterAll(() => mongoose.disconnect());
};

export const newUser = (email: string) => ({
  name: "Test Person",
  email,
  password: "correct-password",
  gender: "female",
  dob: "2000-01-01",
});

export const signedIn = async (email = "user@example.com", role: "user" | "admin" = "user") => {
  const agent = request.agent(app);
  await agent.post("/api/auth/register").send(newUser(email)).expect(201);
  if (role === "admin") await User.updateOne({ email }, { role });
  return agent;
};

export const makeProduct = (details = {}) =>
  Product.create({
    name: "Shoes",
    photo: "/uploads/shoes.png",
    price: 1000,
    stock: 5,
    category: "shoes",
    ...details,
  });

export const shippingInfo = {
  address: "1 Test Road",
  city: "Vadodara",
  state: "Gujarat",
  country: "India",
  pinCode: "390012",
};
