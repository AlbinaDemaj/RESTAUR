import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X, ShoppingBag, SlidersHorizontal } from "lucide-react";
import { PageHeader, Empty } from "../components/ui";
import { DishCard, DishModal } from "../components/Dish";
import { useStore } from "../store/store";
import { useUI } from "../App";
import { categories, dietary } from "../data/menu";
import { isOpenAt, money, nextOpening, fmtDateTime } from "../lib/utils";

const sorts = [
  { id: "recommended", label: "Recommended" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
];

export default function MenuPage() {
  const { state, liveMenu } = useStore();
  const { setCartOpen } = useUI();
  const [query, setQuery] = useState("");
  const [diet, setDiet] = useState([]);
  const [sort, setSort] = useState("recommended");
  const [open, setOpen] = useState(null);
  const [active, setActive] = useState(categories[0].id);
  const sectionRefs = useRef({});
  const barRef = useRef(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = liveMenu.filter(
      (d) =>
        (!q || d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q)) &&
        diet.every((t) => d.tags.includes(t) || (t === "v" && d.tags.includes("vg")))
    );
    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [liveMenu, query, diet, sort]);

  const grouped = categories
    .map((c) => ({ ...c, dishes: filtered.filter((d) => d.category === c.id) }))
    .filter((c) => c.dishes.length);

  // Highlight the category currently in view.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.dataset.cat);
      },
      { rootMargin: "-160px 0px -55% 0px" }
    );
    Object.values(sectionRefs.current).forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [grouped.length]);

  // Keep the active chip visible inside the horizontal bar.
  useEffect(() => {
    barRef.current?.querySelector(`[data-chip="${active}"]`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [active]);

  const jump = (id) => {
    const el = sectionRefs.current[id];
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 150, behavior: "smooth" });
  };

  const count = state.cart.reduce((s, l) => s + l.qty, 0);
  const subtotal = state.cart.reduce((s, l) => s + l.unitPrice * l.qty, 0);
  const openNow = isOpenAt();

  return (
    <>
      <PageHeader
        eyebrow="Menu & ordering"
        title="Today's menu"
        intro="Order for delivery or collection, or browse before you visit. Everything is cooked to order."
        image="./images/feast-top.webp"
      />

      {!openNow && (
        <div className="bg-saffron/25 py-3 text-center text-sm font-semibold text-ink">
          We're closed right now. You can still order and schedule it for when we open ({fmtDateTime(nextOpening())}).
        </div>
      )}

      <div className="sticky top-20 z-30 border-b border-ink/10 bg-cream/95 backdrop-blur-xl">
        <div ref={barRef} className="container-x no-scrollbar flex gap-2 overflow-x-auto py-3">
          {grouped.map((c) => (
            <button
              key={c.id}
              type="button"
              data-chip={c.id}
              onClick={() => jump(c.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                active === c.id ? "bg-ink text-cream" : "text-ink/70 hover:bg-ink/5"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <section className="container-x py-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-smoke" size={18} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dishes, ingredients…"
              className="h-12 w-full rounded-full border border-ink/15 bg-white pl-11 pr-10 outline-none focus:border-wine focus:ring-4 focus:ring-wine/10"
              aria-label="Search the menu"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-smoke hover:text-ink" aria-label="Clear search">
                <X size={16} />
              </button>
            )}
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <SlidersHorizontal size={16} className="text-smoke" />
            {dietary.map((d) => {
              const on = diet.includes(d.id);
              return (
                <button
                  key={d.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setDiet((x) => (on ? x.filter((y) => y !== d.id) : [...x, d.id]))}
                  className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    on ? "border-olive bg-olive text-cream" : "border-ink/15 bg-white hover:border-ink/40"
                  }`}
                >
                  {d.label}
                </button>
              );
            })}
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-10 rounded-full border border-ink/15 bg-white px-4 text-sm font-semibold outline-none focus:border-wine"
              aria-label="Sort dishes"
            >
              {sorts.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
        </div>

        <p className="mt-4 text-sm text-smoke">
          {filtered.length} {filtered.length === 1 ? "dish" : "dishes"}
          {(query || diet.length > 0) && (
            <button type="button" className="ml-3 font-semibold text-wine" onClick={() => { setQuery(""); setDiet([]); }}>
              Clear filters
            </button>
          )}
          <span className="float-right hidden sm:inline">V vegetarian · VG vegan · GF gluten free · prices include VAT</span>
        </p>

        {grouped.length === 0 ? (
          <div className="mt-10">
            <Empty icon={Search} title="No dishes match" text="Try a different search or remove a dietary filter." />
          </div>
        ) : (
          grouped.map((c) => (
            <div
              key={c.id}
              data-cat={c.id}
              ref={(el) => (sectionRefs.current[c.id] = el)}
              className="mt-14 scroll-mt-40"
            >
              <div className="flex items-baseline justify-between gap-4 border-b border-ink/10 pb-4">
                <h2 className="font-display text-4xl font-semibold sm:text-5xl">{c.label}</h2>
                {c.note && <span className="text-sm text-smoke">{c.note}</span>}
              </div>
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {c.dishes.map((d) => <DishCard key={d.id} dish={d} onOpen={setOpen} />)}
              </div>
            </div>
          ))
        )}
      </section>

      {count > 0 && (
        <div className="sticky bottom-4 z-30 flex justify-center px-4 pb-4">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="flex h-14 w-full max-w-md items-center justify-between rounded-full bg-wine px-6 font-semibold text-cream shadow-lift transition hover:bg-wine-dark"
          >
            <span className="flex items-center gap-3">
              <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-cream/20 px-2 text-sm">{count}</span>
              View your order
            </span>
            <span className="flex items-center gap-2 tabular-nums">
              {money(subtotal)} <ShoppingBag size={18} />
            </span>
          </button>
        </div>
      )}

      <DishModal dish={open} onClose={() => setOpen(null)} />
    </>
  );
}
