import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../src/app.js";
import { Coupon } from "../src/models/coupon.js";
import { Order } from "../src/models/order.js";
import { Product } from "../src/models/product.js";
import { makeProduct, shippingInfo, signedIn, useDatabase } from "./helpers.js";

useDatabase();

const order = (productId: string, quantity = 1, extra = {}) => ({
  items: [{ productId, quantity }],
  shippingInfo,
  ...extra,
});
const stockOf = async (id: string) => (await Product.findById(id))!.stock;

describe("placing an order", () => {
  it("uses database prices, applies the coupon and reduces stock", async () => {
    const user = await signedIn();
    const { id } = await makeProduct();
    await Coupon.create({ code: "SAVE400", amount: 400 });

    const res = await user
      .post("/api/orders")
      .send({ ...order(id, 2, { couponCode: "save400" }), total: 1 })
      .expect(201);
    expect(res.body.order).toMatchObject({
      subtotal: 2000,
      tax: 360,
      shippingCharges: 200,
      discount: 400,
      total: 2160,
      status: "Processing",
    });
    expect(await stockOf(id)).toBe(3);
  });

  it("never sells more than the stock, even at the same moment", async () => {
    const user = await signedIn();
    const { id } = await makeProduct({ stock: 3 });
    const results = await Promise.all(
      Array.from({ length: 8 }, () => user.post("/api/orders").send(order(id)))
    );
    expect(results.filter((r) => r.status === 201)).toHaveLength(3);
    expect(results.filter((r) => r.status === 409)).toHaveLength(5);
    expect(await stockOf(id)).toBe(0);
  });

  it("puts stock back if another item is unavailable", async () => {
    const user = await signedIn();
    const a = await makeProduct();
    const b = await makeProduct({ stock: 0 });
    await user
      .post("/api/orders")
      .send({
        items: [
          { productId: a.id, quantity: 2 },
          { productId: b.id, quantity: 1 },
        ],
        shippingInfo,
      })
      .expect(409);
    expect(await stockOf(a.id)).toBe(5);
    expect(await Order.countDocuments()).toBe(0);
  });

  it("rejects bad orders", async () => {
    const { id } = await makeProduct();
    await request(app).post("/api/orders").send(order(id)).expect(401);
    const user = await signedIn();
    await user.post("/api/orders").send(order(id, 0)).expect(400);
    await user.post("/api/orders").send(order(id, 1, { couponCode: "NOPE" })).expect(400);
    await user.post("/api/orders").send({ items: [], shippingInfo }).expect(400);
    expect(await stockOf(id)).toBe(5);
  });
});

describe("viewing and managing orders", () => {
  it("shows an order only to its owner and admins", async () => {
    const owner = await signedIn("owner@example.com");
    const { id } = await makeProduct();
    const orderId = (await owner.post("/api/orders").send(order(id))).body.order._id;

    await owner.get(`/api/orders/${orderId}`).expect(200);
    const other = await signedIn("other@example.com");
    await other.get(`/api/orders/${orderId}`).expect(404);
    expect((await other.get("/api/orders/mine")).body.orders).toEqual([]);
    const admin = await signedIn("admin@example.com", "admin");
    await admin.get(`/api/orders/${orderId}`).expect(200);
  });

  it("moves through each status and stops at delivered", async () => {
    const admin = await signedIn("admin@example.com", "admin");
    const { id } = await makeProduct();
    const orderId = (await admin.post("/api/orders").send(order(id))).body.order._id;
    const advance = () => admin.patch(`/api/orders/${orderId}/status`);

    expect((await advance()).body.order.status).toBe("Shipped");
    expect((await advance()).body.order.status).toBe("Delivered");
    await advance().expect(400);
  });

  it("returns stock only when deleting an order that hasn't shipped", async () => {
    const admin = await signedIn("admin@example.com", "admin");
    const { id } = await makeProduct();
    const place = async () => (await admin.post("/api/orders").send(order(id))).body.order._id;

    await admin.delete(`/api/orders/${await place()}`).expect(200);
    expect(await stockOf(id)).toBe(5);

    const shipped = await place();
    await admin.patch(`/api/orders/${shipped}/status`).expect(200);
    await admin.delete(`/api/orders/${shipped}`).expect(200);
    expect(await stockOf(id)).toBe(4);
  });
});

describe("coupons and stats", () => {
  it("creates, checks and deletes coupons", async () => {
    const admin = await signedIn("admin@example.com", "admin");
    const created = await admin.post("/api/coupons").send({ code: "new-10", amount: 10 });
    expect(created.body.coupon.code).toBe("NEW-10");
    await admin.post("/api/coupons").send({ code: "NEW-10", amount: 5 }).expect(409);
    expect((await request(app).get("/api/coupons/check/new-10")).body.amount).toBe(10);
    await admin.delete(`/api/coupons/${created.body.coupon._id}`).expect(200);
    await request(app).get("/api/coupons/check/NEW-10").expect(404);
  });

  it("adds up the store's numbers", async () => {
    const admin = await signedIn("admin@example.com", "admin");
    const { id } = await makeProduct();
    await makeProduct({ name: "Sold out", stock: 0, category: "bags" });
    await admin.post("/api/orders").send(order(id)).expect(201);

    const { body } = await admin.get("/api/stats").expect(200);
    expect(body.totals).toEqual({ revenue: 1380, orders: 1, users: 1, products: 2 });
    expect(body.monthly.revenue).toHaveLength(12);
    expect(body.monthly.revenue[11]).toBe(1380);
    expect(body.categories).toEqual({ bags: 1, shoes: 1 });
    expect(body.stock).toEqual({ inStock: 1, outOfStock: 1 });
    expect(body.ages).toEqual({ under20: 0, from20To40: 1, over40: 0 });
  });
});
