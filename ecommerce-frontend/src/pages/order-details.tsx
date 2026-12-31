import { useParams } from "react-router-dom";
import { OrderInfo, OrderItems } from "../components/order-summary";
import PageMessage from "../components/page-message";
import { useFetch } from "../hooks/useFetch";
import { Order } from "../types/models";

const OrderDetails = () => {
  const { id } = useParams();
  const { data, error } = useFetch<{ order: Order }>(`/orders/${id}`);

  if (!data) return <PageMessage error={error} />;

  return (
    <main className="product-management">
      <section>
        <h2>Order Items</h2>
        <OrderItems items={data.order.items} />
      </section>
      <article className="shipping-info-card">
        <h1>Order Info</h1>
        <OrderInfo order={data.order} />
      </article>
    </main>
  );
};

export default OrderDetails;
