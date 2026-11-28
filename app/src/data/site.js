export const site = {
  name: "Restaur",
  tagline: "Seasonal kitchen & wine bar",
  address: "14 Albemarle Street, Mayfair, London W1S 4HW",
  phone: "+44 20 7946 0321",
  phoneHref: "tel:+442079460321",
  email: "hello@restaur.example",
  // OpenStreetMap embed around Mayfair
  mapEmbed:
    "https://www.openstreetmap.org/export/embed.html?bbox=-0.1462%2C51.5070%2C-0.1382%2C51.5112&layer=mapnik&marker=51.5091%2C-0.1422",
  mapLink: "https://www.openstreetmap.org/?mlat=51.5091&mlon=-0.1422#map=17/51.5091/-0.1422",
};

/*
 * Opening hours by weekday (0 = Sunday). Times are "HH:MM" in London time.
 * kitchen: when food orders can be placed / collected.
 * seatings: windows in which a table can be booked (last seating included).
 */
export const hours = {
  0: { open: "09:00", close: "22:00", seatings: [["12:00", "15:00"], ["17:30", "20:30"]] },
  1: { open: "08:00", close: "23:00", seatings: [["12:00", "14:30"], ["18:00", "21:30"]] },
  2: { open: "08:00", close: "23:00", seatings: [["12:00", "14:30"], ["18:00", "21:30"]] },
  3: { open: "08:00", close: "23:00", seatings: [["12:00", "14:30"], ["18:00", "21:30"]] },
  4: { open: "08:00", close: "23:00", seatings: [["12:00", "14:30"], ["18:00", "21:30"]] },
  5: { open: "08:00", close: "23:30", seatings: [["12:00", "15:00"], ["18:00", "22:00"]] },
  6: { open: "09:00", close: "23:30", seatings: [["12:00", "15:00"], ["18:00", "22:00"]] },
};

export const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const areas = [
  { id: "dining", label: "Main dining room", seats: 44, note: "Under the chandeliers" },
  { id: "terrace", label: "Garden terrace", seats: 24, note: "Heated & covered" },
  { id: "private", label: "Private room", seats: 14, note: "Groups of 8–14" },
];

export const occasions = ["None", "Birthday", "Anniversary", "Date night", "Business", "Celebration"];

export const chefs = [
  {
    name: "Marco Bellandi",
    role: "Executive Chef",
    image: "./images/chef-marco.webp",
    bio: "Twenty years between Florence and London. Marco writes the menu around what arrives at the door each morning.",
  },
  {
    name: "Elena Novak",
    role: "Pastry Chef",
    image: "./images/chef-elena.webp",
    bio: "Elena's desserts are built like architecture and taste like childhood. Ask about her cheesecake.",
  },
  {
    name: "Luca Ferraro",
    role: "Head of Grill",
    image: "./images/chef-luca.webp",
    bio: "Luca dry-ages our beef in-house and runs the oak-fired grill with almost unreasonable patience.",
  },
];

export const testimonials = [
  {
    name: "Amira K.",
    image: "./images/guest-amira.webp",
    text: "The paella was the best I've had outside Valencia, and the team made my mum's birthday feel genuinely special.",
    rating: 5,
  },
  {
    name: "Daniel R.",
    image: "./images/guest-daniel.webp",
    text: "Booked online in a minute, got a reminder, and the ribeye was perfect. Already planning our next visit.",
    rating: 5,
  },
  {
    name: "Naomi O.",
    image: "./images/guest-naomi.webp",
    text: "Ordered the Sunday Feast for the family. Arrived hot, beautifully packed and gone in twenty minutes.",
    rating: 5,
  },
];

/*
 * Events are scheduled relative to today (inDays) so the calendar always looks
 * current, then pinned to their weekday-friendly time.
 */
