import { ReactElement, useMemo } from "react";
import { Link } from "react-router-dom";
import { Column } from "react-table";
import AdminTable from "../../components/admin/AdminTable";
import { useFetch } from "../../hooks/useFetch";
import { Order } from "../../types/models";
import { statusColor } from "../../utils/format";

interface DataType {
  user: string;
  amount: number;
  discount: number;
  quantity: number;
  status: ReactElement;
  action: ReactElement;
}

const columns: Column<DataType>[] = [
  { Header: "Customer", accessor: "user" },
  { Header: "Amount", accessor: "amount" },
  { Header: "Discount", accessor: "discount" },
  { Header: "Quantity", accessor: "quantity" },
  { Header: "Status", accessor: "status" },
  { Header: "Action", accessor: "action" },
];

const Transaction = () => {
  const { data, error } = useFetch<{ orders: Order[] }>("/orders");

  const rows = useMemo<DataType[]>(
    () =>
      (data?.orders ?? []).map((i) => ({
        user: i.user?.name ?? "Deleted account",
        amount: i.total,
        discount: i.discount,
        quantity: i.items.reduce((sum, item) => sum + item.quantity, 0),
        status: <span className={statusColor[i.status]}>{i.status}</span>,
        action: <Link to={`/admin/transaction/${i._id}`}>Manage</Link>,
      })),
    [data]
  );

  return (
    <AdminTable
      heading="Transactions"
      columns={columns}
      rows={rows}
      loaded={!!data}
      error={error}
    />
  );
};

export default Transaction;
