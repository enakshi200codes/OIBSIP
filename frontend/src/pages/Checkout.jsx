
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useCart } from "../context/CartContext";
import "../styles/Checkout.css";

const API_URL = "http://localhost:5000/api";

const isValidObjectId = (id) =>
  typeof id === "string" && /^[a-f\d]{24}$/i.test(id);

function Checkout() {
  const { items, clearCart } = useCart();
  const navigate = useNavigate();

  const [message, setMessage] = useState("");
  const [deliveryDetails, setDeliveryDetails] = useState(null);
  const [paymentStep, setPaymentStep] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [loading, setLoading] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);
  const [pendingDemoOrder, setPendingDemoOrder] = useState(null);

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const deliveryFee = items.length ? 40 : 0;
  const estimatedTotal = subtotal + deliveryFee;

  const getOrderItems = () =>
    items.map((item) => {
      if (item.itemType === "custom" || item.baseId) {
        return {
          itemType: "custom",
          baseId: item.baseId,
          sauceId: item.sauceId,
          cheeseId: item.cheeseId,
          vegetableIds: item.vegetableIds || [],
          quantity: item.quantity,
        };
      }

      return {
        itemType: "menu",
        productId: item.productId || item.id,
        quantity: item.quantity,
      };
    });

  const handleSubmit = (event) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const phone = String(formData.get("phone") || "").replace(/\D/g, "");
    const pinCode = String(formData.get("pinCode") || "").replace(/\D/g, "");

    if (!/^[6-9]\d{9}$/.test(phone)) {
      setMessage("Please enter a valid 10-digit Indian phone number.");
      return;
    }

    if (!/^[1-9]\d{5}$/.test(pinCode)) {
      setMessage("Please enter a valid 6-digit PIN code.");
      return;
    }

    setDeliveryDetails({
      name: String(formData.get("name") || "").trim(),
      phone,
      email: String(formData.get("email") || "").trim(),
      address: String(formData.get("address") || "").trim(),
      pinCode,
      instructions: String(formData.get("instructions") || "").trim(),
    });

    setMessage("");
    setPaymentStep(true);
  };

  const completeOrder = (order) => {
    clearCart();
    setCompletedOrder(order);
    setPendingDemoOrder(null);
    setMessage("");
    setLoading(false);
  };

  const handlePlaceOrder = async () => {
    if (!deliveryDetails || !items.length) {
      setMessage("Your order details are incomplete.");
      return;
    }

    const orderItems = getOrderItems();

    const invalidItem = orderItems.some((item) => {
      if (item.itemType === "menu") {
        return !isValidObjectId(item.productId);
      }

      return (
        !isValidObjectId(item.baseId) ||
        !isValidObjectId(item.sauceId) ||
        !isValidObjectId(item.cheeseId) ||
        !Array.isArray(item.vegetableIds) ||
        !item.vegetableIds.every(isValidObjectId)
      );
    });

    if (invalidItem) {
      setMessage(
        "An item in your cart has an invalid product or ingredient ID. Please clear your old cart, then add the items again."
      );
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/orders`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: orderItems,
          deliveryDetails,
          paymentMethod,
          paymentMode: paymentMethod === "razorpay" ? "demo" : "live",
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not create your order.");
      }

      if (paymentMethod === "cod") {
        completeOrder(data.order);
        return;
      }

      if (data.payment?.mode !== "demo" || !data.order?._id) {
        throw new Error("Demo payment details were not returned by the server.");
      }

      // Keep the order pending until the demo payment is selected.
      setPendingDemoOrder(data.order);
      setLoading(false);
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
      setLoading(false);
    }
  };

  const handleDemoPayment = async (outcome) => {
    if (!pendingDemoOrder?._id || loading) return;

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/orders/demo-payment`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderId: pendingDemoOrder._id,
          outcome,
        }),
      });

      const data = await response.json();

      if (data.outcome === "confirmed" && data.order) {
        completeOrder(data.order);
        return;
      }

      if (data.outcome === "failed") {
        setPendingDemoOrder(null);
        setMessage(
          "Demo payment failed. No money was charged. Your order was cancelled, and your cart is still available."
        );
        setLoading(false);
        return;
      }

      throw new Error(data.message || "Could not process demo payment.");
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
      setLoading(false);
    }
  };

  if (completedOrder) {
    const order = completedOrder;

    return (
      <main className="checkout-page">
        <div className="checkout-heading">
          <span className="eyebrow">CRUST & CO.</span>

          <h1>
            Order <em>placed!</em>
          </h1>

          <p>
            Thank you! Your order has been successfully placed.
          </p>
        </div>

        <section className="checkout-details confirmation-card">
          <h2>Order details</h2>
          <p><strong>Order ID:</strong> {order._id}</p>
          <p><strong>Order status:</strong> {order.orderStatus}</p>
          <p>
            <strong>Payment method:</strong>{" "}
            {order.paymentMethod?.toUpperCase()}
          </p>
          {order.paymentMode === "demo" && (
            <p><strong>Payment environment:</strong> Demo Mode</p>
          )}
          <p><strong>Payment status:</strong> {order.paymentStatus}</p>
          <h2>Total: ₹{order.total}</h2>

          <button className="place-order-button" onClick={() => navigate("/")}>
            Back to Menu ↗
          </button>
        </section>
      </main>
    );
  }

  if (!items.length) {
    return (
      <main className="checkout-page">
        <div className="checkout-heading">
          <h1>Your cart is <em>empty.</em></h1>
          <p>Let's find something delicious for you.</p>
          <button className="place-order-button" onClick={() => navigate("/")}>
            Explore our menu ↗
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <button
        className="back-to-menu"
        disabled={loading || Boolean(pendingDemoOrder)}
        onClick={() =>
          paymentStep ? setPaymentStep(false) : navigate("/")
        }
      >
        ← {paymentStep ? "Back to delivery details" : "Back to menu"}
      </button>

      <div className="checkout-heading">
        <span className="eyebrow">
          ✳ {paymentStep ? "FINAL STEP" : "ALMOST THERE"}
        </span>

        <h1>
          {paymentStep
            ? <>Make it <em>official.</em></>
            : <>Make it <em>yours.</em></>}
        </h1>

        <p>
          {pendingDemoOrder
            ? "Complete your Razorpay demo checkout."
            : paymentStep
            ? "Choose how you would like to pay."
            : "A few details and your favourites will be on their way."}
        </p>
      </div>

      <div className="checkout-layout">
        <section className="checkout-details">
          {pendingDemoOrder ? (
            <>
              <h2>Razorpay Checkout</h2>

              <div className="delivery-preview">
                <span className="payment-label">RAZORPAY DEMO MODE</span>
                <h3>Payment simulation</h3>
                <p>
                  This is a simulated checkout for project demonstration.
                  No real payment gateway is connected and no money will
                  be charged.
                </p>
                <p><strong>Order ID:</strong> {pendingDemoOrder._id}</p>
                <p><strong>Amount:</strong> ₹{pendingDemoOrder.total}</p>
              </div>

              <p className="checkout-message" role="status">
                Choose a test outcome below.
              </p>

              <button
                type="button"
                className="place-order-button"
                onClick={() => handleDemoPayment("success")}
                disabled={loading}
              >
                {loading ? "Processing..." : "Simulate Successful Payment ↗"}
              </button>

              <button
                type="button"
                className="back-to-menu"
                onClick={() => handleDemoPayment("failure")}
                disabled={loading}
              >
                Simulate Failed Payment
              </button>
            </>
          ) : paymentStep ? (
            <>
              <h2>Choose payment method</h2>

              <div className="payment-methods">
                <button
                  type="button"
                  className={`payment-option ${
                    paymentMethod === "cod" ? "selected" : ""
                  }`}
                  aria-pressed={paymentMethod === "cod"}
                  onClick={() => setPaymentMethod("cod")}
                  disabled={loading}
                >
                  <span className="payment-option-icon">₹</span>
                  <span className="payment-option-content">
                    <span className="payment-label">PAY ON DELIVERY</span>
                    <strong>Cash on Delivery</strong>
                    <span>Pay when your order arrives.</span>
                  </span>
                  <span className="payment-radio">
                    {paymentMethod === "cod" ? "✓" : ""}
                  </span>
                </button>

                <button
                  type="button"
                  className={`payment-option ${
                    paymentMethod === "razorpay" ? "selected" : ""
                  }`}
                  aria-pressed={paymentMethod === "razorpay"}
                  onClick={() => setPaymentMethod("razorpay")}
                  disabled={loading}
                >
                  <span className="payment-option-icon">↗</span>
                  <span className="payment-option-content">
                    <span className="payment-label">
                      SECURE CHECKOUT · DEMO MODE
                    </span>
                    <strong>Razorpay</strong>
                    <span>Simulated online payment for demonstration.</span>
                  </span>
                  <span className="payment-radio">
                    {paymentMethod === "razorpay" ? "✓" : ""}
                  </span>
                </button>
              </div>

              <div className="delivery-preview">
                <span className="payment-label">DELIVERY ADDRESS</span>
                <h3>{deliveryDetails.name}</h3>
                <p>{deliveryDetails.address}</p>
                <p>PIN: {deliveryDetails.pinCode}</p>
                <p>Phone: {deliveryDetails.phone}</p>
                <p>Email: {deliveryDetails.email}</p>
                {deliveryDetails.instructions && (
                  <p>Instructions: {deliveryDetails.instructions}</p>
                )}
              </div>

              {message && (
                <p className="checkout-message" role="alert">{message}</p>
              )}

              <button
                type="button"
                className="place-order-button"
                onClick={handlePlaceOrder}
                disabled={loading}
              >
                {loading
                  ? "Processing..."
                  : paymentMethod === "cod"
                  ? "Place COD Order ↗"
                  : "Proceed to Razorpay Demo ↗"}
              </button>
            </>
          ) : (
            <>
              <h2>Delivery details</h2>

              <form className="delivery-form" onSubmit={handleSubmit}>
                <label>
                  Full name
                  <input
                    name="name"
                    type="text"
                    placeholder="Your name"
                    minLength="2"
                    maxLength="60"
                    required
                  />
                </label>

                <label>
                  Phone number
                  <input
                    name="phone"
                    type="tel"
                    placeholder="10-digit phone number"
                    maxLength="10"
                    inputMode="numeric"
                    required
                  />
                </label>

                <label>
                  Email address
                  <input
                    name="email"
                    type="email"
                    placeholder="Your email"
                    maxLength="254"
                    required
                  />
                </label>

                <label>
                  Delivery address
                  <textarea
                    name="address"
                    placeholder="House number, street, locality..."
                    rows="4"
                    minLength="10"
                    maxLength="300"
                    required
                  />
                </label>

                <label>
                  PIN code
                  <input
                    name="pinCode"
                    type="text"
                    placeholder="6-digit PIN code"
                    inputMode="numeric"
                    maxLength="6"
                    required
                  />
                </label>

                <label>
                  Delivery instructions (optional)
                  <textarea
                    name="instructions"
                    placeholder="Anything we should know?"
                    rows="2"
                    maxLength="300"
                  />
                </label>

                {message && (
                  <p className="checkout-message" role="alert">{message}</p>
                )}

                <button type="submit" className="place-order-button">
                  Continue to payment ↗
                </button>
              </form>
            </>
          )}
        </section>

        <aside className="order-summary">
          <span className="cart-eyebrow">YOUR SELECTION</span>
          <h2>Order Summary</h2>

          {items.map((item) => (
            <div className="summary-item" key={item.id}>
              <img src={item.image} alt={item.name} />
              <div>
                <h3>{item.name}</h3>
                <p>Quantity: {item.quantity}</p>
              </div>
              <strong>₹{item.price * item.quantity}</strong>
            </div>
          ))}

          <div className="summary-breakdown">
            <div>
              <span>Estimated subtotal</span>
              <strong>₹{subtotal}</strong>
            </div>
            <div>
              <span>Estimated delivery</span>
              <strong>₹{deliveryFee}</strong>
            </div>
            <div className="summary-total">
              <span>Estimated total</span>
              <strong>₹{estimatedTotal}</strong>
            </div>
          </div>

          <p className="summary-note">
            Final prices and delivery charges are calculated by the server.
          </p>
        </aside>
      </div>
    </main>
  );
}

export default Checkout;
