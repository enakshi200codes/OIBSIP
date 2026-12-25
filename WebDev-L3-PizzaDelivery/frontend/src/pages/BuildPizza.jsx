
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import pizzaImage from "../assets/pizza-hg.jpg";

const API_URL = "http://localhost:5000/api";

function BuildPizza() {
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [base, setBase] = useState(null);
  const [sauce, setSauce] = useState(null);
  const [cheese, setCheese] = useState(null);
  const [selectedVegetables, setSelectedVegetables] = useState([]);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const fetchInventory = async () => {
      try {
        const response = await fetch(
          `${API_URL}/inventory/available`
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Could not load available ingredients."
          );
        }

        const items = data.items || [];

        setInventory(items);

        const availableBases = items.filter(
          (item) => item.category === "base"
        );

        const availableSauces = items.filter(
          (item) => item.category === "sauce"
        );

        const availableCheeses = items.filter(
          (item) => item.category === "cheese"
        );

        setBase(availableBases[0] || null);
        setSauce(availableSauces[0] || null);
        setCheese(availableCheeses[0] || null);
      } catch (err) {
        setError(
          err.message || "Could not connect to the server."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInventory();
  }, []);

  const bases = inventory.filter(
    (item) => item.category === "base"
  );

  const sauces = inventory.filter(
    (item) => item.category === "sauce"
  );

  const cheeses = inventory.filter(
    (item) => item.category === "cheese"
  );

  const vegetables = inventory.filter(
    (item) => item.category === "vegetable"
  );

  const vegetablePrice = selectedVegetables.reduce(
    (total, vegetable) =>
      total + Number(vegetable.unitPrice || 0),
    0
  );

  const totalPrice =
    249 +
    Number(base?.unitPrice || 0) +
    Number(sauce?.unitPrice || 0) +
    Number(cheese?.unitPrice || 0) +
    vegetablePrice;

  const toggleVegetable = (vegetable) => {
    setSelectedVegetables((current) => {
      const exists = current.some(
        (item) => item._id === vegetable._id
      );

      if (exists) {
        return current.filter(
          (item) => item._id !== vegetable._id
        );
      }

      return [...current, vegetable];
    });

    setAdded(false);
  };

  const handleAddToCart = () => {
    if (!base || !sauce || !cheese) {
      return;
    }

    const customPizza = {
      id: `custom-${Date.now()}`,
      itemType: "custom",

      baseId: base._id,
      sauceId: sauce._id,
      cheeseId: cheese._id,

      vegetableIds: selectedVegetables.map(
        (item) => item._id
      ),

      name: "Your Custom Pizza",

      description: [
        base.name,
        sauce.name,
        cheese.name,
        ...selectedVegetables.map((item) => item.name),
      ].join(", "),

      price: totalPrice,
      image: pizzaImage,
    };

    addToCart(customPizza);
    setAdded(true);
  };

  const selectStyle = {
    width: "100%",
    padding: "14px",
    marginTop: "10px",
    border: "1px solid #ded8ce",
    background: "#fffdf8",
    color: "#292722",
    borderRadius: "4px",
  };

  const sectionStyle = {
    marginBottom: "30px",
    padding: "24px",
    background: "#fffdf8",
    border: "1px solid #e6ded2",
  };

  if (loading) {
    return (
      <main
        style={{
          minHeight: "100vh",
          background: "#f4ebdd",
          color: "#292722",
          padding: "50px 7%",
        }}
      >
        <p>Loading available ingredients...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main
        style={{
          minHeight: "100vh",
          background: "#f4ebdd",
          color: "#292722",
          padding: "50px 7%",
        }}
      >
        <h2>Could not load the pizza builder.</h2>
        <p>{error}</p>
        <Link to="/">Back to Menu</Link>
      </main>
    );
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f4ebdd",
        color: "#292722",
        padding: "35px 7%",
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "55px",
        }}
      >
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

        <Link to="/" style={{ color: "#6e252b" }}>
          Back to Menu
        </Link>
      </header>

      <div style={{ maxWidth: "1000px", margin: "auto" }}>
        <div style={{ marginBottom: "40px" }}>
          <p
            style={{
              color: "#6e252b",
              fontSize: "12px",
              letterSpacing: "3px",
              fontWeight: "700",
            }}
          >
            MADE YOUR WAY
          </p>

          <h1
            style={{
              fontFamily: "Fraunces, serif",
              fontSize: "clamp(38px, 6vw, 60px)",
              fontWeight: "500",
              margin: "15px 0",
            }}
          >
            Build your perfect pizza.
          </h1>

          <p style={{ color: "#77736c", lineHeight: "1.7" }}>
            Your crust, your sauce, your rules. Create something
            delicious from scratch.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "35px",
            alignItems: "start",
          }}
        >
          <div>
            <section style={sectionStyle}>
              <h2>01. Choose your base</h2>

              {bases.length > 0 ? (
                <select
                  value={base?._id || ""}
                  onChange={(e) => {
                    setBase(
                      bases.find(
                        (item) => item._id === e.target.value
                      ) || null
                    );
                    setAdded(false);
                  }}
                  style={selectStyle}
                >
                  {bases.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name} (+₹{item.unitPrice})
                    </option>
                  ))}
                </select>
              ) : (
                <p>No bases currently available.</p>
              )}
            </section>

            <section style={sectionStyle}>
              <h2>02. Pick your sauce</h2>

              {sauces.length > 0 ? (
                <select
                  value={sauce?._id || ""}
                  onChange={(e) => {
                    setSauce(
                      sauces.find(
                        (item) => item._id === e.target.value
                      ) || null
                    );
                    setAdded(false);
                  }}
                  style={selectStyle}
                >
                  {sauces.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name} (+₹{item.unitPrice})
                    </option>
                  ))}
                </select>
              ) : (
                <p>No sauces currently available.</p>
              )}
            </section>

            <section style={sectionStyle}>
              <h2>03. Select your cheese</h2>

              {cheeses.length > 0 ? (
                <select
                  value={cheese?._id || ""}
                  onChange={(e) => {
                    setCheese(
                      cheeses.find(
                        (item) => item._id === e.target.value
                      ) || null
                    );
                    setAdded(false);
                  }}
                  style={selectStyle}
                >
                  {cheeses.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name} (+₹{item.unitPrice})
                    </option>
                  ))}
                </select>
              ) : (
                <p>No cheeses currently available.</p>
              )}
            </section>

            <section style={sectionStyle}>
              <h2>04. Add your vegetables</h2>

              <p style={{ color: "#77736c", margin: "10px 0 20px" }}>
                Select as many as you like.
              </p>

              {vegetables.length > 0 ? (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "15px",
                  }}
                >
                  {vegetables.map((vegetable) => (
                    <label
                      key={vegetable._id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        fontSize: "13px",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={selectedVegetables.some(
                          (item) => item._id === vegetable._id
                        )}
                        onChange={() =>
                          toggleVegetable(vegetable)
                        }
                      />

                      {vegetable.name}

                      <span style={{ color: "#77736c" }}>
                        +₹{vegetable.unitPrice}
                      </span>
                    </label>
                  ))}
                </div>
              ) : (
                <p>No vegetables currently available.</p>
              )}
            </section>
          </div>

          <aside
            style={{
              padding: "25px",
              background: "#292722",
              color: "#f4ebdd",
              position: "sticky",
              top: "100px",
            }}
          >
            <img
              src={pizzaImage}
              alt="Crust and Co. pizza"
              style={{
                width: "100%",
                height: "210px",
                objectFit: "cover",
                marginBottom: "25px",
              }}
            />

            <p
              style={{
                color: "#d99a54",
                fontSize: "11px",
                letterSpacing: "2px",
              }}
            >
              YOUR CREATION
            </p>

            <h2
              style={{
                fontFamily: "Fraunces, serif",
                fontSize: "29px",
                margin: "12px 0 20px",
              }}
            >
              Your Custom Pizza
            </h2>

            <div style={{ lineHeight: "2", fontSize: "13px" }}>
              <p>Base: {base?.name || "Not available"}</p>
              <p>Sauce: {sauce?.name || "Not available"}</p>
              <p>Cheese: {cheese?.name || "Not available"}</p>

              <p>
                Vegetables:{" "}
                {selectedVegetables.length
                  ? selectedVegetables
                      .map((item) => item.name)
                      .join(", ")
                  : "None selected"}
              </p>
            </div>

            <hr
              style={{
                border: "none",
                borderTop: "1px solid #514e46",
                margin: "22px 0",
              }}
            />

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "20px",
                fontWeight: "700",
              }}
            >
              <span>Total</span>
              <span>₹{totalPrice}</span>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={!base || !sauce || !cheese}
              style={{
                width: "100%",
                padding: "15px",
                marginTop: "25px",
                background: "#d99a54",
                color: "#292722",
                border: "none",
                fontWeight: "700",
                cursor:
                  !base || !sauce || !cheese
                    ? "not-allowed"
                    : "pointer",
                opacity:
                  !base || !sauce || !cheese ? 0.5 : 1,
              }}
            >
              Add to Cart
            </button>

            {added && (
              <p
                style={{
                  marginTop: "15px",
                  color: "#b9d4a6",
                  fontSize: "13px",
                }}
              >
                Added to your cart!
              </p>
            )}

            <button
              onClick={() => navigate("/checkout")}
              style={{
                width: "100%",
                padding: "13px",
                marginTop: "12px",
                background: "transparent",
                color: "#f4ebdd",
                border: "1px solid #f4ebdd",
              }}
            >
              Go to Checkout
            </button>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default BuildPizza;
