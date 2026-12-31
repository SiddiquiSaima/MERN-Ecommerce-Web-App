import { ReactNode } from "react";
import { useFetch } from "../../hooks/useFetch";
import { Stats } from "../../types/models";
import { monthName } from "../../utils/format";
import PageMessage from "../page-message";
import AdminSidebar from "./AdminSidebar";

type ChartPageProps = {
  heading: string;
  children: (stats: Stats, months: string[]) => ReactNode;
};

const ChartPage = ({ heading, children }: ChartPageProps) => {
  const { data, error } = useFetch<Stats>("/stats");

  return (
    <div className="admin-container">
      <AdminSidebar />
      <main className="chart-container">
        <h1>{heading}</h1>
        {data ? (
          children(data, data.months.map(monthName))
        ) : (
          <PageMessage error={error} />
        )}
      </main>
    </div>
  );
};

export default ChartPage;
