import { Column } from "react-table";
import PageMessage from "../page-message";
import AdminSidebar from "./AdminSidebar";
import TableHOC from "./TableHOC";

type AdminTableProps<T extends object> = {
  heading: string;
  columns: Column<T>[];
  rows: T[];
  loaded: boolean;
  error: string;
};

const AdminTable = <T extends object>({
  heading,
  columns,
  rows,
  loaded,
  error,
}: AdminTableProps<T>) => {
  const table = TableHOC<T>(
    columns,
    rows,
    "dashboard-product-box",
    heading,
    rows.length > 6
  )();

  return (
    <div className="admin-container">
      <AdminSidebar />
      <main>{loaded ? table : <PageMessage error={error} />}</main>
    </div>
  );
};

export default AdminTable;
