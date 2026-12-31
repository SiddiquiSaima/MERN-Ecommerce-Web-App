import { ErrorRequestHandler, RequestHandler } from "express";
import mongoose from "mongoose";
import { MulterError } from "multer";
import { ZodError } from "zod";
import { HttpError } from "../utils/http-error.js";

export const notFound: RequestHandler = () => {
  throw new HttpError(404, "Not found");
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ message: err.message });
  } else if (err instanceof ZodError) {
    const [issue] = err.issues;
    const field = issue.path.join(".");
    res.status(400).json({ message: field ? `${field}: ${issue.message}` : issue.message });
  } else if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({ message: "Invalid id" });
  } else if (err instanceof MulterError) {
    res.status(400).json({
      message: err.code === "LIMIT_FILE_SIZE" ? "Photo must be under 5 MB" : err.message,
    });
  } else if (err?.type === "entity.parse.failed") {
    res.status(400).json({ message: "Invalid JSON" });
  } else {
    console.error(err);
    res.status(500).json({ message: "Something went wrong" });
  }
};
