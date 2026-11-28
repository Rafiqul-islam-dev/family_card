import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./pages/Home.jsx";

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only rounded-lg bg-white px-4 py-2 text-brand-800 shadow focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50"
      >
        মূল অংশে যান
      </a>
      <Header />
      <main id="main" className="flex-1">
        <Home />
      </main>
      <Footer />
    </div>
  );
}
