import ChartPage from "../../../components/admin/ChartPage";
import { LineChart } from "../../../components/admin/Charts";

const Linecharts = () => (
  <ChartPage heading="Line Charts">
    {({ monthly }, months) => (
      <>
        <section>
          <LineChart
            data={monthly.users}
            label="Users"
            borderColor="rgb(53, 162, 255)"
            backgroundColor="rgba(53, 162, 255, 0.5)"
            labels={months}
          />
          <h2>New Users</h2>
        </section>

        <section>
          <LineChart
            data={monthly.products}
            label="Products"
            borderColor="hsl(269,80%,40%)"
            backgroundColor="hsla(269,80%,40%,0.4)"
            labels={months}
          />
          <h2>New Products</h2>
        </section>

        <section>
          <LineChart
            data={monthly.revenue}
            label="Revenue"
            borderColor="hsl(129,80%,40%)"
            backgroundColor="hsla(129,80%,40%,0.4)"
            labels={months}
          />
          <h2>Revenue</h2>
        </section>

        <section>
          <LineChart
            data={monthly.discount}
            label="Discount"
            borderColor="hsl(29,80%,40%)"
            backgroundColor="hsla(29,80%,40%,0.4)"
            labels={months}
          />
          <h2>Discount Allotted</h2>
        </section>
      </>
    )}
  </ChartPage>
);

export default Linecharts;
