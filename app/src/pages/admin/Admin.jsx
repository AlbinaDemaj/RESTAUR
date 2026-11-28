import { useMemo, useState } from "react";
import { Link, NavLink, Navigate, Route, Routes } from "react-router-dom";
import {
  LayoutDashboard, ClipboardList, CalendarDays, UtensilsCrossed, Inbox, Ticket, LogOut, Lock, ArrowRight,
  PoundSterling, ShoppingBag, Users, TrendingUp, Database, Trash2, ExternalLink, Search,
} from "lucide-react";
import { Badge, Button, Empty, Field } from "../../components/ui";
import { Logo } from "../../components/Navbar";
import { useStore, useToast, newOrderId, newBookingId } from "../../store/store";
import { categories } from "../../data/menu";
import { areas } from "../../data/site";
import {
  ORDER_STEPS, STATUS_LABEL, addDays, eventsWithDates, fmtDate, fmtDateTime, fmtTime, isoDate, money, ticketsSold,
} from "../../lib/utils";

const PIN = "2468";
const SESSION = "restaur:admin";

/* ---------- login ---------- */

function Login({ onIn }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink p-5">
      <img src="./images/venue-hall.webp" alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (pin === PIN) {
            sessionStorage.setItem(SESSION, "1");
            onIn();
          } else setError("Wrong PIN.");
        }}
        className="relative w-full max-w-sm rounded-3xl bg-cream p-8 shadow-lift"
      >
        <Logo />
        <h1 className="mt-6 font-display text-4xl font-semibold">Staff dashboard</h1>
        <p className="mt-1 text-smoke">Orders, bookings and the menu in one place.</p>
        <Field className="mt-6" label="PIN" type="password" inputMode="numeric" autoFocus value={pin} onChange={(e) => { setPin(e.target.value); setError(""); }} error={error} />
        <Button type="submit" className="mt-5 w-full"><Lock size={16} /> Sign in</Button>
        <p className="mt-4 rounded-xl bg-saffron/20 px-4 py-3 text-sm">Demo PIN: <b className="tracking-widest">{PIN}</b></p>
        <Link to="/" className="mt-4 block text-center text-sm text-smoke hover:text-ink">← Back to the website</Link>
      </form>
    </div>
  );
}

/* ---------- overview ---------- */

function Stat({ icon: Icon, label, value, sub }) {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-card">
      <div className="flex items-center justify-between text-smoke">
        <span className="text-sm font-semibold">{label}</span>
        <Icon size={18} />
      </div>
      <p className="mt-3 font-display text-4xl font-semibold tabular-nums">{value}</p>
      {sub && <p className="mt-1 text-sm text-smoke">{sub}</p>}
    </div>
  );
}

