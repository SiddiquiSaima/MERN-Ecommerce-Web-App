import { useParams } from "react-router-dom";
import PageMessage from "../components/page-message";
import Reviews from "../components/reviews";
import { useCart } from "../context/cart-context";
import { useFetch } from "../hooks/useFetch";
import { Product } from "../types/models";
import { rupees } from "../utils/format";

const ProductDetails = () => {
  const { id } = useParams();
  const { data, error } = useFetch<{ product: Product }>(`/products/${id}`);
  const { addToCart } = useCart();

  if (!data) return <PageMessage error={error} />;
  const { _id, name, photo, price, stock, category, description } = data.product;

  return (
    <>
      <div className="product-details">
        <img src={photo} alt={name} />
        <main>
          <span>{category}</span>
          <h1>{name}</h1>
          <h2>{rupees(price)}</h2>
          <p>{description}</p>
          <p className={stock > 0 ? "green" : "red"}>
            {stock > 0 ? `${stock} in stock` : "Out of stock"}
          </p>
          <button
            disabled={stock < 1}
            onClick={() => addToCart({ productId: _id, name, photo, price, stock })}
          >
            Add to cart
          </button>
        </main>
      </div>
      <Reviews key={_id} productId={_id} />
    </>
  );
};

export default ProductDetails;
