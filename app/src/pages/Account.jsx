import { useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, CalendarDays, Ticket, ChevronRight, UserRound } from "lucide-react";
import { Badge, Button, Empty, Field, PageHeader } from "../components/ui";
import { useStore, useToast } from "../store/store";
import { STATUS_LABEL, fmtDate, fmtDateTime, money } from "../lib/utils";
import { areas } from "../data/site";

const tabs = [
  { id: "orders", label: "Orders", icon: ShoppingBag },
  { id: "bookings", label: "Bookings", icon: CalendarDays },
  { id: "tickets", label: "Event tickets", icon: Ticket },
  { id: "profile", label: "Details", icon: UserRound },
];

const orderTone = (s) => (s === "cancelled" ? "wine" : ["delivered", "collected"].includes(s) ? "neutral" : "green");

export default function Account() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const [tab, setTab] = useState("orders");
  const [profile, setProfile] = useState({ name: "", email: "", phone: "", address: "", postcode: "", ...state.profile });

  const upcoming = state.reservations.filter((r) => r.status === "confirmed").sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const past = state.reservations.filter((r) => r.status !== "confirmed");

  return (
    <>
      <PageHeader eyebrow="My visits" title="Your Restaur" intro="Orders, bookings and tickets made on this device, all in one place." image="./images/guests.webp" />
      <div className="container-x py-12">
        <div className="no-scrollbar flex gap-2 overflow-x-auto" role="tablist">
          {tabs.map((t) => {
            const count = { orders: state.orders.length, bookings: state.reservations.length, tickets: state.tickets.length }[t.id];
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`flex shrink-0 items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition ${tab === t.id ? "bg-ink text-cream" : "bg-white text-ink/70 shadow-card hover:text-ink"}`}
              >
                <t.icon size={16} /> {t.label} {count > 0 && <span className="opacity-60">{count}</span>}
              </button>
            );
          })}
        </div>

        <div className="mt-8">
          {tab === "orders" &&
            (state.orders.length === 0 ? (
              <Empty icon={ShoppingBag} title="No orders yet" text="Your delivery and collection orders will appear here." action={<Button to="/menu">Order now</Button>} />
            ) : (
              <ul className="grid gap-4">
                {state.orders.map((o) => (
                  <li key={o.id}>
                    <Link to={`/order/${o.id}`} className="card flex items-center gap-5 p-5 transition hover:shadow-lift">
                      <span className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-linen font-display text-xl font-semibold sm:flex">{o.items.reduce((s, i) => s + i.qty, 0)}×</span>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">{o.id} · {o.mode === "delivery" ? "Delivery" : "Collection"}</p>
                        <p className="truncate text-sm text-smoke">{o.items.map((i) => i.name).join(", ")}</p>
                        <p className="text-sm text-smoke">{fmtDateTime(o.placedAt)}</p>
                      </div>
                      <div className="text-right">
                        <Badge tone={orderTone(o.status)}>{STATUS_LABEL[o.status]}</Badge>
                        <p className="mt-2 font-semibold">{money(o.totals.total)}</p>
                      </div>
                      <ChevronRight className="text-smoke" />
                    </Link>
                  </li>
                ))}
              </ul>
            ))}

          {tab === "bookings" &&
            (state.reservations.length === 0 ? (
              <Empty icon={CalendarDays} title="No bookings yet" text="Book a table and it'll show up here." action={<Button to="/reserve">Book a table</Button>} />
            ) : (
              <div className="space-y-10">
                {[["Upcoming", upcoming], ["Past & cancelled", past]].map(([label, list]) =>
                  list.length ? (
                    <div key={label}>
                      <h2 className="mb-4 font-display text-3xl font-semibold">{label}</h2>
                      <ul className="grid gap-4 md:grid-cols-2">
                        {list.map((r) => (
                          <li key={r.id}>
                            <Link to={`/booking/${r.id}`} className="card flex items-center gap-5 p-5 transition hover:shadow-lift">
                              <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-wine text-cream">
                                <span className="font-display text-2xl font-semibold leading-none">{Number(r.date.slice(8))}</span>
                                <span className="text-[10px] font-bold uppercase">{fmtDate(r.date, { month: "short" })}</span>
                              </div>
                              <div className="flex-1">
                                <p className="font-semibold">{r.time} · {r.party} guests</p>
                                <p className="text-sm text-smoke">{areas.find((a) => a.id === r.area)?.label} · Ref {r.id}</p>
                              </div>
                              <Badge tone={r.status === "confirmed" ? "green" : r.status === "cancelled" ? "wine" : "neutral"}>{r.status}</Badge>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null
                )}
              </div>
            ))}

          {tab === "tickets" &&
            (state.tickets.length === 0 ? (
              <Empty icon={Ticket} title="No tickets yet" text="Supper clubs and masterclasses you book will appear here." action={<Button to="/events">See events</Button>} />
            ) : (
              <ul className="grid gap-4 md:grid-cols-2">
                {state.tickets.map((t) => (
                  <li key={t.id} className="card flex items-center gap-5 p-5">
                    <Ticket className="shrink-0 text-wine" />
                    <div className="flex-1">
                      <p className="font-semibold">{t.title}</p>
                      <p className="text-sm text-smoke">{fmtDateTime(t.when)} · {t.qty} tickets · {money(t.total)} · Ref {t.id}</p>
                    </div>
                    {t.status === "cancelled" ? (
                      <Badge tone="wine">Cancelled</Badge>
                    ) : (
                      <button
                        type="button"
                        className="text-sm font-semibold text-wine"
                        onClick={() => {
                          if (window.confirm("Cancel these tickets?")) {
                            dispatch({ type: "ticket/cancel", id: t.id });
                            toast("Tickets cancelled");
                          }
                        }}
                      >
                        Cancel
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            ))}

          {tab === "profile" && (
            <form
              className="card max-w-2xl p-8"
              onSubmit={(e) => {
                e.preventDefault();
                dispatch({ type: "profile/save", profile });
                toast("Details saved");
              }}
            >
              <h2 className="font-display text-3xl font-semibold">Saved details</h2>
              <p className="mt-1 text-smoke">Used to pre-fill checkout and bookings on this device.</p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {[["name", "Name"], ["email", "Email"], ["phone", "Phone"], ["postcode", "Postcode"]].map(([k, l]) => (
                  <Field key={k} label={l} value={profile[k] || ""} onChange={(e) => setProfile({ ...profile, [k]: e.target.value })} />
                ))}
                <Field label="Address" className="sm:col-span-2" value={profile.address || ""} onChange={(e) => setProfile({ ...profile, address: e.target.value })} />
              </div>
              <div className="mt-6 flex flex-wrap justify-between gap-3">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    if (window.confirm("Remove all orders, bookings and saved details from this device?")) {
                      dispatch({ type: "demo/reset" });
                      setProfile({});
                      toast("Everything was cleared");
                    }
                  }}
                >
                  Clear all my data
                </Button>
                <Button type="submit">Save details</Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
