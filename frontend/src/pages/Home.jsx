
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import Story from "../components/Story";
import Menu from "../components/Menu";
import Footer from "../components/Footer";

function Home() {
  return (
    <>
      <Navbar />
      <main className="app">
        <Hero />
        <Story />
        <Menu />
      </main>
      <Footer />
    </>
  );
}

export default Home;
