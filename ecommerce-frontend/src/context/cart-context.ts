import { createContext, useContext } from "react";

export type CartItemType = {
  productId: string;
  photo: string;
  name: string;
  price: number;
  stock: number;
  quantity: number;
};

export type CartCoupon = { code: string; amount: number };

type CartContextType = {
  cartItems: CartItemType[];
  addToCart: (product: Omit<CartItemType, "quantity">) => void;
  setQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  coupon: CartCoupon | null;
  setCoupon: (coupon: CartCoupon | null) => void;
};

export const CartContext = createContext<CartContextType | null>(null);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
};
