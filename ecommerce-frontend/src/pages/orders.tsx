import { ReactElement, useMemo } from "react";
import { Link } from "react-router-dom";
import { Column } from "react-table";
import PageMessage from "../components/page-message";
import TableHOC from "../components/admin/TableHOC";
import { useFetch } from "../hooks/useFetch";
import { Order } from "../types/models";
import { shortDate, statusColor } from "../utils/format";

type DataType = {
  date: string;
  quantity: number;
  discount: number;
  amount: number;
  status: ReactElement;
  action: ReactElement;
};

const columns: Column<DataType>[] = [
  { Header: "Date", accessor: "date" },
  { Header: "Quantity", accessor: "quantity" },
  { Header: "Discount", accessor: "discount" },
  { Header: "Amount", accessor: "amount" },
  { Header: "Status", accessor: "status" },
  { Header: "Action", accessor: "action" },
];

const Orders = () => {
  const { data, error } = useFetch<{ orders: Order[] }>("/orders/mine");

  const rows = useMemo<DataType[]>(
    () =>
      (data?.orders ?? []).map((i) => ({
        date: shortDate(i.createdAt),
        quantity: i.items.reduce((sum, item) => sum + item.quantity, 0),
        discount: i.discount,
        amount: i.total,
        status: <span className={statusColor[i.status]}>{i.status}</span>,
        action: <Link to={`/order/${i._id}`}>View</Link>,
      })),
    [data]
  );

  const table = TableHOC<DataType>(
    columns,
    rows,
    "dashboard-product-box",
    "My Orders",
    rows.length > 6
  )();

  if (!data) return <PageMessage error={error} />;
  if (rows.length === 0)
    return <p className="page-message">You haven't ordered anything yet</p>;
  return <div className="container">{table}</div>;
};

export default Orders;
