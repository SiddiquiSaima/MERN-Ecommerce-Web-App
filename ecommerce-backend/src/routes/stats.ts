import { Router } from "express";
import { Model } from "mongoose";
import { requireAdmin } from "../middleware/auth.js";
import { Order } from "../models/order.js";
import { Product } from "../models/product.js";
import { User } from "../models/user.js";

const router = Router();

// The last 12 months as "YYYY-MM", oldest first (UTC, like MongoDB's dates).
const lastMonths = () => {
  const now = new Date();
  return Array.from({ length: 12 }, (_, i) =>
    new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11 + i, 1)).toISOString().slice(0, 7)
  );
};

const byMonth = async (
  source: Model<any>,
  months: string[],
  value: unknown = 1
): Promise<number[]> => {
  const rows = await source.aggregate<{ _id: string; total: number }>([
    { $match: { createdAt: { $gte: new Date(`${months[0]}-01T00:00:00Z`) } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
        total: { $sum: value },
      },
    },
  ]);
  const totals = new Map(rows.map((r) => [r._id, r.total]));
  return months.map((m) => totals.get(m) ?? 0);
};

const countBy = async (
  source: Model<any>,
  field: string
): Promise<Record<string, number>> => {
  const rows = await source.aggregate<{ _id: string; count: number }>([
    { $group: { _id: `$${field}`, count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);
  return Object.fromEntries(rows.map((r) => [r._id, r.count]));
};

router.get("/", requireAdmin, async (_req, res) => {
  const months = lastMonths();
  const yearsAgo = (years: number) => {
    const date = new Date();
    date.setFullYear(date.getFullYear() - years);
    return date;
  };

  const [
    [revenue], orders, users, products, outOfStock,
    monthlyOrders, monthlyRevenue, monthlyDiscount, monthlyUsers, monthlyProducts,
    status, categories, gender, roles, under20, over40, latestOrders,
  ] = await Promise.all([
    Order.aggregate<{ total: number }>([{ $group: { _id: null, total: { $sum: "$total" } } }]),
    Order.countDocuments(),
    User.countDocuments(),
    Product.countDocuments(),
    Product.countDocuments({ stock: 0 }),
    byMonth(Order, months),
    byMonth(Order, months, "$total"),
    byMonth(Order, months, "$discount"),
    byMonth(User, months),
    byMonth(Product, months),
    countBy(Order, "status"),
    countBy(Product, "category"),
    countBy(User, "gender"),
    countBy(User, "role"),
    User.countDocuments({ dob: { $gt: yearsAgo(20) } }),
    User.countDocuments({ dob: { $lte: yearsAgo(40) } }),
    Order.find().sort({ createdAt: -1 }).limit(5),
  ]);

  res.json({
    totals: { revenue: revenue?.total ?? 0, orders, users, products },
    months,
    monthly: {
      orders: monthlyOrders,
      revenue: monthlyRevenue,
      discount: monthlyDiscount,
      users: monthlyUsers,
      products: monthlyProducts,
    },
    status,
    categories,
    gender,
    roles,
    stock: { inStock: products - outOfStock, outOfStock },
    ages: { under20, from20To40: users - under20 - over40, over40 },
    latestOrders,
  });
});

export default router;
