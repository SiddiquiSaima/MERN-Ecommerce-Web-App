import bcrypt from "bcryptjs";
import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { config } from "../config.js";
import { signIn, signOut } from "../middleware/auth.js";
import { User, UserDocument } from "../models/user.js";
import { HttpError } from "../utils/http-error.js";

const router = Router();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  skip: () => config.NODE_ENV === "test",
  message: { message: "Too many attempts. Try again in 15 minutes." },
});

const email = z.string().trim().toLowerCase().email();

const registerSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email,
  // bcrypt ignores everything after 72 bytes.
  password: z
    .string()
    .min(8, "must be at least 8 characters")
    .refine((p) => Buffer.byteLength(p) <= 72, "is too long"),
  gender: z.enum(["male", "female", "other"]),
  dob: z.coerce.date().max(new Date(), "must be in the past"),
});

const loginSchema = z.object({ email, password: z.string().min(1).max(200) });

const publicUser = (user: UserDocument) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

const isDuplicate = (err: unknown) =>
  typeof err === "object" && err !== null && "code" in err && err.code === 11000;

// Compared against when the email is unknown, so that both cases take
// the same time and don't reveal which emails are registered.
const dummyHash = bcrypt.hashSync("unused", 10);

router.post("/register", limiter, async (req, res) => {
  const { password, ...details } = registerSchema.parse(req.body);
  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const user = await User.create({ ...details, passwordHash });
    signIn(res, user.id);
    res.status(201).json({ user: publicUser(user) });
  } catch (err) {
    if (isDuplicate(err)) throw new HttpError(409, "This email is already registered");
    throw err;
  }
});

router.post("/login", limiter, async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);
  const user = await User.findOne({ email }).select("+passwordHash");
  const matches = await bcrypt.compare(password, user?.passwordHash ?? dummyHash);
  if (!user || !matches) throw new HttpError(401, "Wrong email or password");

  signIn(res, user.id);
  res.json({ user: publicUser(user) });
});

router.post("/logout", (_req, res) => {
  signOut(res);
  res.json({ message: "Logged out" });
});

router.get("/me", (req, res) => {
  res.json({ user: req.user ? publicUser(req.user) : null });
});

export default router;
