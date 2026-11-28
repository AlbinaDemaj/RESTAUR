import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bike, Store, Lock, CreditCard, Banknote, Tag, ShoppingBag, Check, Loader2 } from "lucide-react";
import { Button, Field, Choice, PageHeader, Empty } from "../components/ui";
import { useStore, useToast, newOrderId } from "../store/store";
import { useUI } from "../App";
import { hours, MIN_DELIVERY_ORDER } from "../data/site";
import { addDays, applyPromo, fmtDate, isOpenAt, money, orderTotals, pad, toMinutes, validate, validators } from "../lib/utils";

/* Time options: ASAP when open, otherwise 15-minute slots today or on the next open day. */
function buildSlots() {
  const now = new Date();
  const out = [];
  for (let dayOffset = 0; dayOffset < 3 && out.length < 6; dayOffset++) {
    const day = addDays(now, dayOffset);
    const h = hours[day.getDay()];
    const earliest = dayOffset === 0 ? Math.max(toMinutes(h.open) + 30, now.getHours() * 60 + now.getMinutes() + 45) : toMinutes(h.open) + 30;
    for (let m = Math.ceil(earliest / 15) * 15; m <= toMinutes(h.close) - 15; m += 15) {
      const d = new Date(day);
      d.setHours(Math.floor(m / 60), m % 60, 0, 0);
      const dayLabel = dayOffset === 0 ? "Today" : dayOffset === 1 ? "Tomorrow" : fmtDate(d, { weekday: "long" });
      out.push({ value: d.getTime(), label: `${dayLabel} · ${pad(d.getHours())}:${pad(d.getMinutes())}` });
    }
  }
  return out;
}

const tips = [0, 10, 12.5, 15];

