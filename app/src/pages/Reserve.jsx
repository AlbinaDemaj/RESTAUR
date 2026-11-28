import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, Users, Clock, ChevronLeft, ChevronRight, CheckCircle2, CalendarPlus, Phone, Armchair } from "lucide-react";
import { Button, Field, PageHeader, Choice } from "../components/ui";
import { useStore, useToast, newBookingId } from "../store/store";
import { areas, occasions, site } from "../data/site";
import { addDays, firstBookableDate, fmtDate, isoDate, parseIsoDate, seatingSlots, slotAvailability, validate, validators } from "../lib/utils";

const DAYS_AHEAD = 60;

export function downloadIcs(r) {
  const start = parseIsoDate(r.date);
  const [h, m] = r.time.split(":").map(Number);
  start.setHours(h, m, 0, 0);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const f = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Restaur//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${r.id}@restaur`,
    `DTSTAMP:${f(new Date())}`,
    `DTSTART:${f(start)}`,
    `DTEND:${f(end)}`,
    `SUMMARY:Dinner at Restaur (${r.party} guests)`,
    `LOCATION:${site.address.replace(/,/g, "\\,")}`,
    `DESCRIPTION:Booking ${r.id}. Manage it at ${window.location.origin}${window.location.pathname}#/booking/${r.id}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `restaur-${r.id}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

/* Horizontal strip of upcoming days, paged a week at a time. */
function DateStrip({ value, onChange }) {
  const days = useMemo(() => Array.from({ length: DAYS_AHEAD }, (_, n) => addDays(new Date(), n)), []);
  const [page, setPage] = useState(() => Math.floor(Math.max(0, days.findIndex((d) => isoDate(d) === value)) / 7));
  const visible = days.slice(page * 7, page * 7 + 7);
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="font-semibold">{fmtDate(visible[0], { month: "long", year: "numeric" })}</p>
        <div className="flex gap-1">
          <button type="button" className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 disabled:opacity-30" disabled={page === 0} onClick={() => setPage((p) => p - 1)} aria-label="Previous week"><ChevronLeft size={16} /></button>
          <button type="button" className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 disabled:opacity-30" disabled={(page + 1) * 7 >= days.length} onClick={() => setPage((p) => p + 1)} aria-label="Next week"><ChevronRight size={16} /></button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {visible.map((d) => {
          const iso = isoDate(d);
          const on = iso === value;
          return (
            <button
              key={iso}
              type="button"
              onClick={() => onChange(iso)}
              aria-pressed={on}
              className={`flex flex-col items-center rounded-2xl border py-3 transition ${on ? "border-wine bg-wine text-cream" : "border-ink/10 bg-white hover:border-ink/40"}`}
            >
              <span className={`text-[11px] font-bold uppercase ${on ? "text-cream/80" : "text-smoke"}`}>{fmtDate(d, { weekday: "short" })}</span>
              <span className="font-display text-2xl font-semibold">{d.getDate()}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function Reserve() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const [params] = useSearchParams();
  const p = state.profile;

  const [party, setParty] = useState(Number(params.get("party")) || 2);
  const [date, setDate] = useState(() => params.get("date") || firstBookableDate());
  const [time, setTime] = useState(params.get("time") || "");
  const [area, setArea] = useState("");
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: p.name || "", email: p.email || "", phone: p.phone || "", occasion: "None", requests: "", marketing: false });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(null);

  const slots = seatingSlots(date).map((t) => ({ time: t, ...slotAvailability(date, t, party, state.reservations) }));
  const lunch = slots.filter((s) => s.time < "16:00");
  const dinner = slots.filter((s) => s.time >= "16:00");
  const chosen = slots.find((s) => s.time === time && s.available);
  const areaOptions = chosen ? chosen.areas : [];

  const pickTime = (t) => {
    setTime(t);
    const s = slots.find((x) => x.time === t);
    const firstFit = s?.areas.find((a) => a.left >= party);
    setArea((cur) => (s?.areas.find((a) => a.area === cur && a.left >= party) ? cur : firstFit?.area || ""));
  };

  // Arriving from the home-page picker: select the requested time (and a seating) if it is free.
  useEffect(() => {
    if (params.get("time")) pickTime(params.get("time"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: "" }));
  };

  const confirm = (e) => {
    e.preventDefault();
    const errs = validate(form, { name: validators.name, email: validators.email, phone: validators.phone });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const reservation = {
      id: newBookingId(),
      createdAt: Date.now(),
      date,
      time,
      party,
      area,
      status: "confirmed",
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      occasion: form.occasion,
      requests: form.requests.trim(),
    };
    dispatch({ type: "reservation/create", reservation });
    dispatch({ type: "profile/save", profile: { name: form.name, email: form.email, phone: form.phone } });
    if (form.marketing) dispatch({ type: "subscribe", email: reservation.email });
    setDone(reservation);
    toast("Your table is booked");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const SlotGrid = ({ label, list }) =>
    list.length > 0 && (
      <div className="mt-6">
        <p className="mb-3 text-sm font-bold uppercase tracking-widest text-smoke">{label}</p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {list.map((s) => {
            const on = s.time === time;
            return (
              <button
                key={s.time}
                type="button"
                disabled={!s.available}
                onClick={() => pickTime(s.time)}
                aria-pressed={on}
                className={`relative rounded-xl border px-2 py-3 text-center font-semibold tabular-nums transition ${
                  on ? "border-wine bg-wine text-cream" : s.available ? "border-ink/15 bg-white hover:border-wine" : "cursor-not-allowed border-transparent bg-ink/5 text-ink/30 line-through"
                }`}
              >
                {s.time}
                {s.available && s.low && !on && <span className="absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-saffron px-2 text-[10px] font-bold text-ink no-underline">Few left</span>}
              </button>
            );
          })}
        </div>
      </div>
    );

  if (done) {
    const a = areas.find((x) => x.id === done.area);
    return (
      <>
        <PageHeader eyebrow="Booking confirmed" title="See you soon" image="./images/venue-terrace.webp" />
        <div className="container-x py-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card mx-auto max-w-2xl p-8 text-center sm:p-12">
            <CheckCircle2 className="mx-auto text-olive" size={56} />
            <h2 className="mt-5 font-display text-4xl font-semibold">Table for {done.party}, booked.</h2>
            <p className="mt-2 text-smoke">A confirmation has been sent to {done.email}.</p>
            <div className="mt-8 grid gap-3 rounded-2xl bg-linen p-6 text-left sm:grid-cols-2">
              <p><span className="block text-xs font-bold uppercase tracking-widest text-smoke">Reference</span><span className="font-display text-3xl font-semibold tracking-widest">{done.id}</span></p>
              <p><span className="block text-xs font-bold uppercase tracking-widest text-smoke">When</span>{fmtDate(done.date, { weekday: "long", day: "numeric", month: "long" })} at {done.time}</p>
              <p><span className="block text-xs font-bold uppercase tracking-widest text-smoke">Where</span>{a?.label}</p>
              <p><span className="block text-xs font-bold uppercase tracking-widest text-smoke">Occasion</span>{done.occasion}</p>
            </div>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button onClick={() => downloadIcs(done)}><CalendarPlus size={18} /> Add to calendar</Button>
              <Button to={`/booking/${done.id}`} variant="outline">Change or cancel</Button>
              <Button to="/menu" variant="ghost">Peek at the menu</Button>
            </div>
          </motion.div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Reservations"
        title="Book a table"
        intro="Live availability for the next 60 days. Tables are held for 15 minutes after your booking time."
        image="./images/venue-terrace.webp"
      />

      <div className="container-x grid gap-10 py-12 lg:grid-cols-[1.5fr_1fr]">
        <div className="card min-w-0 p-6 sm:p-10">
          <ol className="mb-8 flex items-center gap-3 text-sm font-semibold">
            {["Date & time", "Your details"].map((l, n) => (
              <li key={l} className="flex items-center gap-3">
                <span className={`flex h-7 w-7 items-center justify-center rounded-full ${step > n ? "bg-wine text-cream" : "bg-ink/10 text-smoke"}`}>{n + 1}</span>
                <span className={step > n ? "text-ink" : "text-smoke"}>{l}</span>
                {n === 0 && <span className="h-px w-8 bg-ink/15" />}
              </li>
            ))}
          </ol>

          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div key="s1" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                <p className="mb-3 flex items-center gap-2 font-semibold"><Users size={18} className="text-wine" /> Guests</p>
                <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                  {Array.from({ length: 14 }, (_, n) => n + 1).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => { setParty(n); setTime(""); }}
                      aria-pressed={party === n}
                      className={`h-12 min-w-12 shrink-0 rounded-xl border font-semibold transition ${party === n ? "border-wine bg-wine text-cream" : "border-ink/15 bg-white hover:border-ink/40"}`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-sm text-smoke">
                  More than 14? <a href={site.phoneHref} className="link-u font-semibold text-ink">Call us</a> for events and buy-outs.
                </p>

                <p className="mb-3 mt-8 flex items-center gap-2 font-semibold"><CalendarDays size={18} className="text-wine" /> Date</p>
                <DateStrip value={date} onChange={(d) => { setDate(d); setTime(""); }} />

                <p className="mt-8 flex items-center gap-2 font-semibold"><Clock size={18} className="text-wine" /> Time</p>
                {slots.every((s) => s.reason === "past") ? (
                  <p className="mt-4 rounded-2xl bg-linen p-5 text-smoke">Online booking for this day has closed. Pick another date, or call us and we'll see what we can do.</p>
                ) : slots.every((s) => !s.available) ? (
                  <p className="mt-4 rounded-2xl bg-linen p-5 text-smoke">We're fully booked for {party} on this day. Try another date or a smaller party, or call us and we'll add you to the waitlist.</p>
                ) : (
                  <>
                    <SlotGrid label="Lunch" list={lunch} />
                    <SlotGrid label="Dinner" list={dinner} />
                  </>
                )}

                {chosen && (
                  <div className="mt-8">
                    <p className="mb-3 flex items-center gap-2 font-semibold"><Armchair size={18} className="text-wine" /> Seating</p>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {areaOptions.map((o) => {
                        const meta = areas.find((x) => x.id === o.area);
                        const ok = o.left >= party;
                        return (
                          <Choice key={o.area} name="area" checked={area === o.area} onChange={() => setArea(o.area)} disabled={!ok}>
                            <span>
                              <span className="block font-semibold">{meta.label}</span>
                              <span className="block text-xs text-smoke">{ok ? meta.note : o.area === "private" && party < 8 ? "Groups of 8+" : "Full"}</span>
                            </span>
                          </Choice>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="mt-10 flex justify-end">
                  <Button size="lg" disabled={!chosen || !area} onClick={() => setStep(2)}>Continue</Button>
                </div>
              </motion.div>
            ) : (
              <motion.form key="s2" onSubmit={confirm} noValidate initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Full name" autoComplete="name" value={form.name} onChange={set("name")} error={errors.name} className="sm:col-span-2" />
                  <Field label="Email" type="email" autoComplete="email" value={form.email} onChange={set("email")} error={errors.email} />
                  <Field label="Phone" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} error={errors.phone} />
                  <Field as="select" label="Occasion" value={form.occasion} onChange={set("occasion")}>
                    {occasions.map((o) => <option key={o}>{o}</option>)}
                  </Field>
                  <div />
                  <Field as="textarea" label="Requests or allergies" value={form.requests} onChange={set("requests")} placeholder="High chair, window table, nut allergy…" className="sm:col-span-2" maxLength={300} />
                </div>
                <label className="mt-5 flex items-center gap-3 text-sm">
                  <input type="checkbox" checked={form.marketing} onChange={set("marketing")} className="h-4 w-4 accent-[#7A1F2B]" />
                  Send me news about menus and events
                </label>
                <div className="mt-10 flex justify-between gap-3">
                  <Button type="button" variant="ghost" onClick={() => setStep(1)}><ChevronLeft size={16} /> Back</Button>
                  <Button type="submit" size="lg">Confirm booking</Button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
          <div className="overflow-hidden rounded-3xl bg-ink text-cream">
            <img src="./images/venue-setting.webp" alt="" className="aspect-[16/9] w-full object-cover opacity-80" />
            <div className="p-6">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-saffron">Your booking</p>
              <dl className="mt-4 space-y-3">
                <div className="flex justify-between"><dt className="text-cream/60">Guests</dt><dd className="font-semibold">{party}</dd></div>
                <div className="flex justify-between"><dt className="text-cream/60">Date</dt><dd className="font-semibold">{fmtDate(date, { weekday: "short", day: "numeric", month: "long" })}</dd></div>
                <div className="flex justify-between"><dt className="text-cream/60">Time</dt><dd className="font-semibold">{chosen ? time : "Choose a time"}</dd></div>
                <div className="flex justify-between"><dt className="text-cream/60">Seating</dt><dd className="font-semibold">{areas.find((a) => a.id === area)?.label || "—"}</dd></div>
              </dl>
            </div>
          </div>
          <div className="card p-6 text-sm text-smoke">
            <p>Already booked? <Link to="/booking" className="link-u font-semibold text-ink">Change or cancel your booking</Link>.</p>
            <p className="mt-3 flex items-center gap-2"><Phone size={14} /> Prefer to talk? <a className="link-u font-semibold text-ink" href={site.phoneHref}>{site.phone}</a></p>
          </div>
        </aside>
      </div>
    </>
  );
}
