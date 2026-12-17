import About from "./components/About";
import Facilities from "./components/Facilities";
import Footer from "./components/Footer";
import Hero from "./components/Hero";

import Navbar from "./components/Navbar";
import Notices from "./components/Notices";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar />
      <main>
        <Hero />
        <About />
        <Facilities />
        <Notices />        
        </main>
      <Footer />
    </div>
  );
}
