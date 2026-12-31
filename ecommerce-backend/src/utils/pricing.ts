export const TAX_RATE = 0.18;
export const SHIPPING_CHARGES = 200;

type Line = { price: number; quantity: number };

// Keep in step with ecommerce-frontend/src/utils/pricing.ts, which only
// previews the total. The amounts saved on an order always come from here.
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
