import "../styles/BrandLoader.css";

function BrandLoader({
  message = "PREPARING SOMETHING DELICIOUS...",
}) {
  return (
    <div className="brand-loader">
      <div className="brand-loader-content">
        <div className="loader-pizza">
          <div className="loader-pizza-base">
            <span className="pizza-topping topping-one" />
            <span className="pizza-topping topping-two" />
            <span className="pizza-topping topping-three" />
            <span className="pizza-topping topping-four" />
            <span className="pizza-topping topping-five" />
          </div>
        </div>

        <div className="loader-progress">
          <div className="loader-progress-fill" />
        </div>

        <p className="loader-message">{message}</p>

        <span className="loader-brand">CRUST & CO.</span>
      </div>
    </div>
  );
}

export default BrandLoader;