import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const API_URL = "http://localhost:5000/api";

const orderStatuses = [
  "placed",
  "confirmed",
  "preparing",
  "out-for-delivery",
  "delivered",
  "cancelled",
];

const emptyProductForm = {
  name: "",
  description: "",
  category: "classic",
  price: 0,
  image: "",
  ingredients: "",
  stock: 20,
  lowStockThreshold: 5,
  isAvailable: true,
  isFeatured: false,
};

function AdminDashboard() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState("");

  const [showInventoryForm, setShowInventoryForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [inventoryForm, setInventoryForm] = useState({
    name: "",
    category: "vegetable",
    stock: 0,
    lowStockThreshold: 5,
    unitPrice: 0,
  });

  const [productForm, setProductForm] = useState(emptyProductForm);

  const request = async (endpoint, options = {}) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
      credentials: "include",
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok || data.success === false) {
      throw new Error(data.message || "Request failed.");
    }

    return data;
  };

  const loadDashboard = async () => {
    try {
      const [
        userData,
        orderData,
        inventoryData,
        lowStockData,
        productData,
      ] = await Promise.all([
        request("/auth/me"),
        request("/orders"),
        request("/inventory"),
        request("/inventory/low-stock"),
        request("/products"),
      ]);

      if (userData.user?.role !== "admin") {
        navigate("/admin/login", { replace: true });
        return;
      }

      setOrders(orderData.orders || []);
      setInventory(inventoryData.items || []);
      setLowStock(lowStockData.items || []);
      setProducts(productData.products || []);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const updateOrderStatus = async (order, status) => {
    if (
      order.paymentMethod === "cod" &&
      status === "delivered" &&
      order.paymentStatus !== "paid"
    ) {
      const confirmed = window.confirm(
        "Have you received the cash payment from the customer? Only confirm delivery after collecting the payment."
      );

      if (!confirmed) return;
    }

    setUpdating(order._id);
    setError("");

    try {
      await request(`/orders/${order._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      await loadDashboard();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating("");
    }
  };

  const updateStock = async (item) => {
    const enteredStock = window.prompt(
      `Enter new stock quantity for ${item.name}:`,
      String(item.stock)
    );

    if (enteredStock === null) return;

    const stock = Number(enteredStock);

    if (
      enteredStock.trim() === "" ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      setError("Stock must be a non-negative whole number.");
      return;
    }

    setUpdating(item._id);
    setError("");

    try {
      await request(`/inventory/${item._id}/stock`, {
        method: "PATCH",
        body: JSON.stringify({ stock }),
      });

      await loadDashboard();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating("");
    }
  };

  // INVENTORY MANAGEMENT

  const openCreateInventory = () => {
    setEditingItem(null);

    setInventoryForm({
      name: "",
      category: "vegetable",
      stock: 0,
      lowStockThreshold: 5,
      unitPrice: 0,
    });

    setShowInventoryForm(true);
  };

  const openEditInventory = (item) => {
    setEditingItem(item);

    setInventoryForm({
      name: item.name,
      category: item.category,
      stock: item.stock,
      lowStockThreshold: item.lowStockThreshold,
      unitPrice: item.unitPrice ?? 0,
    });

    setShowInventoryForm(true);
  };

  const handleInventoryChange = (e) => {
    const { name, value, type } = e.target;

    setInventoryForm((previous) => ({
      ...previous,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  const handleInventorySubmit = async (e) => {
    e.preventDefault();
    setError("");

    const payload = {
      ...inventoryForm,
      name: inventoryForm.name.trim(),
      category: inventoryForm.category.trim(),
      stock: Number(inventoryForm.stock),
      lowStockThreshold: Number(inventoryForm.lowStockThreshold),
      unitPrice: Number(inventoryForm.unitPrice),
    };

    if (
      !payload.name ||
      !payload.category ||
      !Number.isInteger(payload.stock) ||
      payload.stock < 0 ||
      !Number.isInteger(payload.lowStockThreshold) ||
      payload.lowStockThreshold < 0 ||
      !Number.isFinite(payload.unitPrice) ||
      payload.unitPrice < 0
    ) {
      setError("Please enter valid inventory details.");
      return;
    }

    setUpdating("inventory-form");

    try {
      if (editingItem) {
        await request(`/inventory/${editingItem._id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await request("/inventory", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      setShowInventoryForm(false);
      setEditingItem(null);

      await loadDashboard();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating("");
    }
  };

  const closeInventoryForm = () => {
    setShowInventoryForm(false);
    setEditingItem(null);
  };

  // PRODUCT MANAGEMENT

  const openCreateProduct = () => {
    setEditingProduct(null);
    setProductForm({ ...emptyProductForm });
    setShowProductForm(true);
  };

  const openEditProduct = (product) => {
    setEditingProduct(product);

    setProductForm({
      name: product.name || "",
      description: product.description || "",
      category: product.category || "classic",
      price: product.price ?? 0,
      image: product.image || "",
      ingredients: Array.isArray(product.ingredients)
        ? product.ingredients.join(", ")
        : "",
      stock: product.stock ?? 0,
      lowStockThreshold: product.lowStockThreshold ?? 5,
      isAvailable: product.isAvailable ?? true,
      isFeatured: product.isFeatured ?? false,
    });

    setShowProductForm(true);
  };

  const handleProductChange = (e) => {
    const { name, value, type, checked } = e.target;

    setProductForm((previous) => ({
      ...previous,
      [name]:
        type === "checkbox"
          ? checked
          : type === "number"
            ? Number(value)
            : value,
    }));
  };

  // UPDATED: AUTOMATIC SLUG GENERATION

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const slug = productForm.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const payload = {
      ...productForm,
      name: productForm.name.trim(),
      slug,
      description: productForm.description.trim(),
      image: productForm.image.trim(),
      ingredients: productForm.ingredients
        .split(",")
        .map((ingredient) => ingredient.trim())
        .filter(Boolean),
      price: Number(productForm.price),
      stock: Number(productForm.stock),
      lowStockThreshold: Number(productForm.lowStockThreshold),
    };

    if (
      !payload.name ||
      !payload.slug ||
      !payload.description ||
      !payload.image ||
      !payload.category ||
      !Number.isFinite(payload.price) ||
      payload.price < 0 ||
      !Number.isInteger(payload.stock) ||
      payload.stock < 0 ||
      !Number.isInteger(payload.lowStockThreshold) ||
      payload.lowStockThreshold < 0
    ) {
      setError("Please enter valid product details.");
      return;
    }

    setUpdating("product-form");

    try {
      if (editingProduct) {
        await request(`/products/${editingProduct._id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await request("/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      setShowProductForm(false);
      setEditingProduct(null);
      setProductForm({ ...emptyProductForm });

      await loadDashboard();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating("");
    }
  };

  const deleteProduct = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${product.name}?`
    );

    if (!confirmed) return;

    setUpdating(product._id);
    setError("");

    try {
      await request(`/products/${product._id}`, {
        method: "DELETE",
      });

      await loadDashboard();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating("");
    }
  };

  const closeProductForm = () => {
    setShowProductForm(false);
    setEditingProduct(null);
    setProductForm({ ...emptyProductForm });
  };

  // AUTHENTICATION

  const handleLogout = async () => {
    try {
      await request("/auth/logout", { method: "POST" });
    } catch (err) {
      setError(err.message);
    } finally {
      navigate("/admin/login", { replace: true });
    }
  };

  if (loading) {
    return (
      <main style={{ padding: "50px" }}>
        Loading admin dashboard...
      </main>
    );
  }

  const buttonStyle = {
    padding: "11px 17px",
    background: "#6e252b",
    color: "#fff",
    border: "none",
    cursor: "pointer",
  };

  const inputStyle = {
    width: "100%",
    padding: "12px",
    border: "1px solid #ded8ce",
    background: "#fffdf8",
    boxSizing: "border-box",
  };

  const secondaryButtonStyle = {
    ...buttonStyle,
    background: "transparent",
    color: "#6e252b",
    border: "1px solid #6e252b",
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f4ebdd",
        color: "#292722",
        padding: "30px 6%",
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "15px",
          marginBottom: "45px",
        }}
      >
        <div>
          <Link
            to="/"
            style={{
              color: "#6e252b",
              fontFamily: "Fraunces, serif",
              fontSize: "25px",
              fontWeight: "700",
              textDecoration: "none",
            }}
          >
            CRUST & CO.
          </Link>

          <p style={{ color: "#77736c", fontSize: "12px" }}>
            ADMINISTRATION PANEL
          </p>
        </div>

        <button
          onClick={handleLogout}
          style={{
            padding: "12px 20px",
            border: "1px solid #6e252b",
            background: "transparent",
            color: "#6e252b",
            cursor: "pointer",
          }}
        >
          Log Out
        </button>
      </header>

      <section style={{ marginBottom: "40px" }}>
        <p
          style={{
            color: "#6e252b",
            fontSize: "11px",
            letterSpacing: "3px",
          }}
        >
          OVERVIEW
        </p>

        <h1
          style={{
            fontFamily: "Fraunces, serif",
            fontSize: "clamp(35px, 5vw, 52px)",
            fontWeight: "500",
          }}
        >
          Admin Dashboard.
        </h1>

        <p style={{ color: "#77736c" }}>
          Manage your orders and keep the kitchen running smoothly.
        </p>
      </section>

      {error && (
        <p
          style={{
            padding: "14px",
            marginBottom: "25px",
            background: "#f8e4e0",
            color: "#a52b20",
          }}
        >
          {error}
        </p>
      )}

      {/* OVERVIEW */}

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "18px",
          marginBottom: "45px",
        }}
      >
        {[
          { label: "Total Orders", value: orders.length },
          { label: "Products", value: products.length },
          { label: "Inventory Items", value: inventory.length },
          { label: "Low Stock Items", value: lowStock.length },
        ].map((stat) => (
          <article
            key={stat.label}
            style={{
              padding: "25px",
              background: "#fffdf8",
              border: "1px solid #e6ded2",
            }}
          >
            <p style={{ color: "#77736c", fontSize: "13px" }}>
              {stat.label}
            </p>

            <h2
              style={{
                fontFamily: "Fraunces, serif",
                fontSize: "36px",
                marginTop: "10px",
              }}
            >
              {stat.value}
            </h2>
          </article>
        ))}
      </section>

      {/* LOW STOCK ALERTS */}

      <section style={{ marginBottom: "55px" }}>
        <h2
          style={{
            fontFamily: "Fraunces, serif",
            fontSize: "32px",
            fontWeight: "500",
            marginBottom: "20px",
          }}
        >
          Inventory Alerts
        </h2>

        {lowStock.length === 0 ? (
          <div
            style={{
              padding: "22px",
              background: "#e8eee1",
              color: "#405b38",
            }}
          >
            All inventory items are sufficiently stocked.
          </div>
        ) : (
          <div style={{ display: "grid", gap: "12px" }}>
            {lowStock.map((item) => (
              <article
                key={item._id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "15px",
                  padding: "20px",
                  background: "#fff4e5",
                  border: "1px solid #e8c99e",
                }}
              >
                <div>
                  <h3>{item.name}</h3>
                  <p style={{ fontSize: "12px", color: "#77736c" }}>
                    {item.category}
                  </p>
                </div>

                <div style={{ textAlign: "right" }}>
                  <p style={{ color: "#a34d24", fontWeight: "700" }}>
                    {item.stock} remaining
                  </p>

                  <p style={{ fontSize: "12px", color: "#77736c" }}>
                    Alert threshold: {item.lowStockThreshold}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* CUSTOMER ORDERS */}

      <section style={{ marginBottom: "55px" }}>
        <h2
          style={{
            fontFamily: "Fraunces, serif",
            fontSize: "32px",
            fontWeight: "500",
            marginBottom: "20px",
          }}
        >
          Customer Orders
        </h2>

        {orders.length === 0 ? (
          <p>No orders have been placed yet.</p>
        ) : (
          <div style={{ display: "grid", gap: "15px" }}>
            {orders.map((order) => (
              <article
                key={order._id}
                style={{
                  padding: "22px",
                  background: "#fffdf8",
                  border: "1px solid #e6ded2",
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: "18px",
                  alignItems: "center",
                }}
              >
                <div>
                  <p style={{ color: "#77736c", fontSize: "11px" }}>
                    ORDER #{order._id.slice(-6).toUpperCase()}
                  </p>

                  <h3 style={{ margin: "8px 0" }}>
                    ₹{order.total}
                  </h3>

                  <p style={{ fontSize: "13px" }}>
                    {order.user?.name || "Customer"}
                  </p>

                  <p style={{ color: "#77736c", fontSize: "12px" }}>
                    {order.user?.email || ""}
                  </p>
                </div>

                <div>
                  <p style={{ fontSize: "12px", color: "#77736c" }}>
                    Payment: {order.paymentStatus}
                  </p>

                  <p style={{ fontSize: "12px", color: "#77736c" }}>
                    Method:{" "}
                    {order.paymentMethod === "cod"
                      ? "Cash on Delivery"
                      : order.paymentMode === "demo"
                        ? "Razorpay · Demo"
                        : "Razorpay"}
                  </p>

                  {order.paymentMode === "demo" && (
                    <p
                      style={{
                        fontSize: "11px",
                        color: "#8a642e",
                        marginTop: "5px",
                        fontWeight: "600",
                      }}
                    >
                      TEST TRANSACTION · NO REAL PAYMENT
                    </p>
                  )}

                  {order.paymentMethod === "cod" &&
                    order.paymentStatus !== "paid" && (
                      <p
                        style={{
                          fontSize: "12px",
                          color: "#a34d24",
                          marginTop: "6px",
                        }}
                      >
                        Collect cash before confirming delivery.
                      </p>
                    )}

                  <p style={{ fontSize: "12px", color: "#77736c" }}>
                    Date:{" "}
                    {order.createdAt
                      ? new Date(order.createdAt).toLocaleDateString()
                      : "—"}
                  </p>
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "12px",
                      marginBottom: "8px",
                    }}
                  >
                    Order Status
                  </label>

                  <select
                    value={order.orderStatus}
                    disabled={updating === order._id}
                    onChange={(e) =>
                      updateOrderStatus(order, e.target.value)
                    }
                    style={inputStyle}
                  >
                    {orderStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status.replaceAll("-", " ")}
                      </option>
                    ))}
                  </select>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* PRODUCT MANAGEMENT */}

      <section style={{ marginBottom: "55px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "15px",
            marginBottom: "20px",
          }}
        >
          <h2
            style={{
              fontFamily: "Fraunces, serif",
              fontSize: "32px",
              fontWeight: "500",
            }}
          >
            Product Management
          </h2>

          <button onClick={openCreateProduct} style={buttonStyle}>
            + Create Product
          </button>
        </div>

        {showProductForm && (
          <form
            onSubmit={handleProductSubmit}
            style={{
              padding: "25px",
              marginBottom: "25px",
              background: "#fffdf8",
              border: "1px solid #e6ded2",
              display: "grid",
              gap: "15px",
            }}
          >
            <h3
              style={{
                fontFamily: "Fraunces, serif",
                fontSize: "24px",
              }}
            >
              {editingProduct ? "Edit Product" : "Create Product"}
            </h3>

            <label>
              Product Name
              <input
                name="name"
                value={productForm.name}
                onChange={handleProductChange}
                placeholder="Example: Farmhouse"
                required
                style={{ ...inputStyle, marginTop: "7px" }}
              />
            </label>

            <label>
              Description
              <textarea
                name="description"
                value={productForm.description}
                onChange={handleProductChange}
                required
                rows="3"
                style={{ ...inputStyle, marginTop: "7px" }}
              />
            </label>

            <label>
              Category
              <select
                name="category"
                value={productForm.category}
                onChange={handleProductChange}
                style={{ ...inputStyle, marginTop: "7px" }}
              >
                <option value="classic">Classic</option>
                <option value="vegetarian">Vegetarian</option>
                <option value="cheese-lovers">Cheese Lovers</option>
                <option value="signature">Signature</option>
              </select>
            </label>

            <label>
              Price (₹)
              <input
                type="number"
                name="price"
                min="0"
                step="0.01"
                value={productForm.price}
                onChange={handleProductChange}
                required
                style={{ ...inputStyle, marginTop: "7px" }}
              />
            </label>

            <label>
              Image URL
              <input
                type="url"
                name="image"
                value={productForm.image}
                onChange={handleProductChange}
                placeholder="https://..."
                required
                style={{ ...inputStyle, marginTop: "7px" }}
              />
            </label>

            <label>
              Ingredients (separate with commas)
              <input
                name="ingredients"
                value={productForm.ingredients}
                onChange={handleProductChange}
                placeholder="Tomato, Mozzarella, Basil"
                style={{ ...inputStyle, marginTop: "7px" }}
              />
            </label>

            <label>
              Stock Quantity
              <input
                type="number"
                name="stock"
                min="0"
                step="1"
                value={productForm.stock}
                onChange={handleProductChange}
                required
                style={{ ...inputStyle, marginTop: "7px" }}
              />
            </label>

            <label>
              Low Stock Threshold
              <input
                type="number"
                name="lowStockThreshold"
                min="0"
                step="1"
                value={productForm.lowStockThreshold}
                onChange={handleProductChange}
                required
                style={{ ...inputStyle, marginTop: "7px" }}
              />
            </label>

            <label
              style={{
                display: "flex",
                gap: "10px",
                alignItems: "center",
              }}
            >
              <input
                type="checkbox"
                name="isAvailable"
                checked={productForm.isAvailable}
                onChange={handleProductChange}
              />
              Product Available
            </label>

            <label
              style={{
                display: "flex",
                gap: "10px",
                alignItems: "center",
              }}
            >
              <input
                type="checkbox"
                name="isFeatured"
                checked={productForm.isFeatured}
                onChange={handleProductChange}
              />
              Featured Product
            </label>

            <div
              style={{
                display: "flex",
                gap: "12px",
                flexWrap: "wrap",
              }}
            >
              <button
                type="submit"
                disabled={updating === "product-form"}
                style={buttonStyle}
              >
                {updating === "product-form"
                  ? "Saving..."
                  : editingProduct
                    ? "Save Changes"
                    : "Create Product"}
              </button>

              <button
                type="button"
                onClick={closeProductForm}
                style={secondaryButtonStyle}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {products.length === 0 ? (
          <p>No products found.</p>
        ) : (
          <div style={{ display: "grid", gap: "12px" }}>
            {products.map((product) => (
              <article
                key={product._id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "18px",
                  padding: "20px",
                  background: "#fffdf8",
                  border: "1px solid #e6ded2",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "18px",
                    flex: "1",
                    minWidth: "220px",
                  }}
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    style={{
                      width: "85px",
                      height: "85px",
                      objectFit: "cover",
                    }}
                  />

                  <div>
                    <h3>{product.name}</h3>

                    <p
                      style={{
                        color: "#77736c",
                        fontSize: "12px",
                      }}
                    >
                      {product.category}
                    </p>

                    <p style={{ marginTop: "7px" }}>
                      ₹{product.price}
                    </p>

                    <p
                      style={{
                        fontSize: "12px",
                        color: "#77736c",
                      }}
                    >
                      Stock: {product.stock}
                    </p>

                    <p
                      style={{
                        fontSize: "12px",
                        color: product.isAvailable
                          ? "#405b38"
                          : "#a52b20",
                      }}
                    >
                      {product.isAvailable
                        ? "Available"
                        : "Unavailable"}
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                    flexWrap: "wrap",
                  }}
                >
                  <button
                    onClick={() => openEditProduct(product)}
                    style={secondaryButtonStyle}
                  >
                    Edit
                  </button>

                  <button
                    disabled={updating === product._id}
                    onClick={() => deleteProduct(product)}
                    style={{
                      ...buttonStyle,
                      background: "#a52b20",
                    }}
                  >
                    {updating === product._id
                      ? "Deleting..."
                      : "Delete"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* INVENTORY MANAGEMENT */}

      <section style={{ marginBottom: "50px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "15px",
            marginBottom: "20px",
          }}
        >
          <h2
            style={{
              fontFamily: "Fraunces, serif",
              fontSize: "32px",
              fontWeight: "500",
            }}
          >
            Inventory Management
          </h2>

          <button onClick={openCreateInventory} style={buttonStyle}>
            + Create Inventory
          </button>
        </div>

        {showInventoryForm && (
          <form
            onSubmit={handleInventorySubmit}
            style={{
              padding: "25px",
              marginBottom: "25px",
              background: "#fffdf8",
              border: "1px solid #e6ded2",
              display: "grid",
              gap: "15px",
            }}
          >
            <h3
              style={{
                fontFamily: "Fraunces, serif",
                fontSize: "24px",
              }}
            >
              {editingItem
                ? "Edit Inventory Item"
                : "Create Inventory Item"}
            </h3>

            <label>
              Item Name
              <input
                name="name"
                value={inventoryForm.name}
                onChange={handleInventoryChange}
                placeholder="Enter item name"
                required
                style={{ ...inputStyle, marginTop: "7px" }}
              />
            </label>

            <label>
              Category
              <input
                name="category"
                value={inventoryForm.category}
                onChange={handleInventoryChange}
                placeholder="Enter category"
                required
                style={{ ...inputStyle, marginTop: "7px" }}
              />
            </label>

            <label>
              Stock Quantity
              <input
                type="number"
                name="stock"
                min="0"
                step="1"
                value={inventoryForm.stock}
                onChange={handleInventoryChange}
                required
                style={{ ...inputStyle, marginTop: "7px" }}
              />
            </label>

            <label>
              Unit Price (₹)
              <input
                type="number"
                name="unitPrice"
                min="0"
                step="0.01"
                value={inventoryForm.unitPrice}
                onChange={handleInventoryChange}
                required
                style={{ ...inputStyle, marginTop: "7px" }}
              />
            </label>

            <label>
              Low Stock Alert Threshold
              <input
                type="number"
                name="lowStockThreshold"
                min="0"
                step="1"
                value={inventoryForm.lowStockThreshold}
                onChange={handleInventoryChange}
                required
                style={{ ...inputStyle, marginTop: "7px" }}
              />
            </label>

            <div
              style={{
                display: "flex",
                gap: "12px",
                flexWrap: "wrap",
              }}
            >
              <button
                type="submit"
                disabled={updating === "inventory-form"}
                style={buttonStyle}
              >
                {updating === "inventory-form"
                  ? "Saving..."
                  : editingItem
                    ? "Save Changes"
                    : "Create Item"}
              </button>

              <button
                type="button"
                onClick={closeInventoryForm}
                style={secondaryButtonStyle}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {inventory.length === 0 ? (
          <p>No inventory items found.</p>
        ) : (
          <div style={{ display: "grid", gap: "12px" }}>
            {inventory.map((item) => (
              <article
                key={item._id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "15px",
                  padding: "20px",
                  background: "#fffdf8",
                  border: "1px solid #e6ded2",
                }}
              >
                <div>
                  <h3>{item.name}</h3>

                  <p
                    style={{
                      color: "#77736c",
                      fontSize: "12px",
                    }}
                  >
                    {item.category}
                  </p>

                  <p
                    style={{
                      fontSize: "13px",
                      marginTop: "7px",
                    }}
                  >
                    Current stock: {item.stock}
                  </p>

                  <p style={{ fontSize: "13px" }}>
                    Unit price: ₹{item.unitPrice ?? 0}
                  </p>

                  <p
                    style={{
                      fontSize: "12px",
                      color: "#77736c",
                    }}
                  >
                    Alert threshold: {item.lowStockThreshold}
                  </p>
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                    flexWrap: "wrap",
                  }}
                >
                  <button
                    disabled={updating === item._id}
                    onClick={() => updateStock(item)}
                    style={buttonStyle}
                  >
                    {updating === item._id
                      ? "Updating..."
                      : "Update Stock"}
                  </button>

                  <button
                    onClick={() => openEditInventory(item)}
                    style={secondaryButtonStyle}
                  >
                    Edit Details
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminDashboard;