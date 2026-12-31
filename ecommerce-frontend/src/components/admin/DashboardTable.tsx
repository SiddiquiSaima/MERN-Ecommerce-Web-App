import { useMemo } from "react";
import { Column } from "react-table";
import { Stats } from "../../types/models";
import TableHOC from "./TableHOC";

interface DataType {
  _id: string;
  quantity: number;
  discount: number;
  amount: number;
  status: string;
}

const columns: Column<DataType>[] = [
  { Header: "Id", accessor: "_id" },
  { Header: "Quantity", accessor: "quantity" },
  { Header: "Discount", accessor: "discount" },
  { Header: "Amount", accessor: "amount" },
  { Header: "Status", accessor: "status" },
];

const DashboardTable = ({ orders }: { orders: Stats["latestOrders"] }) => {
  const rows = useMemo<DataType[]>(
    () =>
      orders.map((i) => ({
        _id: i._id,
        quantity: i.items.reduce((sum, item) => sum + item.quantity, 0),
        discount: i.discount,
        amount: i.total,
        status: i.status,
      })),
    [orders]
  );

  return TableHOC<DataType>(
    columns,
    rows,
    "transaction-box",
    "Latest Transactions"
  )();
};

export default DashboardTable;
