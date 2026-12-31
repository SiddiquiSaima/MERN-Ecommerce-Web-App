import { Schema, model } from "mongoose";

export const ORDER_STATUSES = ["Processing", "Shipped", "Delivered"] as const;

const money = { type: Number, required: true, min: 0 };
const text = { type: String, required: true };

const orderSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    // Name, photo and price are copied so that later product edits
    // don't change old orders.
    items: [
      {
        _id: false,
        product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
        name: text,
        photo: text,
        price: money,
        quantity: { type: Number, required: true, min: 1 },
      },
    ],
    shippingInfo: {
      address: text,
      city: text,
      state: text,
      country: text,
      pinCode: text,
    },
    subtotal: money,
    tax: money,
    shippingCharges: money,
    discount: money,
    total: money,
    couponCode: String,
    paymentMethod: { type: String, enum: ["Cash on delivery"], default: "Cash on delivery" },
    status: { type: String, enum: ORDER_STATUSES, default: "Processing", required: true },
  },
  { timestamps: true }
);

export const Order = model("Order", orderSchema);
