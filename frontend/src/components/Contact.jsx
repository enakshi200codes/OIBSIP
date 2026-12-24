
import "../styles/Contact.css";

function Contact() {
  return (
    <section className="contact-section" id="contact">
      <div className="contact-heading">
        <span className="contact-eyebrow">WE'D LOVE TO HEAR FROM YOU</span>
        <h2>Let's talk <span>pizza.</span></h2>
        <p>
          Have a question, a suggestion, or just want to say hello?
          We'd love to hear from you.
        </p>
      </div>

      <div className="contact-details">
        <a href="mailto:your-email@example.com" className="contact-item">
          <span>EMAIL</span>
          <strong>your-email@example.com</strong>
          <span className="contact-arrow">↗</span>
        </a>

        <a
          href="https://www.instagram.com/your-handle/"
          target="_blank"
          rel="noreferrer"
          className="contact-item"
        >
          <span>INSTAGRAM</span>
          <strong>@your-handle</strong>
          <span className="contact-arrow">↗</span>
        </a>
      </div>
    </section>
  );
}

export default Contact;
