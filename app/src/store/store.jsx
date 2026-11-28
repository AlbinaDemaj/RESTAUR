import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { menu } from "../data/menu";
import { AUTO_PROGRESS, ORDER_STEPS, code } from "../lib/utils";

/*
 * Everything the site remembers lives here and is persisted to localStorage, so
 * a guest's cart, orders and bookings survive a reload and the admin dashboard
 * (even in another tab) sees the same data. There is no server.
 */

const KEY = "restaur:v1";

const initial = {
  cart: [],
  orders: [],
  reservations: [],
  tickets: [],
  messages: [],
  subscribers: [],
  menuOverrides: {},
  profile: {},
};

const load = () => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...initial, ...JSON.parse(raw) } : initial;
  } catch {
    return initial;
  }
};

const now = () => Date.now();
const FINAL = ["delivered", "collected", "cancelled"];

function reducer(state, action) {
  switch (action.type) {
    case "hydrate":
      return action.state;

    /* cart */
    case "cart/add": {
      const existing = state.cart.find((l) => l.key === action.line.key);
      const cart = existing
        ? state.cart.map((l) => (l.key === action.line.key ? { ...l, qty: l.qty + action.line.qty } : l))
        : [...state.cart, action.line];
      return { ...state, cart };
    }
    case "cart/qty":
      return {
        ...state,
        cart: state.cart
          .map((l) => (l.key === action.key ? { ...l, qty: Math.min(20, action.qty) } : l))
          .filter((l) => l.qty > 0),
      };
    case "cart/remove":
      return { ...state, cart: state.cart.filter((l) => l.key !== action.key) };
    case "cart/clear":
      return { ...state, cart: [] };

    /* orders */
    case "order/place":
      return { ...state, orders: [action.order, ...state.orders], cart: [] };
    case "order/import": // sample data: add an order without touching the cart
      return { ...state, orders: [action.order, ...state.orders].sort((a, b) => b.placedAt - a.placedAt) };
    case "order/status":
      return {
        ...state,
        orders: state.orders.map((o) =>
          o.id === action.id
            ? {
                ...o,
                status: action.status,
                auto: action.auto ?? false,
                history: [...o.history, { status: action.status, at: now() }],
              }
            : o
        ),
      };
    case "order/tick": {
      let changed = false;
      const orders = state.orders.map((o) => {
        if (!o.auto || FINAL.includes(o.status)) return o;
        const steps = ORDER_STEPS[o.mode];
        const elapsed = (now() - o.placedAt) / 1000;
        let idx = 0;
        AUTO_PROGRESS.forEach((sec, i) => {
          if (elapsed >= sec) idx = i;
        });
        const next = steps[idx];
        if (next === o.status) return o;
        changed = true;
        return { ...o, status: next, history: [...o.history, { status: next, at: now() }] };
      });
      return changed ? { ...state, orders } : state;
    }

    /* reservations */
    case "reservation/create":
      return { ...state, reservations: [action.reservation, ...state.reservations] };
    case "reservation/update":
      return {
        ...state,
        reservations: state.reservations.map((r) => (r.id === action.id ? { ...r, ...action.patch, updatedAt: now() } : r)),
      };

    /* events */
    case "ticket/book":
      return { ...state, tickets: [action.ticket, ...state.tickets] };
    case "ticket/cancel":
      return {
        ...state,
        tickets: state.tickets.map((t) => (t.id === action.id ? { ...t, status: "cancelled" } : t)),
      };

    /* contact & newsletter */
    case "message/send":
      return { ...state, messages: [action.message, ...state.messages] };
    case "message/read":
      return {
        ...state,
        messages: state.messages.map((m) => (m.id === action.id ? { ...m, read: action.read ?? true } : m)),
      };
    case "message/delete":
      return { ...state, messages: state.messages.filter((m) => m.id !== action.id) };
    case "subscribe":
      return state.subscribers.some((s) => s.email === action.email)
        ? state
        : { ...state, subscribers: [{ email: action.email, at: now() }, ...state.subscribers] };

    /* admin menu control */
    case "menu/override":
      return {
        ...state,
        menuOverrides: {
          ...state.menuOverrides,
          [action.id]: { ...state.menuOverrides[action.id], ...action.patch },
        },
      };
    case "menu/reset":
      return { ...state, menuOverrides: {} };

    case "profile/save":
      return { ...state, profile: { ...state.profile, ...action.profile } };

    case "demo/reset":
      return initial;

    default:
      return state;
  }
}

const StoreContext = createContext(null);
const ToastContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const skipSave = useRef(false);

  // Persist on every change (except when the change came from another tab).
  useEffect(() => {
    if (skipSave.current) {
      skipSave.current = false;
      return;
    }
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  // Pick up changes made in another tab, e.g. the admin dashboard.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== KEY) return;
      skipSave.current = true;
      dispatch({ type: "hydrate", state: load() });
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Demo kitchen: orders left on "auto" move through their steps over a few minutes.
  useEffect(() => {
    const id = setInterval(() => dispatch({ type: "order/tick" }), 4000);
    dispatch({ type: "order/tick" });
    return () => clearInterval(id);
  }, []);

  // The live menu = static menu + admin overrides (sold out, price changes).
  const liveMenu = useMemo(
    () =>
      menu.map((d) => {
        const o = state.menuOverrides[d.id] || {};
        return { ...d, price: o.price ?? d.price, soldOut: Boolean(o.soldOut) };
      }),
    [state.menuOverrides]
  );

  const value = useMemo(() => ({ state, dispatch, liveMenu }), [state, liveMenu]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);

export const newOrderId = () => `R-${code(5)}`;
export const newBookingId = () => code(6);

/* ---------- toasts ---------- */

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((message, tone = "default") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[80] flex flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`animate-fade-in rounded-full px-5 py-3 text-sm font-medium shadow-lift ${
              t.tone === "error" ? "bg-wine text-cream" : "bg-ink text-cream"
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
