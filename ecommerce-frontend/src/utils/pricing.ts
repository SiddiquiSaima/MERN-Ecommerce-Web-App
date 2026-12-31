export const TAX_RATE = 0.18;
export const SHIPPING_CHARGES = 200;

type Line = { price: number; quantity: number };

// A preview for the customer. The backend works out the final amounts itself,
// in ecommerce-backend/src/utils/pricing.ts, so keep the two in step.
export const calculatePricing = (lines: Line[], couponAmount = 0) => {
  const subtotal = lines.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const tax = Math.round(subtotal * TAX_RATE);
  const shippingCharges = lines.length > 0 ? SHIPPING_CHARGES : 0;
  const discount = Math.min(couponAmount, subtotal);

  return {
    subtotal,
    tax,
    shippingCharges,
    discount,
    total: subtotal + tax + shippingCharges - discount,
  };
};
