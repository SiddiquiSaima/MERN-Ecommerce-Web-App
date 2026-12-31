import { ReactElement, useCallback, useMemo } from "react";
import toast from "react-hot-toast";
import { FaTrash } from "react-icons/fa";
import { Column } from "react-table";
import AdminTable from "../../components/admin/AdminTable";
import { useAuth } from "../../context/auth-context";
import { useFetch } from "../../hooks/useFetch";
import { Customer } from "../../types/models";
import { api, errorMessage } from "../../utils/api";
import { shortDate } from "../../utils/format";

interface DataType {
  name: string;
  email: string;
  gender: string;
  role: string;
  joined: string;
  action: ReactElement | null;
}

const columns: Column<DataType>[] = [
  { Header: "Name", accessor: "name" },
  { Header: "Gender", accessor: "gender" },
  { Header: "Email", accessor: "email" },
  { Header: "Role", accessor: "role" },
  { Header: "Joined", accessor: "joined" },
  { Header: "Action", accessor: "action" },
];

const Customers = () => {
  const { user } = useAuth();
  const { data, error, reload } = useFetch<{ users: Customer[] }>("/users");

  const deleteHandler = useCallback(
    async (customer: Customer) => {
      if (!confirm(`Delete the account of ${customer.name}?`)) return;
      try {
        await api(`/users/${customer._id}`, { method: "DELETE" });
        toast.success("Customer deleted");
        reload();
      } catch (err) {
        toast.error(errorMessage(err));
      }
    },
    [reload]
  );

  const rows = useMemo<DataType[]>(
    () =>
      (data?.users ?? []).map((i) => ({
        name: i.name,
        email: i.email,
        gender: i.gender,
        role: i.role,
        joined: shortDate(i.createdAt),
        action:
          i._id === user?._id ? null : (
            <button
              aria-label={`Delete ${i.name}`}
              onClick={() => deleteHandler(i)}
            >
              <FaTrash />
            </button>
          ),
      })),
    [data, user, deleteHandler]
  );

  return (
    <AdminTable
      heading="Customers"
      columns={columns}
      rows={rows}
      loaded={!!data}
      error={error}
    />
  );
};

export default Customers;
