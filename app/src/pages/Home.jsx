import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CalendarDays, ShoppingBag, Users, Ticket, Star, Quote, MapPin, Clock, Phone } from "lucide-react";
import { Button, Eyebrow, Reveal, SectionTitle } from "../components/ui";
import { DishCard, DishModal } from "../components/Dish";
import { useStore } from "../store/store";
import { chefs, testimonials, site, hours, dayNames } from "../data/site";
import { addDays, eventsWithDates, firstBookableDate, fmtDate, isoDate, money, seatingSlots, ticketsSold } from "../lib/utils";

const slides = [
  { image: "./images/hero-paella.webp", eyebrow: "Since 1950", title: "Flavours inspired by the seasons", text: "Seasonal plates, oak-fired grill and natural wines in the heart of Mayfair." },
  { image: "./images/hero-feast.webp", eyebrow: "Order online", title: "Our kitchen, at your table at home", text: "Delivered across central London, or ready to collect in 30 minutes." },
  { image: "./images/hero-steak.webp", eyebrow: "From the grill", title: "Dry-aged in house, cooked over oak", text: "Thirty-five days of patience and a grill that never really goes out." },
  { image: "./images/hero-ribs.webp", eyebrow: "Supper clubs", title: "Evenings worth dressing up for", text: "Wine nights, truffle suppers and masterclasses with our chefs." },
];

function Hero() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((x) => (x + 1) % slides.length), 6500);
    return () => clearInterval(id);
  }, []);
  const s = slides[i];

  return (
    <section className="relative flex min-h-[calc(100svh-2.25rem)] flex-col overflow-hidden bg-ink text-cream">
      <AnimatePresence mode="sync">
        <motion.img
          key={s.image}
          src={s.image}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ opacity: { duration: 1.2 }, scale: { duration: 7, ease: "easeOut" } }}
        />
      </AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/55 to-ink/20" />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink to-transparent" />

      <div className="container-x relative flex flex-1 flex-col justify-center pb-12 pt-36">
        <AnimatePresence mode="wait">
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <Eyebrow light>{s.eyebrow}</Eyebrow>
            <h1 className="mt-5 font-display text-6xl font-semibold leading-[0.95] sm:text-7xl lg:text-8xl">{s.title}</h1>
            <p className="mt-6 max-w-xl text-lg text-cream/80 sm:text-xl">{s.text}</p>
          </motion.div>
        </AnimatePresence>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button to="/reserve" size="lg">
            <CalendarDays size={18} /> Book a table
          </Button>
          <Button to="/menu" variant="ghostLight" size="lg">
            <ShoppingBag size={18} /> Order online
          </Button>
        </div>
        <div className="mt-12 flex gap-2" role="tablist" aria-label="Slides">
          {slides.map((_, n) => (
            <button
              key={n}
              type="button"
              onClick={() => setI(n)}
              aria-label={`Slide ${n + 1}`}
              aria-selected={n === i}
              className="h-1 w-12 overflow-hidden rounded-full bg-cream/25"
            >
              {n === i && <motion.span key={i} className="block h-full bg-saffron" initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: 6.5, ease: "linear" }} />}
            </button>
          ))}
        </div>
      </div>

      <QuickBooking />
    </section>
  );
}

