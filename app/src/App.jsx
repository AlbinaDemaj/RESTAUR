import { createContext, lazy, Suspense, useContext, useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import Home from "./pages/Home";
import MenuPage from "./pages/Menu";
import Reserve from "./pages/Reserve";
import Booking from "./pages/Booking";
import Checkout from "./pages/Checkout";
import Order from "./pages/Order";
import Account from "./pages/Account";
import Events from "./pages/Events";
import Gallery from "./pages/Gallery";
import About from "./pages/About";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

// The staff dashboard is loaded only when someone opens it.
const Admin = lazy(() => import("./pages/admin/Admin"));

const UIContext = createContext(null);
export const useUI = () => useContext(UIContext);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

export default function App() {
  const [cartOpen, setCartOpen] = useState(false);
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith("/admin");

  return (
    <UIContext.Provider value={{ cartOpen, setCartOpen }}>
      <ScrollToTop />
      {!isAdmin && <Navbar />}
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/reserve" element={<Reserve />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/booking/:id" element={<Booking />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order/:id" element={<Order />} />
          <Route path="/my-visits" element={<Account />} />
          <Route path="/events" element={<Events />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route
            path="/admin/*"
            element={
              <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-ink text-cream">Loading…</div>}>
                <Admin />
              </Suspense>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!isAdmin && <Footer />}
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </UIContext.Provider>
  );
}
