
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/Dashboard.css";

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingOrderId, setCancellingOrderId] = useState(null);

  const API_URL = "http://localhost:5000/api";

  const fetchOrders = async () => {
    try {
      const response = await fetch(`${API_URL}/orders/my-orders`, {
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load orders.");
      }

      setOrders(data.orders || []);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();

    const interval = setInterval(fetchOrders, 10000);

    return () => clearInterval(interval);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const handleCancelOrder = async (orderId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmed) return;

    try {
      setCancellingOrderId(orderId);
      setError("");

      const response = await fetch(
        `${API_URL}/orders/${orderId}/cancel`,
        {
          method: "PATCH",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to cancel your order.");
      }

      await fetchOrders();
    } catch (err) {
      setError(err.message);
    } finally {
      setCancellingOrderId(null);
    }
  };

  const canCancelOrder = (order) => {
    const cancellableStatus = ["placed", "confirmed"].includes(
      order.orderStatus
    );

    const supportedPayment =
      order.paymentMethod === "cod" ||
      (order.paymentMethod === "razorpay" &&
        order.paymentMode === "demo");

    return cancellableStatus && supportedPayment;
  };

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <Link to="/" className="dashboard-brand">
          CRUST & CO.
        </Link>

        <nav className="dashboard-nav">
          <Link to="/">Home</Link>
          <Link to="/build-pizza">Build Your Pizza</Link>
          <Link to="/dashboard">My Orders</Link>

          <button onClick={handleLogout} className="dashboard-logout">
            Log Out
          </button>
        </nav>
      </header>

      <section className="dashboard-welcome">
        <p className="dashboard-eyebrow">YOUR ACCOUNT</p>

        <h1>
          Welcome back{user?.name ? `, ${user.name}` : ""}.
        </h1>

        <p>Your next favourite pizza is just around the corner.</p>

        <div className="dashboard-actions">
          <Link to="/" className="dashboard-order-button">
            Explore Our Menu
          </Link>

          <Link to="/build-pizza" className="dashboard-build-button">
            Build Your Pizza
          </Link>
        </div>
      </section>

      <section className="dashboard-orders">
        <div className="dashboard-section-heading">
          <div>
            <p className="dashboard-eyebrow">ORDER HISTORY</p>
            <h2>Your Orders</h2>
          </div>

          <Link to="/" className="dashboard-browse-link">
            Order something delicious →
          </Link>
        </div>

        {loading && <p>Loading your orders...</p>}

        {error && <p className="dashboard-error">{error}</p>}

        {!loading && !error && orders.length === 0 && (
          <div className="dashboard-empty">
            <h3>No orders yet.</h3>
            <p>Your pizza adventures will appear here.</p>

            <Link to="/build-pizza">
              Create your first pizza →
            </Link>
          </div>
        )}

        {!loading && !error && orders.length > 0 && (
          <div className="dashboard-order-list">
            {orders.map((order) => (
              <article
                className="dashboard-order-card"
                key={order._id}
              >
                <div>
                  <p className="dashboard-order-id">
                    ORDER #{order._id.slice(-6).toUpperCase()}
                  </p>

                  <h3>₹{order.total}</h3>

                  <p className="dashboard-order-date">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="dashboard-order-status">
                  <span>{order.orderStatus}</span>
                  <p>Payment: {order.paymentStatus}</p>

                  {canCancelOrder(order) && (
                    <button
                      type="button"
                      className="dashboard-cancel-button"
                      onClick={() => handleCancelOrder(order._id)}
                      disabled={cancellingOrderId === order._id}
                    >
                      {cancellingOrderId === order._id
                        ? "Cancelling..."
                        : "Cancel Order"}
                    </button>
                  )}

                  {order.orderStatus === "cancelled" && (
                    <p className="dashboard-cancelled-message">
                      This order has been cancelled.
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default Dashboard;
