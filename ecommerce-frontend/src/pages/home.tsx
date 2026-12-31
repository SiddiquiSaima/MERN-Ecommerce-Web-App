import { Link } from "react-router-dom";
import PageMessage from "../components/page-message";
import ProductCard from "../components/product-card";
import { useFetch } from "../hooks/useFetch";
import { Product } from "../types/models";

const Home = () => {
  const { data, error } = useFetch<{ products: Product[] }>("/products");

  return (
    <div className="home">
      <section></section>

      <h1>
        Latest Products
        <Link to="/search" className="findmore">
          More
        </Link>
      </h1>

      <main>
        {data ? (
          data.products.map((i) => <ProductCard key={i._id} product={i} />)
        ) : (
          <PageMessage error={error} />
        )}
      </main>
    </div>
  );
};

export default Home;
