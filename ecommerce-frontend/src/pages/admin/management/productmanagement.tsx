import toast from "react-hot-toast";
import { FaTrash } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";
import AdminSidebar from "../../../components/admin/AdminSidebar";
import ProductForm from "../../../components/admin/ProductForm";
import PageMessage from "../../../components/page-message";
import { useFetch } from "../../../hooks/useFetch";
import { Product } from "../../../types/models";
import { api, errorMessage } from "../../../utils/api";
import { rupees } from "../../../utils/format";

const Productmanagement = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, error, reload } = useFetch<{ product: Product }>(
    `/products/${id}`
  );

  const deleteHandler = async () => {
    if (!confirm("Delete this product?")) return;
    try {
      await api(`/products/${id}`, { method: "DELETE" });
      toast.success("Product deleted");
      navigate("/admin/product");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  if (!data)
    return (
      <div className="admin-container">
        <AdminSidebar />
        <PageMessage error={error} />
      </div>
    );

  const { _id, name, photo, price, stock, category } = data.product;

  return (
    <div className="admin-container">
      <AdminSidebar />
      <main className="product-management">
        <section>
          <strong>ID - {_id}</strong>
          <img src={photo} alt={name} />
          <p>{name}</p>
          <p>{category}</p>
          {stock > 0 ? (
            <span className="green">{stock} Available</span>
          ) : (
            <span className="red"> Not Available</span>
          )}
          <h3>{rupees(price)}</h3>
        </section>
        <article>
          <button
            className="product-delete-btn"
            aria-label="Delete product"
            onClick={deleteHandler}
          >
            <FaTrash />
          </button>
          <ProductForm key={_id} product={data.product} onSaved={reload} />
        </article>
      </main>
    </div>
  );
};

export default Productmanagement;
