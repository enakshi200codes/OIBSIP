
import "../styles/PizzaCard.css";
import { useCart } from "../context/CartContext";

function PizzaCard({
  id,
  name,
  category,
  description,
  price,
  image,
}) {
  const { addToCart } = useCart();

  return (
    <article className="pizza-card">
      <div className="pizza-card-image">
        <img src={image} alt={name} />
      </div>

      <div className="pizza-card-info">
        <div className="pizza-card-details">
          <span className="pizza-category">{category}</span>
          <h3>{name}</h3>
          <p>{description}</p>
        </div>

        <div className="pizza-card-bottom">
          <span className="pizza-price">₹{price}</span>

          <button
            className="add-button"
            aria-label={`Add ${name}`}
            onClick={() =>
              addToCart({
                id,
                productId: id,
                itemType: "menu",
                name,
                price,
                image,
              })
            }
          >
            +
          </button>
        </div>
      </div>
    </article>
  );
}

export default PizzaCard;
