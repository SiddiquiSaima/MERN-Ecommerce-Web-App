import { useState } from "react";
import toast from "react-hot-toast";
import {
  FaSearch,
  FaShoppingBag,
  FaSignInAlt,
  FaSignOutAlt,
  FaUser,
} from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/auth-context";
import { useCart } from "../context/cart-context";
import { errorMessage } from "../utils/api";

const Header = () => {
  const { user, loading, logout } = useAuth();
  const { cartItems } = useCart();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const close = () => setIsOpen(false);
  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  const logoutHandler = async () => {
    close();
    try {
      await logout();
      navigate("/");
      toast.success("Logged out");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <nav className="header">
      <Link onClick={close} to="/">
        HOME
      </Link>
      <Link onClick={close} to="/search" aria-label="Search">
        <FaSearch />
      </Link>
      <Link onClick={close} to="/cart" aria-label={`Cart, ${cartCount} items`}>
        <FaShoppingBag />
        {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
      </Link>

      {user ? (
        <>
          <button
            aria-label="Account menu"
            aria-expanded={isOpen}
            onClick={() => setIsOpen((prev) => !prev)}
          >
            <FaUser />
          </button>
          <dialog open={isOpen}>
            <div>
              {user.role === "admin" && (
                <Link onClick={close} to="/admin/dashboard">
                  Admin
                </Link>
              )}
              <Link onClick={close} to="/orders">
                Orders
              </Link>
              <button aria-label="Log out" onClick={logoutHandler}>
                <FaSignOutAlt />
              </button>
            </div>
          </dialog>
        </>
      ) : (
        !loading && (
          <Link to="/login" aria-label="Log in">
            <FaSignInAlt />
          </Link>
        )
      )}
    </nav>
  );
};

export default Header;
