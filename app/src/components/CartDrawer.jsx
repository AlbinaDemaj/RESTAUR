import { useNavigate } from "react-router-dom";
import { ShoppingBag, Trash2, X } from "lucide-react";
import { Drawer, QtyStepper, Button, Empty } from "./ui";
import { useStore } from "../store/store";
import { money } from "../lib/utils";
import { FREE_DELIVERY_OVER } from "../data/site";

export default function CartDrawer({ open, onClose }) {
  const { state, dispatch, liveMenu } = useStore();
  const navigate = useNavigate();
  const subtotal = state.cart.reduce((s, l) => s + l.unitPrice * l.qty, 0);
  const soldOut = state.cart.filter((l) => liveMenu.find((d) => d.id === l.dishId)?.soldOut);
  const toFree = Math.max(0, FREE_DELIVERY_OVER - subtotal);

  return (
    <Drawer open={open} onClose={onClose} label="Your order">
      <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
        <div>
          <h2 className="font-display text-3xl font-semibold">Your order</h2>
          <p className="text-sm text-smoke">Delivery or collection, chosen at checkout.</p>
        </div>
        <button type="button" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-ink/5" aria-label="Close">
          <X size={20} />
        </button>
      </div>

      {state.cart.length === 0 ? (
        <div className="flex flex-1 items-center p-6">
          <Empty
            icon={ShoppingBag}
            title="Nothing here yet"
            text="Browse the menu and add something delicious."
            action={
              <Button
                onClick={() => {
                  onClose();
                  navigate("/menu");
                }}
              >
                See the menu
              </Button>
            }
          />
        </div>
      ) : (
        <>
          <ul className="flex-1 divide-y divide-ink/10 overflow-y-auto px-6">
            {state.cart.map((line) => (
              <li key={line.key} className="flex gap-4 py-5">
                {line.image ? (
                  <img src={line.image} alt="" className="h-20 w-20 shrink-0 rounded-2xl object-cover" />
                ) : (
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-linen font-display text-2xl italic text-wine">R</div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-semibold leading-snug">{line.name}</p>
                    <p className="font-semibold tabular-nums">{money(line.unitPrice * line.qty)}</p>
                  </div>
                  {line.summary && <p className="mt-1 text-sm text-smoke">{line.summary}</p>}
                  {line.note && <p className="mt-1 text-sm italic text-smoke">“{line.note}”</p>}
                  {soldOut.includes(line) && <p className="mt-1 text-sm font-semibold text-wine">Sold out, please remove</p>}
                  <div className="mt-3 flex items-center justify-between">
                    <QtyStepper
                      size="sm"
                      min={0}
                      value={line.qty}
                      onChange={(qty) => dispatch({ type: "cart/qty", key: line.key, qty })}
                    />
                    <button
                      type="button"
                      onClick={() => dispatch({ type: "cart/remove", key: line.key })}
                      className="flex items-center gap-1 text-sm text-smoke hover:text-wine"
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="border-t border-ink/10 bg-white/60 px-6 py-5">
            <div className="mb-4">
              <div className="h-1.5 overflow-hidden rounded-full bg-ink/10">
                <div className="h-full rounded-full bg-olive transition-all" style={{ width: `${Math.min(100, (subtotal / FREE_DELIVERY_OVER) * 100)}%` }} />
              </div>
              <p className="mt-2 text-sm text-smoke">
                {toFree > 0 ? <>Add <b className="text-ink">{money(toFree)}</b> for free delivery.</> : <b className="text-olive">You've unlocked free delivery.</b>}
              </p>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-smoke">Subtotal</span>
              <span className="font-display text-3xl font-semibold tabular-nums">{money(subtotal)}</span>
            </div>
            <Button
              className="mt-4 w-full"
              size="lg"
              disabled={soldOut.length > 0}
              onClick={() => {
                onClose();
                navigate("/checkout");
              }}
            >
              Go to checkout
            </Button>
            <button type="button" onClick={() => dispatch({ type: "cart/clear" })} className="mt-3 w-full text-center text-sm text-smoke hover:text-wine">
              Clear order
            </button>
          </div>
        </>
      )}
    </Drawer>
  );
}
