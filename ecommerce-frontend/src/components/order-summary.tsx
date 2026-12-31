import { Link } from "react-router-dom";
import { Order } from "../types/models";
import { rupees, shortDate, statusColor } from "../utils/format";

export const OrderItems = ({ items }: { items: Order["items"] }) =>
  items.map(({ product, name, photo, price, quantity }) => (
    <div key={product} className="transaction-product-card">
      <img src={photo} alt={name} />
      <Link to={`/product/${product}`}>{name}</Link>
      <span>
        {rupees(price)} X {quantity} = {rupees(price * quantity)}
      </span>
    </div>
  ));

export const OrderInfo = ({ order }: { order: Order }) => {
  const { address, city, state, country, pinCode } = order.shippingInfo;

  return (
    <>
      <h5>User Info</h5>
      <p>Name: {order.user?.name ?? "Deleted account"}</p>
      <p>
        Address: {`${address}, ${city}, ${state}, ${country} ${pinCode}`}
      </p>

      <h5>Amount Info</h5>
      <p>Subtotal: {rupees(order.subtotal)}</p>
      <p>Shipping Charges: {rupees(order.shippingCharges)}</p>
      <p>Tax: {rupees(order.tax)}</p>
      <p>
        Discount: {rupees(order.discount)}
        {order.couponCode && ` (${order.couponCode})`}
      </p>
      <p>Total: {rupees(order.total)}</p>
      <p>Payment: {order.paymentMethod}</p>

      <h5>Status Info</h5>
      <p>Ordered: {shortDate(order.createdAt)}</p>
      <p>
        Status:{" "}
        <span className={statusColor[order.status]}>{order.status}</span>
      </p>
    </>
  );
};
