import toast from "react-hot-toast";
import { FaTrash } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";
import AdminSidebar from "../../../components/admin/AdminSidebar";
import { OrderInfo, OrderItems } from "../../../components/order-summary";
import PageMessage from "../../../components/page-message";
import { useFetch } from "../../../hooks/useFetch";
import { Order } from "../../../types/models";
import { api, errorMessage } from "../../../utils/api";

const TransactionManagement = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, error, reload } = useFetch<{ order: Order }>(`/orders/${id}`);

  const updateHandler = async () => {
    try {
      await api(`/orders/${id}/status`, { method: "PATCH" });
      toast.success("Status updated");
    } catch (err) {
      toast.error(errorMessage(err));
    }
    reload();
  };

  const deleteHandler = async () => {
    if (!confirm("Delete this order?")) return;
    try {
      await api(`/orders/${id}`, { method: "DELETE" });
      toast.success("Order deleted");
      navigate("/admin/transaction");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div className="admin-container">
      <AdminSidebar />
      {data ? (
        <main className="product-management">
          <section>
            <h2>Order Items</h2>
            <OrderItems items={data.order.items} />
          </section>

          <article className="shipping-info-card">
            <button
              className="product-delete-btn"
              aria-label="Delete order"
              onClick={deleteHandler}
            >
              <FaTrash />
            </button>
            <h1>Order Info</h1>
            <OrderInfo order={data.order} />
            {data.order.status !== "Delivered" && (
              <button className="shipping-btn" onClick={updateHandler}>
                {data.order.status === "Processing"
                  ? "Mark as shipped"
                  : "Mark as delivered"}
              </button>
            )}
          </article>
        </main>
      ) : (
        <PageMessage error={error} />
      )}
    </div>
  );
};

export default TransactionManagement;
