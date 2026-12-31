import { FaPlus } from "react-icons/fa";
import { Link } from "react-router-dom";
import { useCart } from "../context/cart-context";
import { Product } from "../types/models";
import { rupees } from "../utils/format";

const ProductCard = ({ product }: { product: Product }) => {
  const { _id, name, photo, price, stock } = product;
  const { addToCart } = useCart();

  return (
    <div className="product-card">
      <img src={photo} alt={name} />
      <p>{name}</p>
      <span>{stock > 0 ? rupees(price) : "Out of stock"}</span>

      <div>
        <button
          aria-label={`Add ${name} to cart`}
          disabled={stock < 1}
          onClick={() => addToCart({ productId: _id, name, photo, price, stock })}
        >
          <FaPlus />
        </button>
        <Link to={`/product/${_id}`} aria-label={`View ${name}`}>
          View
        </Link>
      </div>
    </div>
  );
};

export default ProductCard;
