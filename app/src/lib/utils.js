import { hours, areas, events, promoCodes, DELIVERY_FEE, FREE_DELIVERY_OVER, deliveryPostcodes } from "../data/site";

/* ---------- formatting ---------- */

export const money = (n) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(n || 0);

export const pad = (n) => String(n).padStart(2, "0");

/** "YYYY-MM-DD" for a Date in local time. */
export const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const parseIsoDate = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (d, n) => {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + n);
  return copy;
};

export const fmtDate = (d, opts = { weekday: "short", day: "numeric", month: "short" }) =>
  new Intl.DateTimeFormat("en-GB", opts).format(typeof d === "string" ? parseIsoDate(d) : d);

export const fmtDateTime = (ts) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(ts));

export const fmtTime = (ts) =>
  new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" }).format(new Date(ts));

export const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

export const fromMinutes = (mins) => `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;

/* ---------- ids ---------- */

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const code = (len = 6) =>
  Array.from({ length: len }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join("");

/* ---------- opening hours ---------- */

export const isOpenAt = (date = new Date()) => {
  const h = hours[date.getDay()];
  const mins = date.getHours() * 60 + date.getMinutes();
  return mins >= toMinutes(h.open) && mins < toMinutes(h.close);
};

/** Next moment the kitchen opens (today or a following day). */
export const nextOpening = (from = new Date()) => {
  for (let i = 0; i < 8; i++) {
    const day = addDays(from, i);
    const h = hours[day.getDay()];
    const open = new Date(day);
    const [oh, om] = h.open.split(":").map(Number);
    open.setHours(oh, om, 0, 0);
    if (open > from) return open;
    if (i === 0 && isOpenAt(from)) return from;
  }
  return from;
};

/** Collection / delivery time slots for today, every 15 minutes, starting 45 minutes from now. */
export const orderSlots = (now = new Date()) => {
  const h = hours[now.getDay()];
  const start = Math.max(toMinutes(h.open) + 30, now.getHours() * 60 + now.getMinutes() + 45);
  const first = Math.ceil(start / 15) * 15;
  const slots = [];
  for (let m = first; m <= toMinutes(h.close) - 15; m += 15) slots.push(fromMinutes(m));
  return slots;
};

/* ---------- table availability ---------- */

// Deterministic pseudo-random number so "other guests' bookings" stay stable for a date.
const seeded = (str) => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 1000) / 1000;
};

export const seatingSlots = (dateIso) => {
  const day = parseIsoDate(dateIso).getDay();
  const slots = [];
  for (const [from, to] of hours[day].seatings) {
    for (let m = toMinutes(from); m <= toMinutes(to); m += 30) slots.push(fromMinutes(m));
  }
  return slots;
};

/**
 * Seats left for an area at a given date/time. Combines a simulated base load
 * (busier on weekends and at peak times) with bookings stored on this device.
 * A booking occupies its slot and the following one (a 90 minute sitting).
 */
export const seatsLeft = (dateIso, time, areaId, reservations = []) => {
  const area = areas.find((a) => a.id === areaId);
  const day = parseIsoDate(dateIso).getDay();
  const weekend = day === 5 || day === 6;
  const mins = toMinutes(time);
  const peak = (mins >= 19 * 60 && mins <= 20 * 60 + 30) || (mins >= 12 * 60 + 30 && mins <= 13 * 60 + 30);
  const base = seeded(`${dateIso}|${time}|${areaId}`) * (weekend ? 0.75 : 0.5) + (peak ? 0.25 : 0);
  let taken = Math.round(area.seats * Math.min(base, 0.97));
  for (const r of reservations) {
    if (r.status === "cancelled" || r.date !== dateIso || r.area !== areaId) continue;
    const diff = mins - toMinutes(r.time);
    if (diff >= 0 && diff < 90) taken += r.party;
  }
  return Math.max(0, area.seats - taken);
};

export const slotAvailability = (dateIso, time, party, reservations, now = new Date()) => {
  const slotDate = parseIsoDate(dateIso);
  const [h, m] = time.split(":").map(Number);
  slotDate.setHours(h, m, 0, 0);
  if (slotDate - now < 60 * 60 * 1000) return { available: false, reason: "past" };
  const perArea = areas.map((a) => ({
    area: a.id,
    left: a.id === "private" && party < 8 ? 0 : seatsLeft(dateIso, time, a.id, reservations),
  }));
  const fits = perArea.filter((a) => a.left >= party);
  const best = Math.max(...perArea.map((a) => a.left));
  return { available: fits.length > 0, areas: perArea, low: fits.length > 0 && best < party + 6 };
};

/** Today if any seating is still bookable, otherwise the next day that has one. */
export const firstBookableDate = (now = new Date()) => {
  for (let n = 0; n < 7; n++) {
    const iso = isoDate(addDays(now, n));
    if (seatingSlots(iso).some((t) => slotAvailability(iso, t, 1, [], now).reason !== "past")) return iso;
  }
  return isoDate(now);
};

/* ---------- events ---------- */

export const eventDate = (event, today = new Date()) => {
  const d = addDays(today, event.inDays);
  const [h, m] = event.time.split(":").map(Number);
  d.setHours(h, m, 0, 0);
  return d;
};

export const eventsWithDates = (today = new Date()) =>
  events.map((e) => ({ ...e, when: eventDate(e, today) })).sort((a, b) => a.when - b.when);

export const ticketsSold = (event, bookings) =>
  Math.round(event.capacity * (0.35 + seeded(event.id) * 0.4)) +
  bookings.filter((b) => b.eventId === event.id && b.status !== "cancelled").reduce((s, b) => s + b.qty, 0);

/* ---------- cart pricing ---------- */

export const lineUnitPrice = (dish, selections = {}) => {
  let total = dish.price;
  for (const group of dish.options || []) {
    const chosen = selections[group.id];
    const ids = Array.isArray(chosen) ? chosen : chosen ? [chosen] : [];
    for (const id of ids) total += group.choices.find((c) => c.id === id)?.price || 0;
  }
  return total;
};

export const describeSelections = (dish, selections = {}) => {
  const parts = [];
  for (const group of dish.options || []) {
    const chosen = selections[group.id];
    const ids = Array.isArray(chosen) ? chosen : chosen ? [chosen] : [];
    for (const id of ids) {
      const c = group.choices.find((x) => x.id === id);
      if (c) parts.push(c.label);
    }
  }
  return parts.join(" · ");
};

export const lineKey = (dishId, selections, note) =>
  `${dishId}|${JSON.stringify(selections || {})}|${(note || "").trim()}`;

export const applyPromo = (rawCode, subtotal) => {
  const c = (rawCode || "").trim().toUpperCase();
  const promo = promoCodes[c];
  if (!promo) return { ok: false, error: "That code isn't valid." };
  if (promo.min && subtotal < promo.min) return { ok: false, error: `Spend ${money(promo.min)} to use this code.` };
  return { ok: true, code: c, ...promo };
};

export const orderTotals = ({ items, mode, promo, tip = 0 }) => {
  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.qty, 0);
  let discount = 0;
  if (promo?.type === "percent") discount = Math.round(subtotal * promo.value) / 100;
  const deliveryFee =
    mode === "delivery" && subtotal > 0 && !(promo?.type === "delivery") && subtotal < FREE_DELIVERY_OVER
      ? DELIVERY_FEE
      : 0;
  const tipAmount = Math.round(subtotal * tip) / 100;
  const total = Math.max(0, subtotal - discount + deliveryFee + tipAmount);
  return { subtotal, discount, deliveryFee, tipAmount, total };
};

/* ---------- validation ---------- */

export const validators = {
  required: (v) => (String(v || "").trim() ? "" : "This field is required."),
  name: (v) => (String(v || "").trim().length >= 2 ? "" : "Please enter your full name."),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || "").trim()) ? "" : "Enter a valid email address."),
  phone: (v) => {
    const digits = String(v || "").replace(/[^\d+]/g, "");
    return /^(\+?44|0)\d{9,10}$/.test(digits) || /^\+\d{10,14}$/.test(digits) ? "" : "Enter a valid phone number.";
  },
  postcode: (v) => {
    const pc = String(v || "").trim().toUpperCase();
    if (!/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/.test(pc)) return "Enter a valid UK postcode.";
    // District = letters + digits of the outward code: W1S -> W1, WC2N -> WC2, W10 -> W10.
    const district = pc.replace(/\s+/g, "").slice(0, -3).match(/^[A-Z]+\d+/)?.[0];
    return deliveryPostcodes.includes(district) ? "" : "Sorry, we don't deliver there yet. Try collection.";
  },
  card: (v) => {
    const digits = String(v || "").replace(/\s+/g, "");
    if (!/^\d{13,19}$/.test(digits)) return "Enter a valid card number.";
    let sum = 0;
    let dbl = false;
    for (let i = digits.length - 1; i >= 0; i--) {
      let n = Number(digits[i]);
      if (dbl) {
        n *= 2;
        if (n > 9) n -= 9;
      }
      sum += n;
      dbl = !dbl;
    }
    return sum % 10 === 0 ? "" : "That card number doesn't look right.";
  },
  expiry: (v) => {
    const m = String(v || "").match(/^(\d{2})\s*\/\s*(\d{2})$/);
    if (!m) return "Use MM/YY.";
    const month = Number(m[1]);
    const year = 2000 + Number(m[2]);
    if (month < 1 || month > 12) return "Use MM/YY.";
    const end = new Date(year, month, 1);
    return end > new Date() ? "" : "This card has expired.";
  },
  cvc: (v) => (/^\d{3,4}$/.test(String(v || "")) ? "" : "3 or 4 digits."),
};

export const validate = (values, rules) => {
  const errors = {};
  for (const [field, fns] of Object.entries(rules)) {
    for (const fn of [].concat(fns)) {
      const msg = fn(values[field], values);
      if (msg) {
        errors[field] = msg;
        break;
      }
    }
  }
  return errors;
};

/* ---------- order status ---------- */

export const ORDER_STEPS = {
  delivery: ["received", "preparing", "on-the-way", "delivered"],
  collection: ["received", "preparing", "ready", "collected"],
};

export const STATUS_LABEL = {
  received: "Order received",
  preparing: "In the kitchen",
  "on-the-way": "On the way",
  ready: "Ready to collect",
  delivered: "Delivered",
  collected: "Collected",
  cancelled: "Cancelled",
};

/** Seconds after placing an order at which the demo moves it to each step. */
export const AUTO_PROGRESS = [0, 45, 150, 300];
