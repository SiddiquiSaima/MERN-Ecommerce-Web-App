import { Schema, model } from "mongoose";

const couponSchema = new Schema(
  {
    code: { type: String, required: true, unique: true },
    amount: { type: Number, required: true, min: 1 },
  },
  { timestamps: true }
);

export const Coupon = model("Coupon", couponSchema);
