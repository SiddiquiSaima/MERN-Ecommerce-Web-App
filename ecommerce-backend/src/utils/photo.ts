import { Photo } from "../models/photo.js";
import { HttpError } from "./http-error.js";

// The type is read from the file's first bytes, because the name and
// content type sent by the browser can be faked.
const detectType = (data: Buffer) => {
  if (data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "image/jpeg";
  if (data.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return "image/png";
  if (data.toString("latin1", 0, 4) === "RIFF" && data.toString("latin1", 8, 12) === "WEBP")
    return "image/webp";
  return null;
};

export const savePhoto = async (data: Buffer) => {
  const contentType = detectType(data);
  if (!contentType) throw new HttpError(400, "Photo must be a JPEG, PNG or WebP image");

  const photo = await Photo.create({ data, contentType });
  return `/uploads/${photo.id}`;
};
