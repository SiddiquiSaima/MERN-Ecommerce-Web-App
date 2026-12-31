import { Schema, model } from "mongoose";

// Photos live in the database because free hosts wipe their disk on restart.
const photoSchema = new Schema({
  data: { type: Buffer, required: true },
  contentType: { type: String, required: true },
});

export const Photo = model("Photo", photoSchema);
