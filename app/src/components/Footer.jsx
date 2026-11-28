import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin, Phone, Mail } from "lucide-react";

// Brand marks as tiny inline SVGs (lucide no longer ships brand icons).
const Instagram = ({ size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
  </svg>
);
const Facebook = ({ size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);
import { Logo } from "./Navbar";
import { useStore, useToast } from "../store/store";
import { site, hours, dayNames } from "../data/site";
import { validators } from "../lib/utils";

export default function Footer() {
  const { dispatch } = useStore();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const subscribe = (e) => {
    e.preventDefault();
    const msg = validators.email(email);
    if (msg) return setError(msg);
    dispatch({ type: "subscribe", email: email.trim().toLowerCase() });
    setEmail("");
    setError("");
    toast("You're on the list. See you at the table.");
  };

  // Group consecutive days with identical hours: "Mon – Thu 08:00 – 23:00".
  const order = [1, 2, 3, 4, 5, 6, 0];
  const groups = [];
  for (const d of order) {
    const label = `${hours[d].open} – ${hours[d].close}`;
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.to = d;
    else groups.push({ from: d, to: d, label });
  }

  return (
    <footer className="relative overflow-hidden bg-ink text-cream">
      <img src="./images/spices-dark.webp" alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" loading="lazy" />
      <div className="relative">
        <div className="container-x grid gap-12 border-b border-cream/10 py-16 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <h2 className="font-display text-4xl font-semibold leading-tight sm:text-5xl">
              Letters from the kitchen.
            </h2>
            <p className="mt-3 max-w-md text-cream/65">
              New menus, supper clubs and the occasional secret dish. Once a month, never spam.
            </p>
          </div>
          <form onSubmit={subscribe} noValidate className="self-end">
            <div className="flex rounded-full border border-cream/20 bg-cream/5 p-1.5 focus-within:border-saffron">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                aria-label="Email address"
                className="min-w-0 flex-1 bg-transparent px-4 text-cream outline-none placeholder:text-cream/40"
              />
              <button type="submit" className="flex h-11 items-center gap-2 rounded-full bg-saffron px-5 text-sm font-bold text-ink transition hover:bg-cream">
                Subscribe <ArrowRight size={16} />
              </button>
            </div>
            {error && <p className="mt-2 px-4 text-sm text-saffron">{error}</p>}
          </form>
        </div>

        <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo light />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/60">
              A seasonal kitchen and wine bar in Mayfair. Cooking over oak since 1950, and still learning.
            </p>
            <div className="mt-6 flex gap-2">
              {[Instagram, Facebook].map((Icon, i) => (
                <a key={i} href="#/" aria-label={i ? "Facebook" : "Instagram"} className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/20 transition hover:border-saffron hover:text-saffron">
                  <Icon size={17} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-saffron">Visit</h3>
            <ul className="mt-4 space-y-3 text-sm text-cream/75">
              <li className="flex gap-3"><MapPin size={16} className="mt-0.5 shrink-0" />{site.address}</li>
              <li><a href={site.phoneHref} className="flex gap-3 hover:text-cream"><Phone size={16} />{site.phone}</a></li>
              <li><a href={`mailto:${site.email}`} className="flex gap-3 hover:text-cream"><Mail size={16} />{site.email}</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-saffron">Hours</h3>
            <ul className="mt-4 space-y-2 text-sm text-cream/75">
              {groups.map((g) => (
                <li key={g.from} className="flex justify-between gap-4">
                  <span>
                    {dayNames[g.from].slice(0, 3)}
                    {g.to !== g.from && ` – ${dayNames[g.to].slice(0, 3)}`}
                  </span>
                  <span className="tabular-nums">{g.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-saffron">Explore</h3>
            <ul className="mt-4 grid grid-cols-2 gap-2 text-sm text-cream/75 sm:grid-cols-1">
              {[
                ["/menu", "Order online"],
                ["/reserve", "Book a table"],
                ["/booking", "Manage a booking"],
                ["/events", "Events"],
                ["/my-visits", "My visits"],
                ["/contact", "FAQ & contact"],
                ["/admin", "Staff login"],
              ].map(([to, label]) => (
                <li key={to}><Link to={to} className="hover:text-cream">{label}</Link></li>
              ))}
            </ul>
          </div>
        </div>

        <div className="container-x flex flex-col gap-2 border-t border-cream/10 py-6 text-xs text-cream/45 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Restaur. A portfolio project by Albina Demaj.</p>
          <p>Demo site: orders, bookings and payments are simulated and stay in your browser.</p>
        </div>
      </div>
    </footer>
  );
}
