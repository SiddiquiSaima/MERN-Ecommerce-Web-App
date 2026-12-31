import { Router } from "express";
import { requireAdmin } from "../middleware/auth.js";
import { Review } from "../models/review.js";
import { User } from "../models/user.js";
import { HttpError } from "../utils/http-error.js";

const router = Router();
router.use(requireAdmin);

router.get("/", async (_req, res) => {
  res.json({ users: await User.find().sort({ createdAt: -1 }) });
});

router.delete("/:id", async (req, res) => {
  if (req.user!._id.equals(req.params.id))
    throw new HttpError(400, "You can't delete your own account");
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) throw new HttpError(404, "User not found");
  await Review.deleteMany({ user: user._id });
  res.json({ message: "User deleted" });
});

export default router;
