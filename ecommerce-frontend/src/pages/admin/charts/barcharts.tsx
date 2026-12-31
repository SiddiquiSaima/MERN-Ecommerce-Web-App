import ChartPage from "../../../components/admin/ChartPage";
import { BarChart } from "../../../components/admin/Charts";

const Barcharts = () => (
  <ChartPage heading="Bar Charts">
    {({ monthly }, months) => (
      <>
        <section>
          <BarChart
            data_1={monthly.products}
            data_2={monthly.users}
            title_1="Products"
            title_2="Users"
            bgColor_1={`hsl(260, 50%, 30%)`}
            bgColor_2={`hsl(360, 90%, 90%)`}
            labels={months}
          />
          <h2>New Products & New Users</h2>
        </section>

        <section>
          <BarChart
            horizontal={true}
            data_1={monthly.orders}
            data_2={[]}
            title_1="Orders"
            title_2=""
            bgColor_1={`hsl(180, 40%, 50%)`}
            bgColor_2=""
            labels={months}
          />
          <h2>Orders in the last 12 months</h2>
        </section>
      </>
    )}
  </ChartPage>
);

export default Barcharts;
