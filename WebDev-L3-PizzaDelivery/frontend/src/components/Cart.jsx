import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "../styles/Cart.css";

function Cart() {
  const {
    items,
    isCartOpen,
    toggleCart,
    addToCart,
    decreaseQuantity,
  } = useCart();
  const navigate = useNavigate();

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  return (
    <>
      {isCartOpen && (
        <div className="cart-overlay" onClick={toggleCart}></div>
      )}

      <aside className={`cart-panel ${isCartOpen ? "open" : ""}`}>
        <div className="cart-header">
          <div>
            <span className="cart-eyebrow">YOUR SELECTION</span>
            <h2>Your Cart</h2>
          </div>

          <button className="cart-close" onClick={toggleCart}>
            ×
          </button>
        </div>

        <div className="cart-items">
          {items.length === 0 ? (
            <p className="cart-empty">
              Your cart is waiting for something delicious.
            </p>
          ) : (
            items.map((item) => (
              <div className="cart-item" key={item.id}>
                <img src={item.image} alt={item.name} />

                <div className="cart-item-info">
                  <h3>{item.name}</h3>

                  <div className="quantity-controls">
                    <button
                      onClick={() => decreaseQuantity(item.id)}
                      aria-label={`Decrease ${item.name} quantity`}
                    >
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() => addToCart(item)}
                      aria-label={`Increase ${item.name} quantity`}
                    >
                      +
                    </button>
                  </div>

                  <span className="cart-item-price">
                    ₹{item.price * item.quantity}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="cart-footer">
          <div className="cart-subtotal">
            <span>Subtotal</span>
            <strong>₹{subtotal}</strong>
          </div>

          <button
            className="checkout-button"
            disabled={items.length === 0}
            onClick={() => {
              toggleCart();
              navigate("/checkout");
            }}
          >
            Proceed to Checkout <span>↗</span>
          </button>

          <p>Taxes and delivery calculated at checkout.</p>
        </div>
      </aside>
    </>
  );
}

export default Cart;
