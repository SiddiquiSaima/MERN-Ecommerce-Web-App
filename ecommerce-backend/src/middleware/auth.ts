import { RequestHandler, Response } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { User, UserDocument } from "../models/user.js";
import { HttpError } from "../utils/http-error.js";

declare module "express-serve-static-core" {
  interface Request {
    user?: UserDocument;
  }
}

const COOKIE = "token";
const WEEK = 7 * 24 * 60 * 60;

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: config.NODE_ENV === "production",
} as const;

export const signIn = (res: Response, userId: string) => {
  const token = jwt.sign({}, config.JWT_SECRET, { subject: userId, expiresIn: WEEK });
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: WEEK * 1000 });
};

export const signOut = (res: Response) => {
  res.clearCookie(COOKIE, cookieOptions);
};

// Loads the user on every request, so deleting an account or changing its
// role takes effect immediately.
export const loadUser: RequestHandler = async (req, _res, next) => {
  const token = req.cookies?.[COOKIE];
  if (token) {
    let id: unknown;
    try {
      id = jwt.verify(token, config.JWT_SECRET, { algorithms: ["HS256"] }).sub;
    } catch {
      // Expired or invalid: carry on as signed out.
    }
    if (typeof id === "string") req.user = (await User.findById(id)) ?? undefined;
  }
  next();
};

export const requireUser: RequestHandler = (req, _res, next) => {
  if (!req.user) throw new HttpError(401, "Please log in first");
  next();
};

export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (!req.user) throw new HttpError(401, "Please log in first");
  if (req.user.role !== "admin") throw new HttpError(403, "Admins only");
  next();
};
