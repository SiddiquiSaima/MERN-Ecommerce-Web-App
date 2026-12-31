import { Router } from "express";
import { z } from "zod";
import { requireAdmin } from "../middleware/auth.js";
import { Coupon } from "../models/coupon.js";
import { HttpError } from "../utils/http-error.js";

const router = Router();

const couponSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9_-]{4,25}$/, "use 4 to 25 letters, numbers, - or _"),
  amount: z.coerce.number().int().min(1).max(1_000_000),
});

router.get("/check/:code", async (req, res) => {
  const coupon = await Coupon.findOne({ code: req.params.code.trim().toUpperCase() });
  if (!coupon) throw new HttpError(404, "Invalid coupon");
  res.json({ code: coupon.code, amount: coupon.amount });
});

router.get("/", requireAdmin, async (_req, res) => {
  res.json({ coupons: await Coupon.find().sort({ createdAt: -1 }) });
});

router.post("/", requireAdmin, async (req, res) => {
  const details = couponSchema.parse(req.body);
  if (await Coupon.exists({ code: details.code }))
    throw new HttpError(409, "This coupon already exists");
  res.status(201).json({ coupon: await Coupon.create(details) });
});

router.delete("/:id", requireAdmin, async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) throw new HttpError(404, "Coupon not found");
  res.json({ message: "Coupon deleted" });
});

export default router;
