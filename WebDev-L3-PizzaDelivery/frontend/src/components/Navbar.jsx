
import { Link } from "react-router-dom";
import "../styles/Navbar.css";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { cartCount, toggleCart } = useCart();
  const { user } = useAuth();

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        crust<span>&</span>co.
      </Link>

      <div className="nav-links">
        <a href="/#menu">Our Menu</a>
        <a href="/#story">Our Story</a>
        <a href="/#contact">Contact</a>
      </div>

      <div className="navbar-actions">
        <Link
          to={user ? "/dashboard" : "/login"}
          className="nav-account"
          aria-label="My Account"
        >
          <span className="nav-account-icon">♙</span>
          <span>My Account</span>
        </Link>

        <button className="nav-button" onClick={toggleCart}>
          Cart ({cartCount}) <span>↗</span>
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
