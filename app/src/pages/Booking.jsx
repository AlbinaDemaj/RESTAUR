import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Search, CalendarPlus, XCircle, Save, CalendarX } from "lucide-react";
import { Button, Field, PageHeader, Badge, Empty } from "../components/ui";
import { useStore, useToast } from "../store/store";
import { areas } from "../data/site";
import { addDays, fmtDate, fmtDateTime, isoDate, parseIsoDate, seatingSlots, slotAvailability } from "../lib/utils";
import { downloadIcs } from "./Reserve";

const STATUS = {
  confirmed: ["Confirmed", "green"],
  seated: ["Seated", "dark"],
  completed: ["Completed", "neutral"],
  cancelled: ["Cancelled", "wine"],
  "no-show": ["No-show", "wine"],
};

function Lookup() {
  const { state } = useStore();
  const navigate = useNavigate();
  const [ref, setRef] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const find = (e) => {
    e.preventDefault();
    const r = state.reservations.find((x) => x.id === ref.trim().toUpperCase() && x.email === email.trim().toLowerCase());
    if (!r) return setError("We couldn't find a booking with that reference and email on this device.");
    navigate(`/booking/${r.id}`);
  };

  return (
    <form onSubmit={find} className="card mx-auto max-w-lg p-8" noValidate>
      <h2 className="font-display text-3xl font-semibold">Find your booking</h2>
      <p className="mt-2 text-smoke">Use the 6-character reference from your confirmation.</p>
      <div className="mt-6 space-y-4">
        <Field label="Reference" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="e.g. K7P2QX" className="uppercase" />
        <Field label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      {error && <p className="mt-4 text-sm text-wine">{error}</p>}
      <Button type="submit" className="mt-6 w-full"><Search size={16} /> Find booking</Button>
    </form>
  );
}

function BookingDetail({ id }) {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const r = state.reservations.find((x) => x.id === id);

  const [date, setDate] = useState(r?.date);
  const [time, setTime] = useState(r?.time);
  const [party, setParty] = useState(r?.party);

  // Availability for the edit form ignores this booking's own seats.
  const others = useMemo(() => state.reservations.filter((x) => x.id !== id), [state.reservations, id]);
  const days = useMemo(() => Array.from({ length: 60 }, (_, n) => isoDate(addDays(new Date(), n))), []);

  if (!id) {
    return (
      <>
        <PageHeader eyebrow="Reservations" title="Manage a booking" image="./images/venue-private.webp" />
        <div className="container-x py-14"><Lookup /></div>
      </>
    );
  }

  if (!r) {
    return (
      <>
        <PageHeader eyebrow="Reservations" title="Booking not found" image="./images/venue-private.webp" />
        <div className="container-x py-14">
          <Empty icon={CalendarX} title={`No booking ${id}`} text="Bookings are stored on the device they were made from." action={<Button to="/booking">Search again</Button>} />
        </div>
      </>
    );
  }

  const start = parseIsoDate(r.date);
  const [h, m] = r.time.split(":").map(Number);
  start.setHours(h, m);
  const editable = r.status === "confirmed" && start - Date.now() > 2 * 60 * 60 * 1000;
  const slots = seatingSlots(date).map((t) => ({ time: t, ...slotAvailability(date, t, party, others) }));
  const current = slots.find((s) => s.time === time);
  const fitArea = current?.areas.find((a) => a.area === r.area && a.left >= party) || current?.areas.find((a) => a.left >= party);
  const changed = date !== r.date || time !== r.time || party !== r.party;
  const [label, tone] = STATUS[r.status];

  const save = () => {
    if (!current?.available || !fitArea) return toast("That time isn't available, please pick another.", "error");
    dispatch({ type: "reservation/update", id: r.id, patch: { date, time, party, area: fitArea.area } });
    toast("Booking updated");
  };

  const cancel = () => {
    if (!window.confirm("Cancel this booking? This can't be undone.")) return;
    dispatch({ type: "reservation/update", id: r.id, patch: { status: "cancelled" } });
    toast("Your booking was cancelled");
  };

  return (
    <>
      <PageHeader eyebrow={`Booking ${r.id}`} title={`Hello, ${r.name.split(" ")[0]}`} intro={`Table for ${r.party} on ${fmtDate(r.date, { weekday: "long", day: "numeric", month: "long" })} at ${r.time}.`} image="./images/venue-private.webp" />
      <div className="container-x grid gap-8 py-12 lg:grid-cols-[1fr_1.3fr]">
        <section className="card self-start p-8">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-3xl font-semibold">Details</h2>
            <Badge tone={tone}>{label}</Badge>
          </div>
          <dl className="mt-6 space-y-3 text-[15px]">
            {[
              ["Reference", r.id],
              ["Date", fmtDate(r.date, { weekday: "long", day: "numeric", month: "long" })],
              ["Time", r.time],
              ["Guests", r.party],
              ["Seating", areas.find((a) => a.id === r.area)?.label],
              ["Occasion", r.occasion],
              ["Requests", r.requests || "—"],
              ["Booked", fmtDateTime(r.createdAt)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-6 border-b border-ink/5 pb-3">
                <dt className="text-smoke">{k}</dt>
                <dd className="text-right font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          {r.status === "confirmed" && (
            <Button variant="outline" className="mt-6 w-full" onClick={() => downloadIcs(r)}><CalendarPlus size={16} /> Add to calendar</Button>
          )}
        </section>

        <section className="card p-8">
          <h2 className="font-display text-3xl font-semibold">Change or cancel</h2>
          {!editable ? (
            <p className="mt-4 rounded-2xl bg-linen p-5 text-smoke">
              {r.status === "cancelled"
                ? "This booking has been cancelled."
                : r.status !== "confirmed"
                  ? "This booking is no longer active."
                  : "Bookings can be changed online up to 2 hours before. Please call us for last-minute changes."}
            </p>
          ) : (
            <>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <Field as="select" label="Date" value={date} onChange={(e) => setDate(e.target.value)}>
                  {days.map((d) => <option key={d} value={d}>{fmtDate(d, { weekday: "short", day: "numeric", month: "short" })}</option>)}
                </Field>
                <Field as="select" label="Guests" value={party} onChange={(e) => setParty(Number(e.target.value))}>
                  {Array.from({ length: 14 }, (_, n) => n + 1).map((n) => <option key={n} value={n}>{n}</option>)}
                </Field>
              </div>
              <p className="mb-3 mt-6 text-sm font-bold">Time</p>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {slots.map((s) => (
                  <button
                    key={s.time}
                    type="button"
                    disabled={!s.available}
                    onClick={() => setTime(s.time)}
                    className={`rounded-xl border py-2.5 text-sm font-semibold tabular-nums transition ${
                      s.time === time ? "border-wine bg-wine text-cream" : s.available ? "border-ink/15 bg-white hover:border-wine" : "border-transparent bg-ink/5 text-ink/30 line-through"
                    }`}
                  >
                    {s.time}
                  </button>
                ))}
              </div>
              {changed && !current?.available && <p className="mt-3 text-sm text-wine">Pick an available time for this date.</p>}
              <div className="mt-8 flex flex-wrap justify-between gap-3">
                <Button variant="outline" onClick={cancel}><XCircle size={16} /> Cancel booking</Button>
                <Button onClick={save} disabled={!changed || !current?.available}><Save size={16} /> Save changes</Button>
              </div>
            </>
          )}
        </section>
      </div>
    </>
  );
}

// Remount per booking id so the edit form starts from that booking's values.
export default function Booking() {
  const { id } = useParams();
  return <BookingDetail key={id || "lookup"} id={id} />;
}
