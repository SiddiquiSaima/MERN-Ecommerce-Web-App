import { Router } from "express";
import { Types } from "mongoose";
import { z } from "zod";
import { requireUser } from "../middleware/auth.js";
import { Order } from "../models/order.js";
import { Product } from "../models/product.js";
import { Review } from "../models/review.js";
import { HttpError } from "../utils/http-error.js";

// Mounted at /api/products
const router = Router();
const LATEST = 50;

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).default(""),
});

const findProductId = async (id: unknown) => {
  const product = await Product.findById(id);
  if (!product) throw new HttpError(404, "Product not found");
  return product._id;
};

const hasReceived = async (user: Types.ObjectId, product: Types.ObjectId) =>
  !!(await Order.exists({ user, status: "Delivered", "items.product": product }));

router.get("/:id/reviews", async (req, res) => {
  const product = await findProductId(req.params.id);

  const [reviews, [summary], canReview] = await Promise.all([
    Review.find({ product }).sort({ updatedAt: -1, _id: 1 }).limit(LATEST).populate("user", "name"),
    Review.aggregate<{ average: number; count: number }>([
      { $match: { product } },
      { $group: { _id: null, average: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]),
    req.user ? hasReceived(req.user._id, product) : false,
  ]);

  res.json({
    reviews,
    average: summary?.average ?? 0,
    count: summary?.count ?? 0,
    canReview,
  });
});

// Reviewing the same product again replaces the first review.
router.put("/:id/reviews", requireUser, async (req, res) => {
  const details = reviewSchema.parse(req.body);
  const product = await findProductId(req.params.id);
  const user = req.user!._id;
  if (!(await hasReceived(user, product)))
    throw new HttpError(403, "You can review a product after it has been delivered to you");

  const review = await Review.findOneAndUpdate({ product, user }, details, {
    upsert: true,
    new: true,
    runValidators: true,
  });
  res.json({ review });
});

router.delete("/:id/reviews/:reviewId", requireUser, async (req, res) => {
  const review = await Review.findOne({ _id: req.params.reviewId, product: req.params.id });
  if (!review) throw new HttpError(404, "Review not found");
  if (!review.user.equals(req.user!._id) && req.user!.role !== "admin")
    throw new HttpError(403, "You can only delete your own review");

  await review.deleteOne();
  res.json({ message: "Review deleted" });
});

export default router;
