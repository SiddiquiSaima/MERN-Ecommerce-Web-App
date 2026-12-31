import ChartPage from "../../../components/admin/ChartPage";
import { DoughnutChart, PieChart } from "../../../components/admin/Charts";
import { categoryColor } from "../../../utils/format";

const PieCharts = () => (
  <ChartPage heading="Pie & Doughnut Charts">
    {({ status, categories, stock, ages, roles }) => (
      <>
        <section>
          <div>
            <PieChart
              labels={["Processing", "Shipped", "Delivered"]}
              data={[
                status.Processing ?? 0,
                status.Shipped ?? 0,
                status.Delivered ?? 0,
              ]}
              backgroundColor={[
                `hsl(110,80%, 80%)`,
                `hsl(110,80%, 50%)`,
                `hsl(110,40%, 50%)`,
              ]}
            />
          </div>
          <h2>Order Fulfillment Ratio</h2>
        </section>

        <section>
          <div>
            <DoughnutChart
              labels={Object.keys(categories)}
              data={Object.values(categories)}
              backgroundColor={Object.keys(categories).map((_, i) =>
                categoryColor(i)
              )}
            />
          </div>
          <h2>Product Categories Ratio</h2>
        </section>

        <section>
          <div>
            <DoughnutChart
              labels={["In Stock", "Out Of Stock"]}
              data={[stock.inStock, stock.outOfStock]}
              backgroundColor={["hsl(269,80%,40%)", "rgb(53, 162, 255)"]}
              cutout={"70%"}
            />
          </div>
          <h2>Stock Availability</h2>
        </section>

        <section>
          <div>
            <PieChart
              labels={["Below 20", "20 to 40", "Above 40"]}
              data={[ages.under20, ages.from20To40, ages.over40]}
              backgroundColor={[
                `hsl(10, 80%, 80%)`,
                `hsl(10, 80%, 50%)`,
                `hsl(10, 40%, 50%)`,
              ]}
            />
          </div>
          <h2>Users Age Group</h2>
        </section>

        <section>
          <div>
            <DoughnutChart
              labels={["Admin", "Customers"]}
              data={[roles.admin ?? 0, roles.user ?? 0]}
              backgroundColor={[`hsl(335, 100%, 38%)`, "hsl(44, 98%, 50%)"]}
            />
          </div>
          <h2>Admins & Customers</h2>
        </section>
      </>
    )}
  </ChartPage>
);

export default PieCharts;
