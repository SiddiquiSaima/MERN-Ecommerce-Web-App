import { useNavigate } from "react-router-dom";
import AdminSidebar from "../../../components/admin/AdminSidebar";
import ProductForm from "../../../components/admin/ProductForm";

const NewProduct = () => {
  const navigate = useNavigate();

  return (
    <div className="admin-container">
      <AdminSidebar />
      <main className="product-management">
        <article>
          <ProductForm onSaved={() => navigate("/admin/product")} />
        </article>
      </main>
    </div>
  );
};

export default NewProduct;
