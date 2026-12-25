import "../styles/Story.css";

function Story() {
  return (
    <section className="story-section" id="story">
      <div className="story-content">
        <p className="eyebrow">✳ A LITTLE ABOUT US</p>

        <h2>
          Good food.
          <br />
          <em>Good moments.</em>
        </h2>

        <p>
          We believe the best things take time.
          From thoughtfully chosen ingredients to
          handcrafted dough, every pizza tells a story
          worth sharing.
        </p>
      </div>

      <div className="story-note">
        MADE WITH CARE. SERVED WITH LOVE.
      </div>
    </section>
  );
}

export default Story;
