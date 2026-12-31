import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../src/app.js";
import { User } from "../src/models/user.js";
import { newUser, signedIn, useDatabase } from "./helpers.js";

useDatabase();

describe("accounts", () => {
  it("registers, stays signed in, and logs out", async () => {
    const agent = await signedIn("a@example.com");
    const me = await agent.get("/api/auth/me").expect(200);
    expect(me.body.user).toMatchObject({ email: "a@example.com", role: "user" });

    await agent.post("/api/auth/logout").expect(200);
    expect((await agent.get("/api/auth/me")).body.user).toBeNull();
  });

  it("never returns or stores the plain password", async () => {
    const res = await request(app).post("/api/auth/register").send(newUser("a@example.com"));
    expect(JSON.stringify(res.body)).not.toMatch(/password/i);
    const saved = await User.findOne().select("+passwordHash");
    expect(saved!.passwordHash).not.toContain("correct-password");
  });

  it("can't be used to become an admin", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ ...newUser("a@example.com"), role: "admin" });
    expect(res.body.user.role).toBe("user");
  });

  it("rejects repeated emails, even in different case", async () => {
    await signedIn("a@example.com");
    await request(app).post("/api/auth/register").send(newUser("A@Example.com")).expect(409);
  });

  it("logs in with the right password only", async () => {
    await signedIn("a@example.com");
    const login = (password: unknown) =>
      request(app).post("/api/auth/login").send({ email: "a@example.com", password });
    await login("correct-password").expect(200);
    await login("wrong-password").expect(401);
    await login({ $gt: "" }).expect(400);
  });

  it("ignores a forged token", async () => {
    const res = await request(app).get("/api/auth/me").set("Cookie", "token=forged");
    expect(res.body.user).toBeNull();
  });
});

describe("admin routes", () => {
  it.each(["/api/users", "/api/stats", "/api/orders", "/api/coupons", "/api/products/all"])(
    "%s is for admins only",
    async (url) => {
      await request(app).get(url).expect(401);
      await (await signedIn("user@example.com")).get(url).expect(403);
      await (await signedIn("admin@example.com", "admin")).get(url).expect(200);
    }
  );

  it("lets an admin delete others but not themselves", async () => {
    const other = await signedIn("other@example.com");
    const admin = await signedIn("admin@example.com", "admin");
    const { users } = (await admin.get("/api/users")).body;
    const id = (email: string) => users.find((u: { email: string }) => u.email === email)._id;

    await admin.delete(`/api/users/${id("admin@example.com")}`).expect(400);
    await admin.delete(`/api/users/${id("other@example.com")}`).expect(200);
    expect((await other.get("/api/auth/me")).body.user).toBeNull();
  });
});