export const events = [
  {
    id: "natural-wine-night",
    title: "Natural Wine Night",
    inDays: 6,
    time: "19:00",
    price: 45,
    capacity: 30,
    image: "./images/venue-private.webp",
    blurb: "Six low-intervention wines from small European growers, paired with bar snacks from the grill.",
  },
  {
    id: "truffle-supper",
    title: "White Truffle Supper Club",
    inDays: 13,
    time: "19:30",
    price: 95,
    capacity: 24,
    image: "./images/venue-table.webp",
    blurb: "Five courses built around Alba white truffle, shaved at the table. One long table, one sitting.",
  },
  {
    id: "christmas-feast",
    title: "Winter Tasting Feast",
    inDays: 20,
    time: "18:00",
    price: 120,
    capacity: 60,
    image: "./images/feast-top.webp",
    blurb: "Our seasonal tasting menu with mulled wine on arrival, live acoustic sets and a little something to take home.",
  },
  {
    id: "nye",
    title: "Jazz & Champagne Night",
    inDays: 27,
    time: "20:00",
    price: 150,
    capacity: 80,
    image: "./images/venue-hall.webp",
    blurb: "Seven courses, a live jazz trio and champagne until late. Black tie optional, dancing mandatory.",
  },
  {
    id: "pasta-masterclass",
    title: "Fresh Pasta Masterclass",
    inDays: 34,
    time: "11:00",
    price: 65,
    capacity: 12,
    image: "./images/chef-action.webp",
    blurb: "Learn three shapes with Chef Marco, then sit down to eat what you made with a glass of wine.",
  },
];

export const gallery = [
  { src: "./images/venue-hall.webp", alt: "Main dining room with chandeliers" },
  { src: "./images/dish-lamb-rack.webp", alt: "Herb-crusted lamb rack" },
  { src: "./images/venue-terrace.webp", alt: "Garden terrace at night" },
  { src: "./images/chef-smoke.webp", alt: "Chef at the grill" },
  { src: "./images/dish-mango-cake.webp", alt: "Mango passion entremet" },
  { src: "./images/guests.webp", alt: "Guests enjoying dinner" },
  { src: "./images/hero-paella.webp", alt: "Seafood paella" },
  { src: "./images/venue-setting.webp", alt: "Table setting" },
  { src: "./images/dish-old-fashioned.webp", alt: "Smoked old fashioned" },
  { src: "./images/dish-wagyu-ramen.webp", alt: "Wagyu ramen" },
  { src: "./images/venue-private.webp", alt: "Private dining room" },
  { src: "./images/chef-action.webp", alt: "Plating in the kitchen" },
];

export const faqs = [
  {
    q: "Do you take walk-ins?",
    a: "Yes. We keep the bar and part of the terrace for walk-ins every day. For dinner on Fridays and Saturdays we recommend booking.",
  },
  {
    q: "How far ahead can I book?",
    a: "Tables open 60 days in advance. Groups of 9 or more can book the private room, or call us for anything larger.",
  },
  {
    q: "Can you cater for allergies?",
    a: "Every dish is labelled for vegetarian, vegan and gluten-free diets. Tell us about allergies when you book or order and the kitchen will adapt.",
  },
  {
    q: "What is your cancellation policy?",
    a: "You can cancel or change a booking online up to 2 hours before. Private-room and event bookings are refundable up to 72 hours before.",
  },
  {
    q: "Where do you deliver?",
    a: "Central London postcodes (W1, WC1, WC2, SW1, EC1–EC4, NW1). Delivery is £3.50, free on orders over £40.",
  },
  {
    q: "Is there a dress code?",
    a: "Smart casual. Come as you are, just maybe not in your gym kit.",
  },
];

export const promoCodes = {
  WELCOME10: { type: "percent", value: 10, label: "10% off your first order" },
  FEAST15: { type: "percent", value: 15, min: 60, label: "15% off orders over £60" },
  FREEDELIVERY: { type: "delivery", label: "Free delivery" },
};

export const deliveryPostcodes = ["W1", "WC1", "WC2", "SW1", "EC1", "EC2", "EC3", "EC4", "NW1"];
export const DELIVERY_FEE = 3.5;
export const FREE_DELIVERY_OVER = 40;
export const MIN_DELIVERY_ORDER = 15;