export default function Checkout() {
  const { state, dispatch, liveMenu } = useStore();
  const { setCartOpen } = useUI();
  const toast = useToast();
  const navigate = useNavigate();
  const p = state.profile;

  const [mode, setMode] = useState("delivery");
  const openNow = isOpenAt();
  const slots = useMemo(buildSlots, []);
  const [when, setWhen] = useState(openNow ? "asap" : String(slots[0]?.value || ""));
  const [form, setForm] = useState({
    name: p.name || "",
    email: p.email || "",
    phone: p.phone || "",
    address: p.address || "",
    postcode: p.postcode || "",
    instructions: "",
    card: "",
    expiry: "",
    cvc: "",
  });
  const [payment, setPayment] = useState("card");
  const [tip, setTip] = useState(10);
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState(null);
  const [promoError, setPromoError] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState({});
  const [placing, setPlacing] = useState(false);

  const items = state.cart;
  const totals = orderTotals({ items, mode, promo, tip });
  const belowMin = mode === "delivery" && totals.subtotal < MIN_DELIVERY_ORDER;
  const soldOut = items.filter((l) => liveMenu.find((d) => d.id === l.dishId)?.soldOut);

  const set = (k) => (e) => {
    let v = e.target.value;
    if (k === "card") v = v.replace(/\D/g, "").slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 ");
    if (k === "expiry") v = v.replace(/\D/g, "").slice(0, 4).replace(/^(\d{2})(\d)/, "$1/$2");
    if (k === "cvc") v = v.replace(/\D/g, "").slice(0, 4);
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: "" }));
  };

  const usePromo = () => {
    const res = applyPromo(promoInput, totals.subtotal);
    if (!res.ok) {
      setPromo(null);
      setPromoError(res.error);
      return;
    }
    setPromo(res);
    setPromoError("");
    toast(`Code applied: ${res.label}`);
  };

  const place = async (e) => {
    e.preventDefault();
    const rules = {
      name: validators.name,
      email: validators.email,
      phone: validators.phone,
      ...(mode === "delivery" && { address: validators.required, postcode: validators.postcode }),
      ...(payment === "card" && { card: validators.card, expiry: validators.expiry, cvc: validators.cvc }),
    };
    const errs = validate(form, rules);
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast("Please check the highlighted fields.", "error");
      document.querySelector("[aria-invalid='true']")?.focus();
      return;
    }
    if (belowMin || soldOut.length || !when) return;

    setPlacing(true);
    await new Promise((r) => setTimeout(r, 1400)); // simulated payment
    const id = newOrderId();
    const placedAt = Date.now();
    const scheduledFor = when === "asap" ? null : Number(when);
    dispatch({
      type: "order/place",
      order: {
        id,
        placedAt,
        scheduledFor,
        mode,
        status: "received",
        // Scheduled orders wait for staff; ASAP orders run through the demo kitchen.
        auto: when === "asap",
        history: [{ status: "received", at: placedAt }],
        items: items.map(({ key, ...rest }) => rest),
        customer: { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() },
        address: mode === "delivery" ? { line: form.address.trim(), postcode: form.postcode.trim().toUpperCase(), instructions: form.instructions.trim() } : null,
        payment: payment === "card" ? { method: "card", last4: form.card.replace(/\s/g, "").slice(-4) } : { method: "cash" },
        promo: promo ? { code: promo.code, label: promo.label } : null,
        tipPercent: tip,
        totals,
      },
    });
    if (remember) {
      dispatch({ type: "profile/save", profile: { name: form.name, email: form.email, phone: form.phone, address: form.address, postcode: form.postcode } });
    }
    setPlacing(false);
    navigate(`/order/${id}`);
  };

  if (!items.length) {
    return (
      <>
        <PageHeader eyebrow="Checkout" title="Your order is empty" image="./images/venue-table.webp" />
        <div className="container-x py-16">
          <Empty icon={ShoppingBag} title="Nothing to check out" text="Add a few dishes from the menu first." action={<Button to="/menu">Browse the menu</Button>} />
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader eyebrow="Checkout" title="Almost there" image="./images/venue-table.webp" />
      <form onSubmit={place} noValidate className="container-x grid gap-10 py-12 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-8">
          {/* Fulfilment */}
          <section className="card p-6 sm:p-8">
            <h2 className="font-display text-3xl font-semibold">1. How would you like it?</h2>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {[
                { id: "delivery", icon: Bike, label: "Delivery", note: "35–50 min · central London" },
                { id: "collection", icon: Store, label: "Collection", note: "Ready in ~25 min" },
              ].map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setMode(o.id)}
                  aria-pressed={mode === o.id}
                  className={`rounded-2xl border-2 p-5 text-left transition ${mode === o.id ? "border-wine bg-wine/5" : "border-ink/10 hover:border-ink/30"}`}
                >
                  <o.icon className={mode === o.id ? "text-wine" : "text-smoke"} />
                  <p className="mt-3 font-bold">{o.label}</p>
                  <p className="text-sm text-smoke">{o.note}</p>
                </button>
              ))}
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Choice name="when" checked={when === "asap"} onChange={() => setWhen("asap")} disabled={!openNow}>
                As soon as possible {!openNow && <span className="text-sm text-smoke">(closed now)</span>}
              </Choice>
              <Choice name="when" checked={when !== "asap"} onChange={() => setWhen(String(slots[0]?.value || ""))}>
                Schedule for later
              </Choice>
            </div>
            {when !== "asap" && (
              <Field as="select" className="mt-3" label="Time" value={when} onChange={(e) => setWhen(e.target.value)}>
                {slots.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </Field>
            )}
          </section>

          {/* Details */}
          <section className="card p-6 sm:p-8">
            <h2 className="font-display text-3xl font-semibold">2. Your details</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Field label="Full name" autoComplete="name" value={form.name} onChange={set("name")} error={errors.name} className="sm:col-span-2" />
              <Field label="Email" type="email" autoComplete="email" value={form.email} onChange={set("email")} error={errors.email} hint="For your receipt" />
              <Field label="Phone" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} error={errors.phone} hint="The driver may call" />
              {mode === "delivery" && (
                <>
                  <Field label="Address" autoComplete="street-address" value={form.address} onChange={set("address")} error={errors.address} className="sm:col-span-2" placeholder="Flat, street and number" />
                  <Field label="Postcode" autoComplete="postal-code" value={form.postcode} onChange={set("postcode")} error={errors.postcode} hint="e.g. W1S 4HW" />
                  <Field label="Delivery note (optional)" value={form.instructions} onChange={set("instructions")} placeholder="Ring twice, 3rd floor…" />
                </>
              )}
            </div>
            <label className="mt-5 flex items-center gap-3 text-sm">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-[#7A1F2B]" />
              Remember my details on this device
            </label>
          </section>

          {/* Payment */}
          <section className="card p-6 sm:p-8">
            <h2 className="font-display text-3xl font-semibold">3. Payment</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Choice name="pay" checked={payment === "card"} onChange={() => setPayment("card")}>
                <CreditCard size={18} /> Card
              </Choice>
              <Choice name="pay" checked={payment === "cash"} onChange={() => setPayment("cash")}>
                <Banknote size={18} /> Cash on {mode === "delivery" ? "delivery" : "collection"}
              </Choice>
            </div>
            {payment === "card" && (
              <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_120px_100px]">
                <Field label="Card number" inputMode="numeric" autoComplete="off" placeholder="4242 4242 4242 4242" value={form.card} onChange={set("card")} error={errors.card} />
                <Field label="Expiry" inputMode="numeric" autoComplete="off" placeholder="MM/YY" value={form.expiry} onChange={set("expiry")} error={errors.expiry} />
                <Field label="CVC" inputMode="numeric" autoComplete="off" placeholder="123" value={form.cvc} onChange={set("cvc")} error={errors.cvc} />
                <p className="flex items-center gap-2 rounded-xl bg-saffron/15 px-4 py-3 text-sm sm:col-span-3">
                  <Lock size={15} /> Demo checkout: no payment is taken and card details never leave your browser. Try 4242 4242 4242 4242.
                </p>
              </div>
            )}

            <div className="mt-8">
              <p className="mb-3 text-sm font-bold">Add a tip for the team</p>
              <div className="flex flex-wrap gap-2">
                {tips.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTip(t)}
                    aria-pressed={tip === t}
                    className={`rounded-full border px-5 py-2 text-sm font-semibold transition ${tip === t ? "border-ink bg-ink text-cream" : "border-ink/15 hover:border-ink/40"}`}
                  >
                    {t === 0 ? "No tip" : `${t}%`}
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="card p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-3xl font-semibold">Summary</h2>
              <button type="button" onClick={() => setCartOpen(true)} className="text-sm font-semibold text-wine">Edit</button>
            </div>
            <ul className="mt-5 divide-y divide-ink/10">
              {items.map((l) => (
                <li key={l.key} className="flex justify-between gap-4 py-3 text-[15px]">
                  <span>
                    <b>{l.qty}×</b> {l.name}
                    {l.summary && <span className="block text-sm text-smoke">{l.summary}</span>}
                  </span>
                  <span className="tabular-nums">{money(l.unitPrice * l.qty)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex gap-2">
              <label className="relative flex-1">
                <Tag size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-smoke" />
                <input
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code"
                  aria-label="Promo code"
                  className="h-11 w-full rounded-xl border border-ink/15 bg-white pl-9 pr-3 uppercase outline-none focus:border-wine"
                />
              </label>
              <Button type="button" variant="outline" size="sm" className="h-11" onClick={usePromo}>Apply</Button>
            </div>
            {promoError && <p className="mt-2 text-sm text-wine">{promoError}</p>}
            {promo && <p className="mt-2 flex items-center gap-1 text-sm font-semibold text-olive"><Check size={15} /> {promo.label}</p>}
            <p className="mt-2 text-xs text-smoke">Try WELCOME10, FEAST15 or FREEDELIVERY.</p>

            <dl className="mt-6 space-y-2 border-t border-ink/10 pt-5 text-[15px]">
              <div className="flex justify-between"><dt className="text-smoke">Subtotal</dt><dd className="tabular-nums">{money(totals.subtotal)}</dd></div>
              {totals.discount > 0 && <div className="flex justify-between text-olive"><dt>Discount</dt><dd className="tabular-nums">−{money(totals.discount)}</dd></div>}
              {mode === "delivery" && <div className="flex justify-between"><dt className="text-smoke">Delivery</dt><dd className="tabular-nums">{totals.deliveryFee ? money(totals.deliveryFee) : "Free"}</dd></div>}
              {totals.tipAmount > 0 && <div className="flex justify-between"><dt className="text-smoke">Tip ({tip}%)</dt><dd className="tabular-nums">{money(totals.tipAmount)}</dd></div>}
              <div className="flex items-baseline justify-between border-t border-ink/10 pt-3">
                <dt className="font-bold">Total</dt>
                <dd className="font-display text-4xl font-semibold tabular-nums">{money(totals.total)}</dd>
              </div>
            </dl>

            {belowMin && <p className="mt-4 rounded-xl bg-wine/10 px-4 py-3 text-sm text-wine">Delivery orders start at {money(MIN_DELIVERY_ORDER)}. Add a little more or choose collection.</p>}
            {soldOut.length > 0 && <p className="mt-4 rounded-xl bg-wine/10 px-4 py-3 text-sm text-wine">{soldOut.map((l) => l.name).join(", ")} just sold out. Please remove it from your order.</p>}

            <Button type="submit" size="lg" className="mt-6 w-full" disabled={placing || belowMin || soldOut.length > 0}>
              {placing ? <><Loader2 className="animate-spin" size={18} /> Placing order…</> : <>Place order · {money(totals.total)}</>}
            </Button>
          </div>
        </aside>
      </form>
    </>
  );
}
