import { ReactElement, useMemo } from "react";
import { FaPlus } from "react-icons/fa";
import { Link } from "react-router-dom";
import { Column } from "react-table";
import AdminTable from "../../components/admin/AdminTable";
import { useFetch } from "../../hooks/useFetch";
import { Product } from "../../types/models";

interface DataType {
  photo: ReactElement;
  name: string;
  price: number;
  stock: number;
  action: ReactElement;
}

const columns: Column<DataType>[] = [
  { Header: "Photo", accessor: "photo" },
  { Header: "Name", accessor: "name" },
  { Header: "Price", accessor: "price" },
  { Header: "Stock", accessor: "stock" },
  { Header: "Action", accessor: "action" },
];

const Products = () => {
  const { data, error } = useFetch<{ products: Product[] }>("/products/all");

  const rows = useMemo<DataType[]>(
    () =>
      (data?.products ?? []).map((i) => ({
        photo: <img src={i.photo} alt={i.name} />,
        name: i.name,
        price: i.price,
        stock: i.stock,
        action: <Link to={`/admin/product/${i._id}`}>Manage</Link>,
      })),
    [data]
  );

  return (
    <>
      <AdminTable
        heading="Products"
        columns={columns}
        rows={rows}
        loaded={!!data}
        error={error}
      />
      <Link
        to="/admin/product/new"
        className="create-product-btn"
        aria-label="Add a product"
      >
        <FaPlus />
      </Link>
    </>
  );
};

export default Products;
