import { useState } from "react";
import { VscError } from "react-icons/vsc";
import { Link } from "react-router-dom";
import CartItem from "../components/cart-item";
import { useCart } from "../context/cart-context";

const TAX_RATE = 0.18;
const SHIPPING_CHARGES = 200;

// Demo coupons. These move to the backend once it exists.
const COUPONS = new Map([["SAVE400", 400]]);

const Cart = () => {
  const { cartItems } = useCart();
  const [couponCode, setCouponCode] = useState<string>("");

  const couponValue = COUPONS.get(couponCode.trim().toUpperCase());

  const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const tax = Math.round(subtotal * TAX_RATE);
  const shippingCharges = cartItems.length > 0 ? SHIPPING_CHARGES : 0;
  const discount = Math.min(couponValue ?? 0, subtotal);
  const total = subtotal + tax + shippingCharges - discount;

  return (
    <div className="cart">
      <main>
        {cartItems.length > 0 ? (
          cartItems.map((i) => <CartItem key={i.productId} cartItem={i} />)
        ) : (
          <h1>No Items Added</h1>
        )}
      </main>
      <aside>
        <p>Subtotal: ₹{subtotal}</p>
        <p>Shipping charges: ₹{shippingCharges}</p>
        <p>Tax: ₹{tax}</p>
        <p>
          Discount: <em className="red"> - ₹{discount} </em>
        </p>
        <p>
          <b>Total: ₹{total}</b>
        </p>

        <input
          type="text"
          placeholder="Coupon Code"
          value={couponCode}
          onChange={(e) => setCouponCode(e.target.value)}
        />

        {couponCode &&
          (couponValue !== undefined ? (
            <span className="green">
              ₹{discount} off using the <code>{couponCode}</code>
            </span>
          ) : (
            <span className="red">
              Invalid Coupon <VscError />
            </span>
          ))}

        {cartItems.length > 0 && <Link to="/shipping">Checkout</Link>}
      </aside>
    </div>
  );
};

export default Cart;
