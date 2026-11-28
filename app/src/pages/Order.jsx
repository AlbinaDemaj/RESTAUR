import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, ChefHat, Bike, Store, PackageCheck, ClipboardList, RotateCcw, XCircle, Phone } from "lucide-react";
import { Button, Badge, PageHeader, Empty } from "../components/ui";
import { useStore, useToast } from "../store/store";
import { ORDER_STEPS, STATUS_LABEL, fmtDateTime, fmtTime, money } from "../lib/utils";
import { site } from "../data/site";

const icons = { received: ClipboardList, preparing: ChefHat, "on-the-way": Bike, ready: Store, delivered: PackageCheck, collected: PackageCheck };

export function useNow(interval = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(id);
  }, [interval]);
  return now;
}

export default function Order() {
  const { id } = useParams();
  const { state, dispatch, liveMenu } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const now = useNow();
  const order = state.orders.find((o) => o.id === id);

  if (!order) {
    return (
      <>
        <PageHeader eyebrow="Order" title="We couldn't find that order" image="./images/venue-table.webp" />
        <div className="container-x py-16">
          <Empty icon={ClipboardList} title={`No order ${id}`} text="Orders are stored on the device they were placed from." action={<Button to="/my-visits">See my visits</Button>} />
        </div>
      </>
    );
  }

  const steps = ORDER_STEPS[order.mode];
  const cancelled = order.status === "cancelled";
  const idx = steps.indexOf(order.status);
  const done = idx === steps.length - 1;
  const base = order.scheduledFor || order.placedAt;
  const eta = base + (order.mode === "delivery" ? 45 : 25) * 60000 - (order.scheduledFor ? 25 * 60000 : 0);
  const minsLeft = Math.max(0, Math.round((eta - now) / 60000));
  const canCancel = order.status === "received" && !cancelled;

  const reorder = () => {
    let added = 0;
    for (const item of order.items) {
      const dish = liveMenu.find((d) => d.id === item.dishId);
      if (!dish || dish.soldOut) continue;
      dispatch({ type: "cart/add", line: { ...item, key: `${item.dishId}|${JSON.stringify(item.selections)}|${item.note}` } });
      added++;
    }
    toast(added ? "Added to your order" : "Those dishes aren't available right now", added ? "default" : "error");
    if (added) navigate("/checkout");
  };

  return (
    <>
      <PageHeader
        eyebrow={`Order ${order.id}`}
        title={cancelled ? "Order cancelled" : done ? "Enjoy your meal" : "Thank you, " + order.customer.name.split(" ")[0]}
        intro={
          cancelled
            ? "This order was cancelled. If you paid by card, nothing was charged."
            : order.scheduledFor
              ? `Scheduled for ${fmtDateTime(order.scheduledFor)}. We'll start cooking shortly before.`
              : done
                ? "Your order is complete. We hope it was delicious."
                : `We've got your order. A receipt is on its way to ${order.customer.email}.`
        }
        image="./images/chef-smoke.webp"
      />

      <div className="container-x grid gap-8 py-12 lg:grid-cols-[1.3fr_1fr]">
        <section className="card p-6 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-smoke">{order.mode === "delivery" ? "Delivery" : "Collection"}</p>
              <p className="font-display text-4xl font-semibold">{cancelled ? "Cancelled" : STATUS_LABEL[order.status]}</p>
            </div>
            {!cancelled && !done && (
              <div className="rounded-2xl bg-linen px-5 py-3 text-right">
                <p className="text-xs font-bold uppercase tracking-widest text-smoke">Estimated</p>
                <p className="font-display text-3xl font-semibold tabular-nums">{fmtTime(eta)}</p>
                {!order.scheduledFor && <p className="text-sm text-smoke">about {minsLeft} min</p>}
              </div>
            )}
          </div>

          {!cancelled && (
            <ol className="relative mt-10 space-y-8">
              <span className="absolute bottom-3 left-[21px] top-3 w-0.5 bg-ink/10" />
              <motion.span
                className="absolute left-[21px] top-3 w-0.5 bg-wine"
                animate={{ height: `${(Math.max(0, idx) / (steps.length - 1)) * 92}%` }}
                transition={{ duration: 0.8 }}
              />
              {steps.map((s, n) => {
                const Icon = icons[s];
                const reached = n <= idx;
                const at = [...order.history].reverse().find((h) => h.status === s)?.at;
                return (
                  <li key={s} className="relative flex items-center gap-5">
                    <span className={`relative z-10 flex h-11 w-11 items-center justify-center rounded-full border-2 transition ${reached ? "border-wine bg-wine text-cream" : "border-ink/15 bg-cream text-smoke"}`}>
                      {reached && n < idx ? <Check size={18} /> : <Icon size={18} />}
                      {n === idx && !done && <span className="absolute inset-0 animate-ping rounded-full bg-wine/30" />}
                    </span>
                    <div>
                      <p className={`font-semibold ${reached ? "text-ink" : "text-smoke"}`}>{STATUS_LABEL[s]}</p>
                      <p className="text-sm text-smoke">{at ? fmtTime(at) : "—"}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}

          <div className="mt-10 flex flex-wrap gap-3 border-t border-ink/10 pt-6">
            <Button variant="dark" onClick={reorder}><RotateCcw size={16} /> Order again</Button>
            {canCancel && (
              <Button
                variant="outline"
                onClick={() => {
                  if (window.confirm("Cancel this order?")) {
                    dispatch({ type: "order/status", id: order.id, status: "cancelled" });
                    toast("Your order was cancelled");
                  }
                }}
              >
                <XCircle size={16} /> Cancel order
              </Button>
            )}
            <Button variant="ghost" href={site.phoneHref}><Phone size={16} /> Call the restaurant</Button>
          </div>
          {!cancelled && order.auto && !done && (
            <p className="mt-4 text-sm text-smoke">Demo: this order moves through the kitchen on its own over about five minutes. Staff can also update it from the admin dashboard.</p>
          )}
        </section>

        <aside className="card self-start p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-3xl font-semibold">Receipt</h2>
            <Badge tone={order.payment.method === "card" ? "green" : "gold"}>
              {order.payment.method === "card" ? `Card •••• ${order.payment.last4}` : "Pay in cash"}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-smoke">Placed {fmtDateTime(order.placedAt)}</p>
          <ul className="mt-5 divide-y divide-ink/10">
            {order.items.map((l, n) => (
              <li key={n} className="flex justify-between gap-4 py-3 text-[15px]">
                <span>
                  <b>{l.qty}×</b> {l.name}
                  {l.summary && <span className="block text-sm text-smoke">{l.summary}</span>}
                  {l.note && <span className="block text-sm italic text-smoke">“{l.note}”</span>}
                </span>
                <span className="tabular-nums">{money(l.unitPrice * l.qty)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-ink/10 pt-4 text-[15px]">
            <div className="flex justify-between"><dt className="text-smoke">Subtotal</dt><dd>{money(order.totals.subtotal)}</dd></div>
            {order.totals.discount > 0 && <div className="flex justify-between text-olive"><dt>{order.promo?.code}</dt><dd>−{money(order.totals.discount)}</dd></div>}
            {order.mode === "delivery" && <div className="flex justify-between"><dt className="text-smoke">Delivery</dt><dd>{order.totals.deliveryFee ? money(order.totals.deliveryFee) : "Free"}</dd></div>}
            {order.totals.tipAmount > 0 && <div className="flex justify-between"><dt className="text-smoke">Tip</dt><dd>{money(order.totals.tipAmount)}</dd></div>}
            <div className="flex justify-between border-t border-ink/10 pt-3 font-bold"><dt>Total</dt><dd className="font-display text-3xl">{money(order.totals.total)}</dd></div>
          </dl>
          {order.address && (
            <div className="mt-6 rounded-2xl bg-linen p-4 text-sm">
              <p className="font-bold">Delivering to</p>
              <p className="mt-1">{order.address.line}, {order.address.postcode}</p>
              {order.address.instructions && <p className="mt-1 italic text-smoke">{order.address.instructions}</p>}
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