/* Date / time / party picker that hands off to the full booking page. */
function QuickBooking() {
  const navigate = useNavigate();
  const days = useMemo(() => {
    const first = firstBookableDate();
    const start = Math.round((new Date(first) - new Date(isoDate(new Date()))) / 86400000);
    return Array.from({ length: 14 }, (_, n) => isoDate(addDays(new Date(), n + start)));
  }, []);
  const [date, setDate] = useState(days[0]);
  const todayIso = isoDate(new Date());
  const tomorrowIso = isoDate(addDays(new Date(), 1));
  const [party, setParty] = useState(2);
  const slots = seatingSlots(date);
  const [time, setTime] = useState("19:00");
  const timeValue = slots.includes(time) ? time : slots[Math.floor(slots.length * 0.7)];

  const go = (e) => {
    e.preventDefault();
    navigate(`/reserve?date=${date}&time=${timeValue}&party=${party}`);
  };

  const select = "h-12 w-full appearance-none rounded-xl border-0 bg-transparent px-3 font-semibold text-ink outline-none";
  return (
    <div className="relative z-10 -mb-px">
      <div className="container-x">
        <form onSubmit={go} className="grid gap-2 rounded-t-3xl bg-cream p-3 text-ink shadow-lift sm:mb-8 sm:grid-cols-[1fr_1fr_1fr_auto] sm:rounded-3xl sm:p-2">
          <label className="flex items-center gap-2 rounded-2xl px-3 hover:bg-ink/5">
            <CalendarDays size={18} className="shrink-0 text-wine" />
            <span className="sr-only">Date</span>
            <select className={select} value={date} onChange={(e) => setDate(e.target.value)}>
              {days.map((d, n) => (
                <option key={d} value={d}>{d === todayIso ? "Today" : d === tomorrowIso ? "Tomorrow" : fmtDate(d)}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 rounded-2xl px-3 hover:bg-ink/5">
            <Clock size={18} className="shrink-0 text-wine" />
            <span className="sr-only">Time</span>
            <select className={select} value={timeValue} onChange={(e) => setTime(e.target.value)}>
              {slots.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-2 rounded-2xl px-3 hover:bg-ink/5">
            <Users size={18} className="shrink-0 text-wine" />
            <span className="sr-only">Guests</span>
            <select className={select} value={party} onChange={(e) => setParty(Number(e.target.value))}>
              {Array.from({ length: 12 }, (_, n) => n + 1).map((n) => (
                <option key={n} value={n}>{n} {n === 1 ? "guest" : "guests"}</option>
              ))}
            </select>
          </label>
          <Button type="submit" size="lg">Find a table <ArrowRight size={18} /></Button>
        </form>
      </div>
    </div>
  );
}

function Pillars() {
  const items = [
    { icon: ShoppingBag, title: "Order online", text: "Delivery across central London or collection in 30 minutes. Track it live.", to: "/menu", cta: "Start an order" },
    { icon: CalendarDays, title: "Book a table", text: "Real-time availability for the dining room, terrace and private room.", to: "/reserve", cta: "Check availability" },
    { icon: Ticket, title: "Supper clubs", text: "Wine nights, truffle suppers and hands-on masterclasses with the chefs.", to: "/events", cta: "See what's on" },
  ];
  return (
    <section className="bg-cream pb-20 pt-24">
      <div className="container-x grid gap-5 md:grid-cols-3">
        {items.map((it, n) => (
          <Reveal key={it.title} delay={n * 0.08}>
            <Link to={it.to} className="group block h-full rounded-3xl border border-ink/10 p-8 transition duration-500 hover:-translate-y-1 hover:border-wine/30 hover:bg-white hover:shadow-card">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-wine text-cream"><it.icon size={22} /></span>
              <h3 className="mt-6 font-display text-3xl font-semibold">{it.title}</h3>
              <p className="mt-2 text-smoke">{it.text}</p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-wine">
                {it.cta} <ArrowRight size={16} className="transition group-hover:translate-x-1" />
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Signatures() {
  const { liveMenu } = useStore();
  const [open, setOpen] = useState(null);
  const picks = liveMenu.filter((d) => d.popular && d.image).slice(0, 6);
  return (
    <section className="bg-linen py-24">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionTitle eyebrow="Most loved" title="The dishes people come back for" />
          <Button to="/menu" variant="outline">Full menu <ArrowRight size={16} /></Button>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {picks.map((d, n) => (
            <Reveal key={d.id} delay={(n % 3) * 0.08}>
              <DishCard dish={d} onOpen={setOpen} />
            </Reveal>
          ))}
        </div>
      </div>
      <DishModal dish={open} onClose={() => setOpen(null)} />
    </section>
  );
}

function Story() {
  return (
    <section className="overflow-hidden bg-cream py-24">
      <div className="container-x grid items-center gap-14 lg:grid-cols-2">
        <Reveal className="relative">
          <img src="./images/venue-hall.webp" alt="The main dining room" className="aspect-[4/5] w-full rounded-[2rem] object-cover shadow-lift sm:w-4/5" loading="lazy" />
          <img src="./images/chef-action.webp" alt="Chef plating a dish" className="absolute -bottom-10 right-0 hidden w-1/2 rounded-[1.5rem] border-8 border-cream object-cover shadow-lift sm:block" loading="lazy" />
          <div className="absolute left-6 top-6 rounded-2xl bg-cream px-5 py-4 shadow-card">
            <p className="font-display text-5xl font-semibold text-wine">75</p>
            <p className="text-xs font-bold uppercase tracking-widest text-smoke">years of service</p>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <SectionTitle
            eyebrow="Our story"
            title="Every flavour tells a story"
            intro="Restaur opened on Albemarle Street in 1950 as a twelve-table bistro. Three generations later we still cook over oak, still bake our bread at dawn, and still believe a good meal should feel like being looked after."
          />
          <div className="mt-10 grid grid-cols-3 gap-6 border-t border-ink/10 pt-8">
            {[["35", "day dry-aged beef"], ["120", "wines by the bottle"], ["4.9", "average rating"]].map(([n, l]) => (
              <div key={l}>
                <p className="font-display text-4xl font-semibold">{n}</p>
                <p className="mt-1 text-sm text-smoke">{l}</p>
              </div>
            ))}
          </div>
          <Button to="/about" variant="dark" className="mt-10">Meet the team <ArrowRight size={16} /></Button>
        </Reveal>
      </div>
    </section>
  );
}

function Chefs() {
  return (
    <section className="bg-ink py-24 text-cream">
      <div className="container-x">
        <SectionTitle light eyebrow="In the kitchen" title="The people behind the pass" />
        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {chefs.map((c, n) => (
            <Reveal key={c.name} delay={n * 0.08}>
              <figure className="group">
                <div className="overflow-hidden rounded-3xl">
                  <img src={c.image} alt={c.name} className="aspect-[4/5] w-full object-cover grayscale transition duration-700 group-hover:scale-105 group-hover:grayscale-0" loading="lazy" />
                </div>
                <figcaption className="mt-5">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-saffron">{c.role}</p>
                  <p className="mt-1 font-display text-3xl font-semibold">{c.name}</p>
                  <p className="mt-2 text-cream/65">{c.bio}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  return (
    <section className="bg-cream py-24">
      <div className="container-x">
        <SectionTitle center eyebrow="Kind words" title="What our guests say" />
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {testimonials.map((t, n) => (
            <Reveal key={t.name} delay={n * 0.08}>
              <figure className="card flex h-full flex-col p-8">
                <Quote className="text-saffron" size={32} />
                <blockquote className="mt-4 flex-1 font-display text-2xl leading-snug">“{t.text}”</blockquote>
                <figcaption className="mt-8 flex items-center gap-4">
                  <img src={t.image} alt="" className="h-12 w-12 rounded-full object-cover" loading="lazy" />
                  <div>
                    <p className="font-semibold">{t.name}</p>
                    <p className="flex text-saffron" aria-label={`${t.rating} out of 5`}>
                      {Array.from({ length: t.rating }, (_, k) => <Star key={k} size={14} fill="currentColor" />)}
                    </p>
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function UpcomingEvents() {
  const { state } = useStore();
  const list = eventsWithDates().slice(0, 3);
  return (
    <section className="bg-linen py-24">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionTitle eyebrow="What's on" title="Upcoming evenings" />
          <Button to="/events" variant="outline">All events <ArrowRight size={16} /></Button>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {list.map((e, n) => {
            const left = e.capacity - ticketsSold(e, state.tickets);
            return (
              <Reveal key={e.id} delay={n * 0.08}>
                <Link to={`/events#${e.id}`} className="group block overflow-hidden rounded-3xl bg-white shadow-card">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img src={e.image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" loading="lazy" />
                    <div className="absolute left-4 top-4 rounded-2xl bg-cream px-3 py-2 text-center leading-none">
                      <p className="font-display text-3xl font-semibold">{e.when.getDate()}</p>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-wine">{fmtDate(e.when, { month: "short" })}</p>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="font-display text-2xl font-semibold">{e.title}</h3>
                    <p className="mt-1 text-sm text-smoke">
                      {fmtDate(e.when, { weekday: "long" })} · {money(e.price)} pp · {left > 0 ? `${left} seats left` : "Sold out"}
                    </p>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Visit() {
  const today = new Date().getDay();
  return (
    <section className="bg-cream py-24">
      <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <SectionTitle eyebrow="Visit us" title="Find us on Albemarle Street" />
          <ul className="mt-8 space-y-4">
            <li className="flex gap-3"><MapPin className="mt-0.5 shrink-0 text-wine" size={20} />{site.address}</li>
            <li><a className="flex gap-3 link-u" href={site.phoneHref}><Phone className="shrink-0 text-wine" size={20} />{site.phone}</a></li>
          </ul>
          <table className="mt-8 w-full text-[15px]">
            <tbody>
              {[1, 2, 3, 4, 5, 6, 0].map((d) => (
                <tr key={d} className={`border-b border-ink/10 ${d === today ? "font-bold text-wine" : ""}`}>
                  <td className="py-2.5">{dayNames[d]}{d === today && " (today)"}</td>
                  <td className="py-2.5 text-right tabular-nums">{hours[d].open} – {hours[d].close}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="overflow-hidden rounded-3xl shadow-card">
          <iframe title="Map showing Restaur in Mayfair" src={site.mapEmbed} className="h-full min-h-[420px] w-full border-0" loading="lazy" />
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Pillars />
      <Signatures />
      <Story />
      <Chefs />
      <Testimonials />
      <UpcomingEvents />
      <Visit />
    </>
  );
}
