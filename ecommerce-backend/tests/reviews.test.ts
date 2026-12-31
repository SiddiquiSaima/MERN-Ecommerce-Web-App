import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../src/app.js";
import { Order } from "../src/models/order.js";
import { Review } from "../src/models/review.js";
import { makeProduct, shippingInfo, signedIn, useDatabase } from "./helpers.js";

useDatabase();

const buyer = async (productId: string, email = "buyer@example.com", status = "Delivered") => {
  const agent = await signedIn(email);
  const res = await agent
    .post("/api/orders")
    .send({ items: [{ productId, quantity: 1 }], shippingInfo })
    .expect(201);
  await Order.updateOne({ _id: res.body.order._id }, { status });
  return agent;
};

describe("reviews", () => {
  it("shows the average and only the reviewer's name", async () => {
    const { id } = await makeProduct();
    const url = `/api/products/${id}/reviews`;
    const first = await buyer(id, "a@example.com");
    const second = await buyer(id, "b@example.com");
    await first.put(url).send({ rating: 5, comment: "Great" }).expect(200);
    await second.put(url).send({ rating: 2 }).expect(200);

    const { body } = await request(app).get(url).expect(200);
    expect(body).toMatchObject({ average: 3.5, count: 2, canReview: false });
    expect(Object.keys(body.reviews[0].user).sort()).toEqual(["_id", "name"]);
    expect((await first.get(url)).body.canReview).toBe(true);
  });

  it("only accepts customers who received the product", async () => {
    const { id } = await makeProduct();
    const url = `/api/products/${id}/reviews`;
    await request(app).put(url).send({ rating: 5 }).expect(401);
    const waiting = await buyer(id, "waiting@example.com", "Shipped");
    await waiting.put(url).send({ rating: 5 }).expect(403);
    expect(await Review.countDocuments()).toBe(0);
  });

  it("replaces an earlier review and rejects bad ratings", async () => {
    const { id } = await makeProduct();
    const url = `/api/products/${id}/reviews`;
    const agent = await buyer(id);
    await agent.put(url).send({ rating: 1 }).expect(200);
    await agent.put(url).send({ rating: 4 }).expect(200);
    for (const rating of [0, 6, 2.5, "5"]) await agent.put(url).send({ rating }).expect(400);
    expect((await agent.get(url)).body).toMatchObject({ average: 4, count: 1 });
  });

  it("can be deleted by its writer or an admin, but nobody else", async () => {
    const { id } = await makeProduct();
    const url = `/api/products/${id}/reviews`;
    const agent = await buyer(id);
    const write = async () => (await agent.put(url).send({ rating: 3 })).body.review._id;

    const other = await signedIn("other@example.com");
    await other.delete(`${url}/${await write()}`).expect(403);
    await agent.delete(`${url}/${await write()}`).expect(200);
    const admin = await signedIn("admin@example.com", "admin");
    await admin.delete(`${url}/${await write()}`).expect(200);
    expect(await Review.countDocuments()).toBe(0);
  });

  it("are removed with their product or customer", async () => {
    const admin = await signedIn("admin@example.com", "admin");
    const kept = await makeProduct();
    const removed = await makeProduct();
    const a = await buyer(kept.id, "a@example.com");
    const b = await buyer(removed.id, "b@example.com");
    await a.put(`/api/products/${kept.id}/reviews`).send({ rating: 3 }).expect(200);
    await b.put(`/api/products/${removed.id}/reviews`).send({ rating: 3 }).expect(200);

    await admin.delete(`/api/products/${removed.id}`).expect(200);
    expect(await Review.countDocuments()).toBe(1);
    const { user } = (await a.get("/api/auth/me")).body;
    await admin.delete(`/api/users/${user._id}`).expect(200);
    expect(await Review.countDocuments()).toBe(0);
  });
});
