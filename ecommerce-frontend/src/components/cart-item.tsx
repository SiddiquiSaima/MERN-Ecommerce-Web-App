import { FaTrash } from "react-icons/fa";
import { CartItemType, useCart } from "../context/cart-context";

type CartItemProps = {
  cartItem: CartItemType;
};

const CartItem = ({ cartItem }: CartItemProps) => {
  const { photo, productId, name, price, quantity, stock } = cartItem;
  const { setQuantity, removeFromCart } = useCart();

  return (
    <div className="cart-item">
      <img src={photo} alt={name} />
      <article>
        <p>{name}</p>
        <span>₹{price}</span>
      </article>

      <div>
        <button
          aria-label={`Decrease quantity of ${name}`}
          disabled={quantity <= 1}
          onClick={() => setQuantity(productId, quantity - 1)}
        >
          -
        </button>
        <p>{quantity}</p>
        <button
          aria-label={`Increase quantity of ${name}`}
          disabled={quantity >= stock}
          onClick={() => setQuantity(productId, quantity + 1)}
        >
          +
        </button>
      </div>

      <button
        aria-label={`Remove ${name} from cart`}
        onClick={() => removeFromCart(productId)}
      >
        <FaTrash />
      </button>
    </div>
  );
};

export default CartItem;
