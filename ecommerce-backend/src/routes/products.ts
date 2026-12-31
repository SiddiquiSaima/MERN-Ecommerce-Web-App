import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import { requireAdmin } from "../middleware/auth.js";
import { Product } from "../models/product.js";
import { Review } from "../models/review.js";
import { HttpError } from "../utils/http-error.js";
import { savePhoto } from "../utils/photo.js";

const router = Router();
const PAGE_SIZE = 8;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
}).single("photo");

const productSchema = z.object({
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(2000).default(""),
  category: z.string().trim().toLowerCase().min(1).max(40),
  price: z.coerce.number().min(1).max(10_000_000),
  stock: z.coerce.number().int().min(0).max(1_000_000),
});

const searchSchema = z.object({
  search: z.string().trim().max(100).default(""),
  category: z.string().trim().toLowerCase().max(40).default(""),
  sort: z.enum(["", "asc", "dsc"]).default(""),
  maxPrice: z.coerce.number().min(0).optional(),
  page: z.coerce.number().int().min(1).default(1),
});

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

router.get("/", async (req, res) => {
  const { search, category, sort, maxPrice, page } = searchSchema.parse(req.query);

  const filter = {
    ...(search && { name: { $regex: escapeRegex(search), $options: "i" } }),
    ...(category && { category }),
    ...(maxPrice !== undefined && { price: { $lte: maxPrice } }),
  };

  const [products, count] = await Promise.all([
    Product.find(filter)
      // _id breaks ties, so pages never repeat or skip a product.
      .sort(sort ? { price: sort === "asc" ? 1 : -1, _id: 1 } : { createdAt: -1, _id: 1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE),
    Product.countDocuments(filter),
  ]);

  res.json({ products, totalPages: Math.max(1, Math.ceil(count / PAGE_SIZE)) });
});

router.get("/filters", async (_req, res) => {
  const [categories, [mostExpensive]] = await Promise.all([
    Product.distinct("category"),
    Product.find().sort({ price: -1 }).limit(1),
  ]);
  res.json({ categories: categories.sort(), maxPrice: mostExpensive?.price ?? 0 });
});

router.get("/all", requireAdmin, async (_req, res) => {
  res.json({ products: await Product.find().sort({ createdAt: -1, _id: 1 }) });
});

router.get("/:id", async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new HttpError(404, "Product not found");
  res.json({ product });
});

router.post("/", requireAdmin, upload, async (req, res) => {
  const details = productSchema.parse(req.body);
  if (!req.file) throw new HttpError(400, "Please add a photo");

  const photo = await savePhoto(req.file.buffer);
  const product = await Product.create({ ...details, photo });
  res.status(201).json({ product });
});

router.put("/:id", requireAdmin, upload, async (req, res) => {
  const details = productSchema.parse(req.body);
  const product = await Product.findById(req.params.id);
  if (!product) throw new HttpError(404, "Product not found");

  product.set(details);
  // The old photo is kept, because past orders still show it.
  if (req.file) product.photo = await savePhoto(req.file.buffer);
  await product.save();

  res.json({ product });
});

router.delete("/:id", requireAdmin, async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new HttpError(404, "Product not found");
  await Review.deleteMany({ product: product._id });
  res.json({ message: "Product deleted" });
});

export default router;
