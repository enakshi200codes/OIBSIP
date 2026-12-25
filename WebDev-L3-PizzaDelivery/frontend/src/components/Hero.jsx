import pizzaImage from "../assets/pizza-hg.jpg";
import "../styles/Hero.css";

function Hero() {
  return (
    <section className="hero">
      <div className="hero-content">
        <p className="eyebrow">
          <span>✳</span> ARTISAN PIZZA, MADE WITH LOVE
        </p>

        <h1>
          A little slice
          <br />
          of <em>Italy.</em>
        </h1>

        <p className="hero-description">
          Honest ingredients, handcrafted dough,
          and flavours worth slowing down for.
        </p>

        <div className="hero-actions">
          <a href="#menu" className="primary-button">
            Explore the menu ↗
          </a>
          <a href="#story" className="text-link">
            Our philosophy
          </a>
        </div>

        <div className="hero-note">
          <span>✳</span> FRESHLY PREPARED. NEVER RUSHED.
        </div>
      </div>

      <div className="hero-visual">
        <div className="visual-label">THE ART OF GOOD PIZZA</div>

        <div className="pizza-placeholder">
          <img src={pizzaImage} alt="Freshly prepared artisan pizza" />
        </div>

        <div className="visual-caption">
          <span>01 / 04</span>
          <span>MADE FRESH DAILY</span>
        </div>
      </div>
    </section>
  );
}

export default Hero;
