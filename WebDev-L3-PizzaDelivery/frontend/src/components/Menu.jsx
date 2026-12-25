
import { useEffect, useState } from "react";
import PizzaCard from "./PizzaCard";
import "../styles/Menu.css";

function Menu() {
  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPizzas = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/products");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Could not load the menu.");
        }

        setPizzas(data.products || []);
      } catch (err) {
        setError(err.message || "Could not connect to the server.");
      } finally {
        setLoading(false);
      }
    };

    fetchPizzas();
  }, []);

  if (loading) {
    return <section className="menu"><p>Loading our pizzas...</p></section>;
  }

  if (error) {
    return <section className="menu"><p>{error}</p></section>;
  }

  return (
    <section className="menu" id="menu">
      <div className="menu-grid">
        {pizzas.map((pizza) => (
          <PizzaCard
            key={pizza._id}
            id={pizza._id}
            name={pizza.name}
            category={pizza.category}
            description={pizza.description}
            price={pizza.price}
            image={pizza.image}
          />
        ))}
      </div>
    </section>
  );
}

export default Menu;