function Overview() {
  const { state, liveMenu } = useStore();
  const today = isoDate(new Date());
  const todaysOrders = state.orders.filter((o) => isoDate(new Date(o.placedAt)) === today && o.status !== "cancelled");
  const revenue = todaysOrders.reduce((s, o) => s + o.totals.total, 0);
  const active = state.orders.filter((o) => !["delivered", "collected", "cancelled"].includes(o.status));
  const covers = state.reservations.filter((r) => r.date === today && r.status !== "cancelled").reduce((s, r) => s + r.party, 0);

  // Revenue for the last 7 days.
  const days = Array.from({ length: 7 }, (_, n) => isoDate(addDays(new Date(), n - 6)));
  const byDay = days.map((d) => state.orders.filter((o) => o.status !== "cancelled" && isoDate(new Date(o.placedAt)) === d).reduce((s, o) => s + o.totals.total, 0));
  const max = Math.max(1, ...byDay);

  // Best sellers.
  const counts = {};
  state.orders.filter((o) => o.status !== "cancelled").forEach((o) => o.items.forEach((i) => (counts[i.dishId] = (counts[i.dishId] || 0) + i.qty)));
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, n]) => ({ dish: liveMenu.find((d) => d.id === id), n }));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={PoundSterling} label="Revenue today" value={money(revenue)} sub={`${todaysOrders.length} orders`} />
        <Stat icon={ShoppingBag} label="Active orders" value={active.length} sub="Not yet completed" />
        <Stat icon={Users} label="Covers today" value={covers} sub="Booked guests" />
        <Stat icon={TrendingUp} label="Average order" value={money(todaysOrders.length ? revenue / todaysOrders.length : 0)} sub="Today" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="rounded-3xl bg-white p-6 shadow-card">
          <h3 className="font-semibold">Revenue, last 7 days</h3>
          <div className="mt-6 flex h-48 items-end gap-3">
            {byDay.map((v, n) => (
              <div key={days[n]} className="flex flex-1 flex-col items-center gap-2">
                <span className="text-xs tabular-nums text-smoke">{v ? money(v) : ""}</span>
                <div className="w-full rounded-t-lg bg-wine/80 transition-all" style={{ height: `${Math.max(3, (v / max) * 150)}px` }} title={money(v)} />
                <span className="text-xs font-semibold text-smoke">{fmtDate(days[n], { weekday: "short" })}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-card">
          <h3 className="font-semibold">Best sellers</h3>
          {top.length === 0 ? (
            <p className="mt-4 text-sm text-smoke">No orders yet. Load sample data from Settings to explore.</p>
          ) : (
            <ol className="mt-4 space-y-3">
              {top.map(({ dish, n }, i) => (
                <li key={dish?.id || i} className="flex items-center gap-3">
                  <span className="w-5 font-display text-xl text-wine">{i + 1}</span>
                  <span className="flex-1 truncate">{dish?.name}</span>
                  <span className="font-semibold tabular-nums">{n}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- orders board ---------- */

const columns = [
  { id: "received", label: "New" },
  { id: "preparing", label: "In the kitchen" },
  { id: "out", label: "Ready / on the way", statuses: ["ready", "on-the-way"] },
  { id: "done", label: "Completed", statuses: ["delivered", "collected"] },
];

function Orders() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const [showCancelled, setShowCancelled] = useState(false);

  const inCol = (o, c) => (c.statuses ? c.statuses.includes(o.status) : o.status === c.id);
  const advance = (o) => {
    const steps = ORDER_STEPS[o.mode];
    const next = steps[steps.indexOf(o.status) + 1];
    if (!next) return;
    dispatch({ type: "order/status", id: o.id, status: next });
    toast(`${o.id}: ${STATUS_LABEL[next]}`);
  };

  if (!state.orders.length) return <Empty icon={ClipboardList} title="No orders yet" text="Orders placed on the website appear here in real time." />;

  return (
    <div>
      <label className="mb-4 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={showCancelled} onChange={(e) => setShowCancelled(e.target.checked)} className="accent-[#7A1F2B]" /> Show cancelled
      </label>
      <div className="grid gap-4 lg:grid-cols-4">
        {columns.map((c) => {
          const list = state.orders.filter((o) => inCol(o, c));
          return (
            <section key={c.id} className="rounded-3xl bg-linen p-3">
              <h3 className="flex items-center justify-between px-2 py-2 text-sm font-bold">{c.label}<Badge>{list.length}</Badge></h3>
              <div className="space-y-3">
                {list.map((o) => {
                  const steps = ORDER_STEPS[o.mode];
                  const next = steps[steps.indexOf(o.status) + 1];
                  return (
                    <article key={o.id} className="rounded-2xl bg-white p-4 shadow-card">
                      <div className="flex items-center justify-between">
                        <Link to={`/order/${o.id}`} target="_blank" className="font-bold hover:text-wine">{o.id}</Link>
                        <Badge tone={o.mode === "delivery" ? "gold" : "green"}>{o.mode}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-smoke">
                        {fmtTime(o.placedAt)} · {o.customer.name}
                        {o.scheduledFor && <> · <b className="text-wine">for {fmtDateTime(o.scheduledFor)}</b></>}
                      </p>
                      <ul className="mt-3 space-y-1 text-sm">
                        {o.items.map((i, n) => (
                          <li key={n}><b>{i.qty}×</b> {i.name}{i.summary && <span className="text-smoke"> · {i.summary}</span>}{i.note && <span className="block text-xs italic text-wine">“{i.note}”</span>}</li>
                        ))}
                      </ul>
                      <div className="mt-3 flex items-center justify-between border-t border-ink/5 pt-3">
                        <span className="font-semibold">{money(o.totals.total)}</span>
                        <div className="flex gap-1">
                          {o.status === "received" && (
                            <button type="button" className="rounded-full px-3 py-1.5 text-xs font-semibold text-wine hover:bg-wine/10" onClick={() => dispatch({ type: "order/status", id: o.id, status: "cancelled" })}>
                              Reject
                            </button>
                          )}
                          {next && (
                            <button type="button" className="flex items-center gap-1 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-cream hover:bg-wine" onClick={() => advance(o)}>
                              {STATUS_LABEL[next]} <ArrowRight size={12} />
                            </button>
                          )}
                        </div>
                      </div>
                      {o.auto && next && <p className="mt-2 text-[11px] text-smoke">Auto-advancing (demo). Any click takes over.</p>}
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
      {showCancelled && (
        <div className="mt-6 rounded-3xl bg-white p-5 shadow-card">
          <h3 className="font-semibold">Cancelled</h3>
          <ul className="mt-3 divide-y divide-ink/5 text-sm">
            {state.orders.filter((o) => o.status === "cancelled").map((o) => (
              <li key={o.id} className="flex justify-between py-2"><span>{o.id} · {o.customer.name}</span><span>{money(o.totals.total)}</span></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ---------- reservations ---------- */

function Reservations() {
  const { state, dispatch } = useStore();
  const [date, setDate] = useState(isoDate(new Date()));
  const [q, setQ] = useState("");
  const list = state.reservations
    .filter((r) => (date === "all" || r.date === date) && (!q || `${r.name} ${r.id} ${r.email}`.toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const days = Array.from({ length: 14 }, (_, n) => isoDate(addDays(new Date(), n)));
  const setStatus = (id, status) => dispatch({ type: "reservation/update", id, patch: { status } });

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <select value={date} onChange={(e) => setDate(e.target.value)} className="h-11 rounded-full border border-ink/15 bg-white px-4 text-sm font-semibold">
          <option value="all">All dates</option>
          {days.map((d, n) => <option key={d} value={d}>{n === 0 ? "Today" : fmtDate(d)}</option>)}
        </select>
        <label className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-smoke" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, email or ref" className="h-11 rounded-full border border-ink/15 bg-white pl-9 pr-4 text-sm" />
        </label>
        <span className="text-sm text-smoke">{list.length} bookings · {list.filter((r) => r.status !== "cancelled").reduce((s, r) => s + r.party, 0)} covers</span>
      </div>
      {list.length === 0 ? (
        <div className="mt-6"><Empty icon={CalendarDays} title="No bookings" text="Nothing for this filter." /></div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-3xl bg-white shadow-card">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b border-ink/10 text-left text-xs uppercase tracking-wider text-smoke">
              <tr><th className="p-4">Time</th><th>Guest</th><th>Party</th><th>Area</th><th>Notes</th><th>Status</th><th className="p-4 text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {list.map((r) => (
                <tr key={r.id} className={r.status === "cancelled" ? "opacity-50" : ""}>
                  <td className="p-4 font-semibold tabular-nums">{date === "all" && <span className="block text-xs font-normal text-smoke">{fmtDate(r.date)}</span>}{r.time}</td>
                  <td><p className="font-semibold">{r.name}</p><p className="text-xs text-smoke">{r.phone} · {r.id}</p></td>
                  <td className="font-semibold">{r.party}</td>
                  <td>{areas.find((a) => a.id === r.area)?.label}</td>
                  <td className="max-w-[200px] text-xs text-smoke">{r.occasion !== "None" && <Badge tone="gold">{r.occasion}</Badge>} {r.requests}</td>
                  <td><Badge tone={r.status === "confirmed" ? "green" : r.status === "seated" ? "dark" : r.status === "completed" ? "neutral" : "wine"}>{r.status}</Badge></td>
                  <td className="p-4 text-right">
                    <select
                      value=""
                      onChange={(e) => e.target.value && setStatus(r.id, e.target.value)}
                      className="h-9 rounded-full border border-ink/15 bg-white px-3 text-xs font-semibold"
                      aria-label={`Update ${r.name}`}
                    >
                      <option value="">Update…</option>
                      {["confirmed", "seated", "completed", "no-show", "cancelled"].filter((s) => s !== r.status).map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ---------- menu control ---------- */

function MenuAdmin() {
  const { state, dispatch, liveMenu } = useStore();
  const toast = useToast();
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <p className="text-sm text-smoke">Mark dishes sold out or change prices. The website updates instantly.</p>
        {Object.keys(state.menuOverrides).length > 0 && (
          <Button variant="outline" size="sm" onClick={() => { dispatch({ type: "menu/reset" }); toast("Menu reset"); }}>Reset changes</Button>
        )}
      </div>
      {categories.map((c) => (
        <section key={c.id}>
          <h3 className="mb-3 font-display text-2xl font-semibold">{c.label}</h3>
          <div className="divide-y divide-ink/5 overflow-hidden rounded-3xl bg-white shadow-card">
            {liveMenu.filter((d) => d.category === c.id).map((d) => (
              <div key={d.id} className="flex flex-wrap items-center gap-4 p-4">
                {d.image ? <img src={d.image} alt="" className="h-12 w-12 rounded-xl object-cover" /> : <span className="h-12 w-12 rounded-xl bg-linen" />}
                <span className={`flex-1 font-semibold ${d.soldOut ? "text-smoke line-through" : ""}`}>{d.name}</span>
                <label className="flex items-center gap-2 text-sm">
                  £
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    defaultValue={d.price}
                    onBlur={(e) => {
                      const v = Number(e.target.value);
                      if (v > 0 && v !== d.price) {
                        dispatch({ type: "menu/override", id: d.id, patch: { price: v } });
                        toast(`${d.name}: ${money(v)}`);
                      }
                    }}
                    className="h-9 w-20 rounded-lg border border-ink/15 px-2 tabular-nums"
                    aria-label={`Price of ${d.name}`}
                  />
                </label>
                <button
                  type="button"
                  role="switch"
                  aria-checked={!d.soldOut}
                  onClick={() => dispatch({ type: "menu/override", id: d.id, patch: { soldOut: !d.soldOut } })}
                  className={`flex h-8 w-32 items-center justify-center rounded-full text-xs font-bold transition ${d.soldOut ? "bg-wine/10 text-wine" : "bg-olive/15 text-olive"}`}
                >
                  {d.soldOut ? "Sold out" : "Available"}
                </button>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

/* ---------- events & inbox ---------- */

function EventsAdmin() {
  const { state } = useStore();
  return (
    <div className="space-y-4">
      {eventsWithDates().map((e) => {
        const mine = state.tickets.filter((t) => t.eventId === e.id && t.status !== "cancelled");
        const sold = ticketsSold(e, state.tickets);
        return (
          <section key={e.id} className="rounded-3xl bg-white p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-2xl font-semibold">{e.title}</h3>
                <p className="text-sm text-smoke">{fmtDateTime(e.when)} · {money(e.price)} pp</p>
              </div>
              <div className="text-right">
                <p className="font-semibold">{sold} / {e.capacity} sold</p>
                <div className="mt-1 h-1.5 w-40 overflow-hidden rounded-full bg-ink/10"><div className="h-full bg-wine" style={{ width: `${(sold / e.capacity) * 100}%` }} /></div>
              </div>
            </div>
            {mine.length > 0 && (
              <ul className="mt-4 divide-y divide-ink/5 border-t border-ink/5 text-sm">
                {mine.map((t) => <li key={t.id} className="flex justify-between py-2"><span>{t.name} · {t.email}{t.diet && <i className="text-smoke"> · {t.diet}</i>}</span><span className="font-semibold">{t.qty} × · {t.id}</span></li>)}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}

function InboxAdmin() {
  const { state, dispatch } = useStore();
  const [openId, setOpenId] = useState(null);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-3xl bg-white shadow-card">
        <h3 className="border-b border-ink/5 p-5 font-semibold">Messages ({state.messages.filter((m) => !m.read).length} unread)</h3>
        {state.messages.length === 0 ? (
          <p className="p-5 text-sm text-smoke">No messages yet. They arrive from the contact form.</p>
        ) : (
          <ul className="divide-y divide-ink/5">
            {state.messages.map((m) => (
              <li key={m.id}>
                <button type="button" onClick={() => { setOpenId(m.id); dispatch({ type: "message/read", id: m.id }); }} className={`w-full p-5 text-left hover:bg-linen ${openId === m.id ? "bg-linen" : ""}`}>
                  <p className="flex items-center justify-between"><span className={m.read ? "" : "font-bold"}>{m.name}</span><span className="text-xs text-smoke">{fmtDateTime(m.at)}</span></p>
                  <p className="text-sm text-smoke">{m.topic}</p>
                  {openId === m.id && (
                    <div className="mt-3 rounded-xl bg-white p-4 text-sm">
                      <p className="whitespace-pre-line">{m.message}</p>
                      <div className="mt-3 flex gap-3">
                        <a href={`mailto:${m.email}?subject=Re: ${m.topic}`} className="font-semibold text-wine" onClick={(e) => e.stopPropagation()}>Reply</a>
                        <span role="button" tabIndex={0} className="text-smoke" onClick={(e) => { e.stopPropagation(); dispatch({ type: "message/delete", id: m.id }); }}>Delete</span>
                      </div>
                    </div>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="self-start rounded-3xl bg-white p-5 shadow-card">
        <h3 className="font-semibold">Newsletter subscribers ({state.subscribers.length})</h3>
        <ul className="mt-3 divide-y divide-ink/5 text-sm">
          {state.subscribers.map((s) => <li key={s.email} className="flex justify-between py-2"><span>{s.email}</span><span className="text-smoke">{fmtDate(new Date(s.at))}</span></li>)}
        </ul>
      </div>
    </div>
  );
}

/* ---------- settings / demo data ---------- */

function Settings() {
  const { state, dispatch, liveMenu } = useStore();
  const toast = useToast();

  const seed = () => {
    const names = [["Olivia Hart", "olivia@example.com"], ["James Okafor", "james@example.com"], ["Sofia Rossi", "sofia@example.com"], ["Tom Becker", "tom@example.com"], ["Aisha Malik", "aisha@example.com"]];
    const dishes = liveMenu.filter((d) => !d.options?.some((g) => g.required));
    for (let n = 0; n < 9; n++) {
      const [name, email] = names[n % names.length];
      const items = Array.from({ length: 1 + (n % 3) }, (_, k) => {
        const d = dishes[(n * 3 + k * 5) % dishes.length];
        return { dishId: d.id, name: d.name, image: d.image || null, selections: {}, summary: "", note: "", qty: 1 + (k % 2), unitPrice: d.price };
      });
      const subtotal = items.reduce((s, i) => s + i.unitPrice * i.qty, 0);
      const placedAt = Date.now() - (n % 7) * 86400000 - n * 1500000;
      const mode = n % 2 ? "collection" : "delivery";
      const status = n < 2 ? "received" : n < 4 ? "preparing" : ORDER_STEPS[mode][3];
      dispatch({
        type: "order/import",
        order: {
          id: newOrderId(), placedAt, scheduledFor: null, mode, status, auto: false,
          history: [{ status, at: placedAt }], items,
          customer: { name, email, phone: "07700 900" + (100 + n) },
          address: mode === "delivery" ? { line: `${10 + n} Dover Street`, postcode: "W1S 4LD", instructions: "" } : null,
          payment: { method: "card", last4: "4242" }, promo: null, tipPercent: 10,
          totals: { subtotal, discount: 0, deliveryFee: 0, tipAmount: subtotal * 0.1, total: subtotal * 1.1 },
        },
      });
    }
    const times = ["12:30", "13:00", "19:00", "19:30", "20:00", "20:30"];
    for (let n = 0; n < 10; n++) {
      const [name, email] = names[n % names.length];
      dispatch({
        type: "reservation/create",
        reservation: {
          id: newBookingId(), createdAt: Date.now(), date: isoDate(addDays(new Date(), n % 3)), time: times[n % times.length],
          party: 2 + (n % 5), area: n % 4 === 0 ? "terrace" : "dining", status: "confirmed", name, email, phone: "07700 900" + (200 + n),
          occasion: ["None", "Birthday", "Anniversary"][n % 3], requests: n % 4 === 1 ? "Window table please" : "",
        },
      });
    }
    dispatch({ type: "message/send", message: { id: newBookingId(), name: "Clara Jones", email: "clara@example.com", topic: "Private dining & events", message: "Hello! We'd love the private room for 12 people next month for a 40th birthday. Do you have a set menu?", at: Date.now() - 3600000, read: false } });
    toast("Sample data loaded");
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="rounded-3xl bg-white p-6 shadow-card">
        <Database className="text-wine" />
        <h3 className="mt-4 font-display text-2xl font-semibold">Load sample data</h3>
        <p className="mt-1 text-sm text-smoke">Adds 9 orders, 10 bookings and a message so every screen has something to show. Your own data is kept.</p>
        <Button className="mt-5" onClick={seed}>Load sample data</Button>
      </div>
      <div className="rounded-3xl bg-white p-6 shadow-card">
        <Trash2 className="text-wine" />
        <h3 className="mt-4 font-display text-2xl font-semibold">Reset everything</h3>
        <p className="mt-1 text-sm text-smoke">Clears all orders, bookings, tickets, messages and menu changes stored in this browser.</p>
        <Button variant="outline" className="mt-5" onClick={() => { if (window.confirm("Delete all demo data?")) { dispatch({ type: "demo/reset" }); toast("All data cleared"); } }}>Reset demo</Button>
      </div>
      <p className="text-sm text-smoke md:col-span-2">Storage used: {(JSON.stringify(state).length / 1024).toFixed(1)} KB in localStorage.</p>
    </div>
  );
}

/* ---------- shell ---------- */

const nav = [
  { to: "", label: "Overview", icon: LayoutDashboard, el: <Overview /> },
  { to: "orders", label: "Orders", icon: ClipboardList, el: <Orders /> },
  { to: "reservations", label: "Reservations", icon: CalendarDays, el: <Reservations /> },
  { to: "menu", label: "Menu", icon: UtensilsCrossed, el: <MenuAdmin /> },
  { to: "events", label: "Events", icon: Ticket, el: <EventsAdmin /> },
  { to: "inbox", label: "Inbox", icon: Inbox, el: <InboxAdmin /> },
  { to: "settings", label: "Settings", icon: Database, el: <Settings /> },
];

export default function Admin() {
  const { state } = useStore();
  const [signedIn, setSignedIn] = useState(() => sessionStorage.getItem(SESSION) === "1");
  const badges = useMemo(
    () => ({
      orders: state.orders.filter((o) => o.status === "received").length,
      inbox: state.messages.filter((m) => !m.read).length,
    }),
    [state.orders, state.messages]
  );

  if (!signedIn) return <Login onIn={() => setSignedIn(true)} />;

  return (
    <div className="min-h-screen bg-cream lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="border-b border-ink/10 bg-ink text-cream lg:sticky lg:top-0 lg:h-screen lg:border-0">
        <div className="flex items-center justify-between p-5 lg:block">
          <Logo light />
          <p className="hidden text-xs text-cream/50 lg:mt-1 lg:block">Staff dashboard</p>
        </div>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={`/admin/${n.to}`}
              end={n.to === ""}
              className={({ isActive }) => `flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${isActive ? "bg-cream text-ink" : "text-cream/70 hover:bg-cream/10 hover:text-cream"}`}
            >
              <n.icon size={18} /> {n.label}
              {badges[n.to] > 0 && <span className="ml-auto rounded-full bg-saffron px-2 text-xs font-bold text-ink">{badges[n.to]}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="hidden space-y-1 px-3 lg:absolute lg:bottom-4 lg:block lg:w-[260px]">
          <Link to="/" target="_blank" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-cream/70 hover:bg-cream/10"><ExternalLink size={16} /> View website</Link>
          <button type="button" onClick={() => { sessionStorage.removeItem(SESSION); setSignedIn(false); }} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-cream/70 hover:bg-cream/10"><LogOut size={16} /> Sign out</button>
        </div>
      </aside>
      <div className="min-w-0 p-5 sm:p-8">
        <Routes>
          {nav.map((n) => (
            <Route
              key={n.to}
              {...(n.to ? { path: n.to } : { index: true })}
              element={
                <>
                  <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="text-sm text-smoke">{fmtDate(new Date(), { weekday: "long", day: "numeric", month: "long" })}</p>
                      <h1 className="font-display text-5xl font-semibold">{n.label}</h1>
                    </div>
                  </header>
                  {n.el}
                </>
              }
            />
          ))}
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </div>
    </div>
  );
}
