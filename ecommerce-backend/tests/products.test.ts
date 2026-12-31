import { rm } from "node:fs/promises";
import path from "node:path";
import request from "supertest";
import { afterAll, describe, expect, it } from "vitest";
import app from "../src/app.js";
import { UPLOAD_DIR } from "../src/utils/photo.js";
import { makeProduct, signedIn, useDatabase } from "./helpers.js";

useDatabase();

const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64"
);
const uploaded: string[] = [];
afterAll(() =>
  Promise.all(uploaded.map((p) => rm(path.join(UPLOAD_DIR, path.basename(p)), { force: true })))
);

const names = (res: request.Response) => res.body.products.map((p: { name: string }) => p.name);

describe("search", () => {
  it("filters by name, category and price, and sorts", async () => {
    await makeProduct({ name: "Red Shoes", price: 300 });
    await makeProduct({ name: "Blue Shoes", price: 100 });
    await makeProduct({ name: "Laptop", price: 900, category: "laptops" });
    const get = (query: object) => request(app).get("/api/products").query(query).expect(200);

    expect(names(await get({ search: "shoes", sort: "asc" }))).toEqual(["Blue Shoes", "Red Shoes"]);
    expect(names(await get({ sort: "dsc" }))[0]).toBe("Laptop");
    expect(names(await get({ category: "laptops" }))).toEqual(["Laptop"]);
    expect(names(await get({ maxPrice: 100 }))).toEqual(["Blue Shoes"]);
    expect(names(await get({ search: ".*" }))).toEqual([]);
  });

  it("splits results into pages without repeats", async () => {
    for (let i = 0; i < 10; i++) await makeProduct({ name: `Item ${i}` });
    const first = await request(app).get("/api/products?sort=asc&page=1");
    const second = await request(app).get("/api/products?sort=asc&page=2");
    expect(first.body.totalPages).toBe(2);
    expect(new Set([...names(first), ...names(second)]).size).toBe(10);
  });

  it("rejects bad input", async () => {
    await request(app).get("/api/products?page=0").expect(400);
    await request(app).get("/api/products/not-an-id").expect(400);
    await request(app).get("/api/products/64b000000000000000000000").expect(404);
  });
});

describe("managing products", () => {
  const details = { name: "Bag", price: "500", stock: "3", category: "Bags" };

  it("creates, updates and deletes with a photo", async () => {
    const admin = await signedIn("admin@example.com", "admin");
    const created = await admin
      .post("/api/products")
      .field(details)
      .attach("photo", png, "bag.png")
      .expect(201);
    const { _id, photo } = created.body.product;
    uploaded.push(photo);
    expect(created.body.product).toMatchObject({ category: "bags", price: 500 });
    await request(app).get(photo).expect(200).expect("Content-Type", /png/);

    const updated = await admin.put(`/api/products/${_id}`).field({ ...details, stock: "9" });
    expect(updated.body.product).toMatchObject({ stock: 9, photo });

    await admin.delete(`/api/products/${_id}`).expect(200);
    await request(app).get(`/api/products/${_id}`).expect(404);
  });

  it("needs a real image and valid details", async () => {
    const admin = await signedIn("admin@example.com", "admin");
    await admin.post("/api/products").field(details).expect(400);
    await admin
      .post("/api/products")
      .field(details)
      .attach("photo", Buffer.from("<script>"), "bag.png")
      .expect(400);
    await admin
      .post("/api/products")
      .field({ ...details, price: "-5" })
      .attach("photo", png, "bag.png")
      .expect(400);
  });

  it("is blocked for customers", async () => {
    const user = await signedIn();
    const { id } = await makeProduct();
    await user.delete(`/api/products/${id}`).expect(403);
    await user.put(`/api/products/${id}`).field(details).expect(403);
  });
});
