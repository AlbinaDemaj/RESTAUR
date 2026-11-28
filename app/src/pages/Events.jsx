import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { CalendarDays, Clock, Users, Ticket, CheckCircle2 } from "lucide-react";
import { Button, Field, Modal, PageHeader, QtyStepper, Reveal } from "../components/ui";
import { useStore, useToast, newBookingId } from "../store/store";
import { eventsWithDates, fmtDate, fmtTime, money, ticketsSold, validate, validators } from "../lib/utils";

function TicketDialog({ event, onClose }) {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const p = state.profile;
  const [qty, setQty] = useState(2);
  const [form, setForm] = useState({ name: p.name || "", email: p.email || "", diet: "" });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(null);

  useEffect(() => {
    setDone(null);
    setQty(2);
  }, [event]);

  if (!event) return <Modal open={false} onClose={onClose} />;
  const left = event.capacity - ticketsSold(event, state.tickets);
  const count = Math.max(1, Math.min(qty, left, 8));

  const book = (e) => {
    e.preventDefault();
    const errs = validate(form, { name: validators.name, email: validators.email });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const ticket = {
      id: newBookingId(),
      eventId: event.id,
      title: event.title,
      when: event.when.getTime(),
      qty: count,
      total: count * event.price,
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      diet: form.diet.trim(),
      status: "confirmed",
      createdAt: Date.now(),
    };
    dispatch({ type: "ticket/book", ticket });
    dispatch({ type: "profile/save", profile: { name: form.name, email: form.email } });
    setDone(ticket);
    toast("Tickets booked");
  };

  return (
    <Modal open={Boolean(event)} onClose={onClose} label={event.title}>
      <img src={event.image} alt="" className="aspect-[16/8] w-full object-cover" />
      <div className="p-6 sm:p-8">
        {done ? (
          <div className="text-center">
            <CheckCircle2 className="mx-auto text-olive" size={48} />
            <h2 className="mt-4 font-display text-4xl font-semibold">You're going!</h2>
            <p className="mt-2 text-smoke">{done.qty} × {event.title} · {fmtDate(event.when, { weekday: "long", day: "numeric", month: "long" })} at {fmtTime(event.when)}</p>
            <p className="mt-6 font-display text-3xl tracking-widest">{done.id}</p>
            <p className="text-sm text-smoke">Your ticket reference. It's also saved under My visits.</p>
            <Button className="mt-6" onClick={onClose}>Done</Button>
          </div>
        ) : (
          <form onSubmit={book} noValidate>
            <h2 className="font-display text-4xl font-semibold">{event.title}</h2>
            <p className="mt-2 text-smoke">{fmtDate(event.when, { weekday: "long", day: "numeric", month: "long" })} · {fmtTime(event.when)} · {money(event.price)} per person</p>
            <div className="mt-6 flex items-center justify-between rounded-2xl bg-linen p-4">
              <span className="font-semibold">Tickets <span className="text-sm font-normal text-smoke">({left} left)</span></span>
              <QtyStepper value={count} onChange={setQty} max={Math.min(8, left)} />
            </div>
            <div className="mt-6 grid gap-4">
              <Field label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
              <Field label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
              <Field label="Dietary requirements (optional)" value={form.diet} onChange={(e) => setForm({ ...form, diet: e.target.value })} />
            </div>
            <Button type="submit" size="lg" className="mt-8 w-full" disabled={left < 1}>
              <Ticket size={18} /> Book {count} {count === 1 ? "ticket" : "tickets"} · {money(count * event.price)}
            </Button>
            <p className="mt-3 text-center text-xs text-smoke">Pay on the night. Refundable up to 72 hours before.</p>
          </form>
        )}
      </div>
    </Modal>
  );
}

export default function Events() {
  const { state } = useStore();
  const { hash } = useLocation();
  const [open, setOpen] = useState(null);
  const list = eventsWithDates();

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [hash]);

  return (
    <>
      <PageHeader eyebrow="Events & supper clubs" title="Evenings worth dressing up for" intro="Small, seated and a little bit special. Book a seat and pay on the night." image="./images/venue-hall.webp" />
      <div className="container-x space-y-8 py-14">
        {list.map((e, n) => {
          const sold = ticketsSold(e, state.tickets);
          const left = e.capacity - sold;
          const pct = Math.min(100, (sold / e.capacity) * 100);
          return (
            <Reveal key={e.id} delay={0.05}>
              <article id={e.id} className={`card grid overflow-hidden md:grid-cols-[1fr_1.3fr] ${n % 2 ? "md:[direction:rtl]" : ""}`}>
                <img src={e.image} alt="" className="h-full min-h-[260px] w-full object-cover" loading="lazy" />
                <div className="flex flex-col p-8 sm:p-10 md:[direction:ltr]">
                  <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold text-wine">
                    <span className="flex items-center gap-1.5"><CalendarDays size={15} /> {fmtDate(e.when, { weekday: "long", day: "numeric", month: "long" })}</span>
                    <span className="flex items-center gap-1.5"><Clock size={15} /> {fmtTime(e.when)}</span>
                  </p>
                  <h2 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">{e.title}</h2>
                  <p className="mt-4 flex-1 text-lg leading-relaxed text-smoke">{e.blurb}</p>
                  <div className="mt-6">
                    <div className="flex justify-between text-sm"><span className="flex items-center gap-1.5"><Users size={14} /> {left > 0 ? `${left} of ${e.capacity} seats left` : "Sold out"}</span><span className="font-semibold">{money(e.price)} pp</span></div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10"><div className={`h-full rounded-full ${left < 6 ? "bg-wine" : "bg-olive"}`} style={{ width: `${pct}%` }} /></div>
                  </div>
                  <div className="mt-6">
                    <Button onClick={() => setOpen(e)} disabled={left < 1}>{left < 1 ? "Sold out" : "Book seats"}</Button>
                  </div>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
      <TicketDialog event={open} onClose={() => setOpen(null)} />
    </>
  );
}
