import { FaPlus } from "react-icons/fa";
import { useCart } from "../context/cart-context";

type ProductsProps = {
  productId: string;
  photo: string;
  name: string;
  price: number;
  stock: number;
};

const ProductCard = (product: ProductsProps) => {
  const { name, photo, price, stock } = product;
  const { addToCart } = useCart();

  return (
    <div className="product-card">
      <img src={photo} alt={name} />
      <p>{name}</p>
      <span>₹{price}</span>

      <div>
        <button
          aria-label={`Add ${name} to cart`}
          disabled={stock < 1}
          onClick={() => addToCart(product)}
        >
          <FaPlus />
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
