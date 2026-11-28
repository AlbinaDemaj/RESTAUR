# Restaur — restaurant website with ordering, bookings and a staff dashboard

![Restaur home page](preview.webp)

**Live:** https://albinademaj.github.io/RESTAUR/

Restaur is a fictional seasonal restaurant in Mayfair, London. The original version of this project was a single static landing page. It has been rebuilt as a complete, working web app: guests can order food, book a table, buy event tickets and manage everything afterwards, and staff run the day from a dashboard.

There is no server. All data is kept in the browser (`localStorage`), so the whole site works on GitHub Pages and every flow can be tried for real. Payments are simulated.

## What you can do

**Guests**
- **Order online:** menu with categories, search, dietary filters (V / VG / GF / spicy) and sorting. Each dish opens a dialog with required and optional choices (cooking, sides, size), quantity and a note for the kitchen.
- **Checkout:** delivery or collection, ASAP or a scheduled slot, delivery-area check by postcode, promo codes, tips, free-delivery threshold, card validation (Luhn and expiry) or cash.
- **Live order tracking:** status steps with times and an ETA. Guests can cancel while the order is still new, and reorder in one click.
- **Table booking:** party size, 60-day date picker and time slots with real availability per area (dining room, terrace, private room). Confirmation with a reference and an `.ics` calendar file.
- **Manage a booking:** look it up by reference and email, change date, time or party size, or cancel up to 2 hours before.
- **Events:** supper clubs with seats left and ticket booking.
- **My visits:** all orders, bookings and tickets on this device, plus saved details.
- Contact form, newsletter, FAQ, gallery with lightbox, map, opening hours with a live open/closed status.

**Staff** (`/#/admin`, demo PIN `2468`)
- Overview: revenue today, active orders, covers, average order, a 7-day revenue chart and best sellers.
- Orders board: New → In the kitchen → Ready / On the way → Completed. Updates reach the guest's tracking page instantly, even in another tab.
- Reservations by date with search and status changes (seated, completed, no-show, cancelled).
- Menu control: mark dishes sold out or change prices. The public menu updates straight away.
- Event ticket lists, contact inbox, newsletter subscribers.
- Settings: load sample data or reset the demo.

## Tech

React 19 · Vite · Tailwind CSS · React Router (hash routing for GitHub Pages) · Framer Motion · Lucide icons

## Project layout

```
app/            source code (Vite project)
  src/data/     menu, opening hours, events, FAQ
  src/store/    app state, persistence and cross-tab sync
  src/lib/      pricing, availability, validation, order status
  src/pages/    public pages and admin/
assets/ images/ index.html 404.html   built site, served by GitHub Pages
```

## Run it locally

```bash
npm run setup     # install dependencies in app/
npm run dev       # http://localhost:5173
npm run build     # rebuild the site into the repository root
```

Photos from [Pexels](https://www.pexels.com/). Built by [Albina Demaj](https://github.com/AlbinaDemaj).
