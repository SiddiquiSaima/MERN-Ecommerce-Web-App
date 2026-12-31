import { Router } from "express";
import { Photo } from "../models/photo.js";
import { HttpError } from "../utils/http-error.js";

const router = Router();

router.get("/:id", async (req, res) => {
  const photo = await Photo.findById(req.params.id);
  if (!photo) throw new HttpError(404, "Photo not found");

  // A photo never changes: a new upload always gets a new address.
  res.set("Cache-Control", "public, max-age=31536000, immutable");
  res.type(photo.contentType).send(photo.data);
});

export default router;
