import { ChangeEvent, FormEvent, useState } from "react";
import toast from "react-hot-toast";
import { BiArrowBack } from "react-icons/bi";
import { Navigate, useNavigate } from "react-router-dom";
import { useCart } from "../context/cart-context";
import { Order, ShippingInfo } from "../types/models";
import { api, errorMessage } from "../utils/api";
import { rupees } from "../utils/format";
import { calculatePricing } from "../utils/pricing";

const Shipping = () => {
  const navigate = useNavigate();
  const { cartItems, coupon, clearCart } = useCart();
  const [sending, setSending] = useState(false);
  const [shippingInfo, setShippingInfo] = useState<ShippingInfo>({
    address: "",
    city: "",
    state: "",
    country: "",
    pinCode: "",
  });

  const { total } = calculatePricing(cartItems, coupon?.amount);

  const changeHandler = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setShippingInfo((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const submitHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSending(true);
    try {
      const { order } = await api<{ order: Order }>("/orders", {
        method: "POST",
        body: {
          items: cartItems.map(({ productId, quantity }) => ({
            productId,
            quantity,
          })),
          shippingInfo,
          couponCode: coupon?.code,
        },
      });
      toast.success("Order placed");
      navigate(`/order/${order._id}`, { replace: true });
      clearCart();
    } catch (err) {
      toast.error(errorMessage(err));
      setSending(false);
    }
  };

  // While sending, the cart is emptied just before the order page opens.
  if (cartItems.length === 0 && !sending) return <Navigate to="/cart" replace />;

  return (
    <div className="shipping">
      <button
        className="back-btn"
        aria-label="Back to cart"
        onClick={() => navigate("/cart")}
      >
        <BiArrowBack />
      </button>

      <form onSubmit={submitHandler}>
        <h1>Shipping Address</h1>

        <input
          required
          type="text"
          placeholder="Address"
          name="address"
          autoComplete="street-address"
          value={shippingInfo.address}
          onChange={changeHandler}
        />

        <input
          required
          type="text"
          placeholder="City"
          name="city"
          value={shippingInfo.city}
          onChange={changeHandler}
        />

        <input
          required
          type="text"
          placeholder="State"
          name="state"
          value={shippingInfo.state}
          onChange={changeHandler}
        />

        <select
          name="country"
          aria-label="Country"
          required
          value={shippingInfo.country}
          onChange={changeHandler}
        >
          <option value="">Choose Country</option>
          <option value="Australia">Australia</option>
          <option value="Canada">Canada</option>
          <option value="India">India</option>
          <option value="Switzerland">Switzerland</option>
        </select>

        <input
          required
          type="text"
          placeholder="Pin Code"
          name="pinCode"
          autoComplete="postal-code"
          value={shippingInfo.pinCode}
          onChange={changeHandler}
        />

        <p>Payment: cash on delivery</p>

        <button type="submit" disabled={sending}>
          Place order ({rupees(total)})
        </button>
      </form>
    </div>
  );
};

export default Shipping;
