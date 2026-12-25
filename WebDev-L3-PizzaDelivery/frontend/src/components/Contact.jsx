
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
        <a href="mailto:enakshi.mukherjee12@gmail.com" className="contact-item">
          <span>EMAIL</span>
          <strong>enakshi.mukherjee12@gmail.com</strong>
          <span className="contact-arrow">↗</span>
        </a>

        <a
          href="https://www.instagram.com/simply.enakshi/"
          target="_blank"
          rel="noreferrer"
          className="contact-item"
        >
          <span>INSTAGRAM</span>
          <strong>@simply.enakshi</strong>
          <span className="contact-arrow">↗</span>
        </a>
      </div>
    </section>
  );
}

export default Contact;
