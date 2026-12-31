import { ReactNode, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { CartContext, CartCoupon, CartItemType } from "./cart-context";

const STORAGE_KEY = "cartItems";

const loadCart = (): CartItemType[] => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cartItems, setCartItems] = useState<CartItemType[]>(loadCart);
  const [coupon, setCoupon] = useState<CartCoupon | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product: Omit<CartItemType, "quantity">) => {
    const quantity =
      cartItems.find((i) => i.productId === product.productId)?.quantity ?? 0;

    if (quantity >= product.stock) {
      toast.error("No more stock available");
      return;
    }

    setCartItems((prev) =>
      quantity > 0
        ? prev.map((i) =>
            i.productId === product.productId
              ? { ...product, quantity: quantity + 1 }
              : i
          )
        : [...prev, { ...product, quantity: 1 }]
    );
    toast.success("Added to cart");
  };

  // Quantity always stays between 1 and the available stock.
  const setQuantity = (productId: string, quantity: number) =>
    setCartItems((prev) =>
      prev.map((i) =>
        i.productId === productId
          ? { ...i, quantity: Math.min(Math.max(quantity, 1), i.stock) }
          : i
      )
    );

  const removeFromCart = (productId: string) =>
    setCartItems((prev) => prev.filter((i) => i.productId !== productId));

  const clearCart = () => {
    setCartItems([]);
    setCoupon(null);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        setQuantity,
        removeFromCart,
        clearCart,
        coupon,
        setCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export default CartProvider;
