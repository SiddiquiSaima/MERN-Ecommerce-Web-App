import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { HttpError } from "./http-error.js";

export const UPLOAD_DIR = path.resolve("uploads");

// The type is read from the file's first bytes, because the name and
// content type sent by the browser can be faked.
const detectExtension = (data: Buffer) => {
  if (data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "jpg";
  if (data.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return "png";
  if (data.toString("latin1", 0, 4) === "RIFF" && data.toString("latin1", 8, 12) === "WEBP")
    return "webp";
  return null;
};

export const savePhoto = async (data: Buffer) => {
  const extension = detectExtension(data);
  if (!extension) throw new HttpError(400, "Photo must be a JPEG, PNG or WebP image");

  await mkdir(UPLOAD_DIR, { recursive: true });
  const fileName = `${randomUUID()}.${extension}`;
  await writeFile(path.join(UPLOAD_DIR, fileName), data);
  return `/uploads/${fileName}`;
};
