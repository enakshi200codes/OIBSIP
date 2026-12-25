import { useEffect, useState } from "react";
import "../styles/BrandIntro.css";

function BrandIntro() {
  const [visible, setVisible] = useState(() => {
    return !sessionStorage.getItem("crust-intro-seen");
  });

  useEffect(() => {
    if (!visible) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
      sessionStorage.setItem("crust-intro-seen", "true");
      setVisible(false);
      return;
    }

    const timer = setTimeout(() => {
      sessionStorage.setItem("crust-intro-seen", "true");
      setVisible(false);
    }, 3200);

    return () => clearTimeout(timer);
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="brand-intro">
      <div className="brand-intro-content">
        <h1 className="brand-intro-name">
          CRUST <span>&</span> CO.
        </h1>

        <div className="brand-intro-line" />

        <p className="brand-intro-tagline">
          CRAFTED WITH CHARACTER.
        </p>
      </div>
    </div>
  );
}

export default BrandIntro;