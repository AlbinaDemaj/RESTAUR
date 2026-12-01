import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu as MenuIcon, ShoppingBag, X, Clock } from "lucide-react";
import { useStore } from "../store/store";
import { useUI } from "../App";
import { site, hours } from "../data/site";
import { isOpenAt } from "../lib/utils";
import BrandMark from "./BrandMark";

const links = [
  { to: "/menu", label: "Menu & Order" },
  { to: "/reserve", label: "Book a table" },
  { to: "/events", label: "Events" },
  { to: "/about", label: "Our story" },
  { to: "/gallery", label: "Gallery" },
  { to: "/contact", label: "Contact" },
];

export function Logo({ light }) {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label="Restaur — home">
      <BrandMark light={light} className="h-10 w-10 transition-transform duration-500 group-hover:rotate-12" />
      <span className={`font-display text-3xl font-semibold italic tracking-tight ${light ? "text-cream" : "text-ink"}`}>
        Restaur
      </span>
    </Link>
  );
}

export default function Navbar() {
  const { state } = useStore();
  const { setCartOpen } = useUI();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const count = state.cart.reduce((s, l) => s + l.qty, 0);

  // Pages with a dark hero get a transparent bar until the user scrolls.
  const overDark = !scrolled && !open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const today = hours[new Date().getDay()];
  const openNow = isOpenAt();

  return (
    <>
      <div className="bg-ink text-cream/70">
        <div className="container-x flex h-9 items-center justify-between text-xs">
          <span className="flex items-center gap-2">
            <span className={`h-1.5 w-1.5 rounded-full ${openNow ? "bg-green-400" : "bg-wine-light"}`} />
            {openNow ? `Open now · until ${today.close}` : `Closed now · opens ${today.open}`}
          </span>
          <span className="hidden items-center gap-6 sm:flex">
            <span className="flex items-center gap-1.5">
              <Clock size={12} /> Kitchen {today.open} – {today.close}
            </span>
            <a href={site.phoneHref} className="hover:text-cream">{site.phone}</a>
          </span>
        </div>
      </div>

      <header
        className={`fixed inset-x-0 z-50 transition-all duration-500 ${
          scrolled ? "top-0 bg-cream/90 shadow-[0_1px_0_rgba(27,23,20,.08)] backdrop-blur-xl" : "top-9"
        }`}
      >
        <div className="container-x flex h-20 items-center justify-between gap-6">
          <Logo light={overDark} />

          <nav className="hidden items-center gap-1 lg:flex">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `rounded-full px-4 py-2 text-sm font-semibold transition ${
                    isActive
                      ? overDark
                        ? "bg-cream/15 text-cream"
                        : "bg-ink/5 text-ink"
                      : overDark
                        ? "text-cream/80 hover:text-cream"
                        : "text-ink/70 hover:text-ink"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <NavLink
              to="/my-visits"
              className={`hidden rounded-full px-4 py-2 text-sm font-semibold transition md:block ${
                overDark ? "text-cream/80 hover:text-cream" : "text-ink/70 hover:text-ink"
              }`}
            >
              My visits
            </NavLink>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className={`relative flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition ${
                overDark ? "bg-cream text-ink hover:bg-white" : "bg-ink text-cream hover:bg-char"
              }`}
              aria-label={`Open your order, ${count} items`}
            >
              <ShoppingBag size={17} />
              <span className="hidden sm:inline">Your order</span>
              {count > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-saffron px-1.5 text-[11px] font-bold text-ink">
                  {count}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className={`flex h-11 w-11 items-center justify-center rounded-full lg:hidden ${
                overDark ? "text-cream" : "text-ink"
              }`}
              aria-expanded={open}
              aria-label={open ? "Close menu" : "Open menu"}
            >
              {open ? <X /> : <MenuIcon />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-ink/10 bg-cream lg:hidden"
            >
              <div className="container-x flex flex-col py-4">
                {[...links, { to: "/my-visits", label: "My visits" }].map((l) => (
                  <NavLink
                    key={l.to}
                    to={l.to}
                    className={({ isActive }) =>
                      `border-b border-ink/5 py-4 font-display text-3xl font-semibold ${isActive ? "text-wine" : "text-ink"}`
                    }
                  >
                    {l.label}
                  </NavLink>
                ))}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
