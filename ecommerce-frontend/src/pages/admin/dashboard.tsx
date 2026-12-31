import { BiMaleFemale } from "react-icons/bi";
import { HiTrendingDown, HiTrendingUp } from "react-icons/hi";
import AdminSidebar from "../../components/admin/AdminSidebar";
import { BarChart, DoughnutChart } from "../../components/admin/Charts";
import Table from "../../components/admin/DashboardTable";
import PageMessage from "../../components/page-message";
import { useFetch } from "../../hooks/useFetch";
import { Stats } from "../../types/models";
import { categoryColor, monthName, rupees } from "../../utils/format";

// This month compared with last month.
const percentChange = (monthly: number[]) => {
  const [previous, current] = monthly.slice(-2);
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
};

const Dashboard = () => {
  const { data, error } = useFetch<Stats>("/stats");

  return (
    <div className="admin-container">
      <AdminSidebar />
      <main className="dashboard">
        {data ? <DashboardContent stats={data} /> : <PageMessage error={error} />}
      </main>
    </div>
  );
};

const DashboardContent = ({ stats }: { stats: Stats }) => {
  const { totals, monthly, months, categories, gender, latestOrders } = stats;

  return (
    <>
      <section className="widget-container">
        <WidgetItem
          percent={percentChange(monthly.revenue)}
          value={rupees(totals.revenue)}
          heading="Revenue"
          color="rgb(0, 115, 255)"
        />
        <WidgetItem
          percent={percentChange(monthly.users)}
          value={totals.users}
          color="rgb(0 198 202)"
          heading="Users"
        />
        <WidgetItem
          percent={percentChange(monthly.orders)}
          value={totals.orders}
          color="rgb(255 196 0)"
          heading="Transactions"
        />
        <WidgetItem
          percent={percentChange(monthly.products)}
          value={totals.products}
          color="rgb(76 0 255)"
          heading="Products"
        />
      </section>

      <section className="graph-container">
        <div className="revenue-chart">
          <h2>Revenue & Discount</h2>
          <BarChart
            data_1={monthly.revenue}
            data_2={monthly.discount}
            title_1="Revenue"
            title_2="Discount"
            bgColor_1="rgb(0, 115, 255)"
            bgColor_2="rgba(53, 162, 235, 0.8)"
            labels={months.map(monthName)}
          />
        </div>

        <div className="dashboard-categories">
          <h2>Inventory</h2>

          <div>
            {Object.entries(categories).map(([heading, count], i) => (
              <CategoryItem
                key={heading}
                value={Math.round((count / totals.products) * 100)}
                heading={heading}
                color={categoryColor(i)}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="transaction-container">
        <div className="gender-chart">
          <h2>Gender Ratio</h2>
          <DoughnutChart
            labels={["Female", "Male", "Other"]}
            data={[gender.female ?? 0, gender.male ?? 0, gender.other ?? 0]}
            backgroundColor={[
              "hsl(340, 82%, 56%)",
              "rgba(53, 162, 235, 0.8)",
              "hsl(44, 98%, 50%)",
            ]}
            cutout={90}
          />
          <p>
            <BiMaleFemale />
          </p>
        </div>
        <Table orders={latestOrders} />
      </section>
    </>
  );
};

interface WidgetItemProps {
  heading: string;
  value: number | string;
  percent: number;
  color: string;
}

const WidgetItem = ({ heading, value, percent, color }: WidgetItemProps) => (
  <article className="widget" title="This month compared with last month">
    <div className="widget-info">
      <p>{heading}</p>
      <h4>{value}</h4>
      {percent >= 0 ? (
        <span className="green">
          <HiTrendingUp /> +{percent}%{" "}
        </span>
      ) : (
        <span className="red">
          <HiTrendingDown /> {percent}%{" "}
        </span>
      )}
    </div>

    <div
      className="widget-circle"
      style={{
        background: `conic-gradient(
        ${color} ${(Math.min(Math.abs(percent), 100) / 100) * 360}deg,
        rgb(255, 255, 255) 0
      )`,
      }}
    >
      <span
        style={{
          color,
        }}
      >
        {percent}%
      </span>
    </div>
  </article>
);

interface CategoryItemProps {
  color: string;
  value: number;
  heading: string;
}

const CategoryItem = ({ color, value, heading }: CategoryItemProps) => (
  <div className="category-item">
    <h5>{heading}</h5>
    <div>
      <div
        style={{
          backgroundColor: color,
          width: `${value}%`,
        }}
      ></div>
    </div>
    <span>{value}%</span>
  </div>
);

export default Dashboard;
