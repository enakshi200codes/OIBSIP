
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import Story from "../components/Story";
import Menu from "../components/Menu";
import Footer from "../components/Footer";
import Contact from "../components/Contact";

function Home() {
  return (
    <>
      <Navbar />
      <main className="app">
        <Hero />
        <Story />
        <Menu />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

export default Home;
