import { FormEvent, useState } from "react";
import { VscError } from "react-icons/vsc";
import { Link } from "react-router-dom";
import CartItem from "../components/cart-item";
import { CartCoupon, useCart } from "../context/cart-context";
import { api, errorMessage } from "../utils/api";
import { rupees } from "../utils/format";
import { calculatePricing } from "../utils/pricing";

const Cart = () => {
  const { cartItems, coupon, setCoupon } = useCart();
  const [couponCode, setCouponCode] = useState<string>(coupon?.code ?? "");
  const [couponError, setCouponError] = useState<string>("");

  const { subtotal, tax, shippingCharges, discount, total } = calculatePricing(
    cartItems,
    coupon?.amount
  );

  const couponHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCouponError("");
    setCoupon(null);
    if (!couponCode.trim()) return;

    try {
      const code = encodeURIComponent(couponCode.trim());
      setCoupon(await api<CartCoupon>(`/coupons/check/${code}`));
    } catch (err) {
      setCouponError(errorMessage(err));
    }
  };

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
        <p>Subtotal: {rupees(subtotal)}</p>
        <p>Shipping charges: {rupees(shippingCharges)}</p>
        <p>Tax: {rupees(tax)}</p>
        <p>
          Discount: <em className="red"> - {rupees(discount)} </em>
        </p>
        <p>
          <b>Total: {rupees(total)}</b>
        </p>

        <form onSubmit={couponHandler}>
          <input
            type="text"
            placeholder="Coupon Code"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value)}
          />
          <button type="submit">Apply</button>
        </form>

        {coupon && (
          <span className="green">
            {rupees(discount)} off using the <code>{coupon.code}</code>
          </span>
        )}
        {couponError && (
          <span className="red">
            {couponError} <VscError />
          </span>
        )}

        {cartItems.length > 0 && <Link to="/shipping">Checkout</Link>}
      </aside>
    </div>
  );
};

export default Cart;
