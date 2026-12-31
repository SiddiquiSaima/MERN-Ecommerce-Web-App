import { Router } from "express";
import { z } from "zod";
import { requireAdmin, requireUser } from "../middleware/auth.js";
import { Coupon } from "../models/coupon.js";
import { ORDER_STATUSES, Order } from "../models/order.js";
import { Product } from "../models/product.js";
import { HttpError } from "../utils/http-error.js";
import { calculatePricing } from "../utils/pricing.js";

const router = Router();
router.use(requireUser);

const text = z.string().trim().min(1).max(200);

const orderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid id"),
        quantity: z.number().int().min(1).max(1000),
      })
    )
    .min(1, "Your cart is empty")
    .max(50)
    .refine(
      (items) => new Set(items.map((i) => i.productId)).size === items.length,
      "The same product is listed twice"
    ),
  shippingInfo: z.object({
    address: text,
    city: text,
    state: text,
    country: text,
    pinCode: z.string().trim().regex(/^[A-Za-z0-9 -]{3,10}$/, "is not valid"),
  }),
  couponCode: z.string().trim().toUpperCase().max(25).optional(),
});

type Line = { product: unknown; quantity: number };

const returnStock = (lines: Line[]) =>
  Promise.all(
    lines.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.quantity } }))
  );

router.post("/", async (req, res) => {
  const { items, shippingInfo, couponCode } = orderSchema.parse(req.body);

  const coupon = couponCode ? await Coupon.findOne({ code: couponCode }) : null;
  if (couponCode && !coupon) throw new HttpError(400, "Invalid coupon");

  // Each update only succeeds if enough stock is left at that moment, so
  // two customers can't both buy the last item. Prices come from the
  // database, never from the browser.
  const lines = [];
  try {
    for (const { productId, quantity } of items) {
      const product = await Product.findOneAndUpdate(
        { _id: productId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } }
      );
      if (!product) {
        const existing = await Product.findById(productId);
        throw new HttpError(
          409,
          existing
            ? `Only ${existing.stock} of ${existing.name} left in stock`
            : "A product in your cart is no longer available"
        );
      }
      const { _id, name, photo, price } = product;
      lines.push({ product: _id, name, photo, price, quantity });
    }

    const order = await Order.create({
      user: req.user!._id,
      items: lines,
      shippingInfo,
      couponCode: coupon?.code,
      ...calculatePricing(lines, coupon?.amount),
    });
    res.status(201).json({ order });
  } catch (err) {
    await returnStock(lines);
    throw err;
  }
});

router.get("/mine", async (req, res) => {
  res.json({ orders: await Order.find({ user: req.user!._id }).sort({ createdAt: -1 }) });
});

router.get("/", requireAdmin, async (_req, res) => {
  res.json({ orders: await Order.find().sort({ createdAt: -1 }).populate("user", "name email") });
});

router.get("/:id", async (req, res) => {
  const order = await Order.findById(req.params.id);
  const isOwner = order?.user.equals(req.user!._id);
  // The same answer for "missing" and "not yours", so order ids can't be probed.
  if (!order || (!isOwner && req.user!.role !== "admin"))
    throw new HttpError(404, "Order not found");

  res.json({ order: await order.populate("user", "name email") });
});

router.patch("/:id/status", requireAdmin, async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new HttpError(404, "Order not found");

  const next = ORDER_STATUSES[ORDER_STATUSES.indexOf(order.status) + 1];
  if (!next) throw new HttpError(400, "This order is already delivered");

  // Matching the old status stops a double click from skipping a step.
  const updated = await Order.findOneAndUpdate(
    { _id: order._id, status: order.status },
    { status: next },
    { new: true }
  ).populate("user", "name email");
  if (!updated) throw new HttpError(409, "This order was just updated. Please reload.");
  res.json({ order: updated });
});

router.delete("/:id", requireAdmin, async (req, res) => {
  const order = await Order.findByIdAndDelete(req.params.id);
  if (!order) throw new HttpError(404, "Order not found");
  // Items that haven't left the warehouse go back on sale.
  if (order.status === "Processing") await returnStock(order.items);
  res.json({ message: "Order deleted" });
});

export default router;
