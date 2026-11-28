/*
 * The full menu. Prices are in pounds and include VAT.
 * tags: v = vegetarian, vg = vegan, gf = gluten free, spicy, signature
 * options: single choice (radio) or multi (checkbox) groups shown in the dish dialog.
 */

export const categories = [
  { id: "breakfast", label: "Breakfast", note: "Served 8:00 – 11:30" },
  { id: "starters", label: "Starters & Sharing" },
  { id: "mains", label: "Mains" },
  { id: "grill", label: "From the Grill" },
  { id: "bowls", label: "Pasta & Bowls" },
  { id: "desserts", label: "Desserts" },
  { id: "drinks", label: "Cocktails & Soft" },
  { id: "wine", label: "Wine" },
];

export const dietary = [
  { id: "v", label: "Vegetarian", short: "V" },
  { id: "vg", label: "Vegan", short: "VG" },
  { id: "gf", label: "Gluten free", short: "GF" },
  { id: "spicy", label: "Spicy", short: "🌶" },
];

const img = (name) => `./images/dish-${name}.webp`;

const doneness = {
  id: "doneness",
  label: "How would you like it cooked?",
  type: "single",
  required: true,
  choices: [
    { id: "rare", label: "Rare", price: 0 },
    { id: "medium-rare", label: "Medium rare", price: 0 },
    { id: "medium", label: "Medium", price: 0 },
    { id: "well", label: "Well done", price: 0 },
  ],
};

const grillSides = {
  id: "sides",
  label: "Add a side",
  type: "multi",
  choices: [
    { id: "truffle-fries", label: "Truffle & parmesan fries", price: 4.5 },
    { id: "greens", label: "Charred tenderstem, chilli & lemon", price: 4 },
    { id: "pepper", label: "Green peppercorn sauce", price: 2.5 },
    { id: "bearnaise", label: "Béarnaise", price: 2.5 },
  ],
};

export const menu = [
  // Breakfast
  {
    id: "buttermilk-pancakes",
    category: "breakfast",
    name: "Buttermilk Pancakes",
    description: "A tall stack with whipped brown butter, Canadian maple and sea salt.",
    price: 11.5,
    image: img("pancakes"),
    tags: ["v"],
    popular: true,
    options: [
      {
        id: "topping",
        label: "Toppings",
        type: "multi",
        choices: [
          { id: "berries", label: "Macerated berries", price: 2 },
          { id: "bacon", label: "Smoked streaky bacon", price: 3 },
          { id: "banana", label: "Caramelised banana", price: 2 },
        ],
      },
    ],
  },
  {
    id: "avocado-toast",
    category: "breakfast",
    name: "Avocado & Citrus Toast",
    description: "Sourdough, smashed avocado, blood orange, pickled shallot, toasted seeds.",
    price: 10,
    image: img("avocado-toast"),
    tags: ["vg"],
    options: [
      {
        id: "egg",
        label: "Add",
        type: "multi",
        choices: [
          { id: "poached", label: "Two poached eggs", price: 2.5 },
          { id: "salmon", label: "Beetroot-cured salmon", price: 4 },
        ],
      },
    ],
  },
  {
    id: "smoothie-bowl",
    category: "breakfast",
    name: "Dragon Fruit Smoothie Bowl",
    description: "Pitaya, banana and coconut yoghurt with granola, kiwi and fresh berries.",
    price: 9.5,
    image: img("smoothie-bowl"),
    tags: ["vg", "gf"],
  },

  // Starters
  {
    id: "cheese-board",
    category: "starters",
    name: "Cheese & Charcuterie Board",
    description: "Three British cheeses, finocchiona, quince, walnuts, crackers. Made for two.",
    price: 22,
    image: img("cheese-board"),
    tags: ["signature"],
    popular: true,
  },
  {
    id: "ceviche",
    category: "starters",
    name: "Sea Bass Ceviche",
    description: "Tiger's milk, red onion, sweet potato, toasted corn and coriander.",
    price: 13.5,
    image: img("ceviche"),
    tags: ["gf", "spicy"],
  },
  {
    id: "pumpkin-soup",
    category: "starters",
    name: "Roast Butternut Soup",
    description: "Sage brown butter, pumpkin seed dukkah and warm sourdough.",
    price: 8.5,
    image: img("pumpkin-soup"),
    tags: ["v"],
  },
  {
    id: "greek-salad",
    category: "starters",
    name: "Heritage Greek Salad",
    description: "Tomatoes, cucumber, Kalamata olives, barrel-aged feta, oregano oil.",
    price: 11,
    image: img("greek-salad"),
    tags: ["v", "gf"],
  },
  {
    id: "grilled-salad",
    category: "starters",
    name: "Grilled Chicken Caesar",
    description: "Charred gem, smoked chicken thigh, anchovy dressing, parmesan crisp.",
    price: 12.5,
    image: img("grilled-salad"),
    tags: [],
  },

  // Mains
  {
    id: "seafood-paella",
    category: "mains",
    name: "Seafood Paella",
    description: "Bomba rice, saffron, prawns, mussels and squid, finished with a proper socarrat. For two.",
    price: 42,
    image: "./images/hero-paella.webp",
    tags: ["gf", "signature"],
    popular: true,
  },
  {
    id: "opu-fish",
    category: "mains",
    name: "Pan-roasted Opah",
    description: "Herb crust, crushed new potatoes, cucumber salad and lemon butter.",
    price: 26,
    image: img("opu-fish"),
    tags: ["gf"],
  },
  {
    id: "lamb-rack",
    category: "mains",
    name: "Herb-crusted Lamb Rack",
    description: "Cornish lamb, pommes purée, glazed heritage carrots, rosemary jus.",
    price: 34,
    image: img("lamb-rack"),
    tags: ["gf", "signature"],
    options: [
      {
        id: "cook",
        label: "How would you like it cooked?",
        type: "single",
        required: true,
        choices: [
          { id: "pink", label: "Pink (recommended)", price: 0 },
          { id: "medium", label: "Medium", price: 0 },
          { id: "well", label: "Well done", price: 0 },
        ],
      },
    ],
  },
  {
    id: "roast-veg",
    category: "mains",
    name: "Roasted Root Vegetables",
    description: "Honey-glazed roots, whipped tahini, salsa verde poured at the table.",
    price: 19,
    image: img("roast-veg"),
    tags: ["v", "gf"],
  },
  {
    id: "gratin",
    category: "mains",
    name: "Wild Mushroom Gratin",
    description: "Baked in a cast-iron dish with Gruyère, thyme and a crisp herb crumb.",
    price: 18.5,
    image: img("gratin"),
    tags: ["v"],
  },

  // Grill
  {
    id: "ribeye",
    category: "grill",
    name: "Dry-aged Ribeye 300g",
    description: "35-day aged Hereford beef, roasted shallot, bone-marrow butter.",
    price: 38,
    image: img("ribeye"),
    tags: ["gf", "signature"],
    popular: true,
    options: [doneness, grillSides],
  },
  {
    id: "sirloin",
    category: "grill",
    name: "Sliced Sirloin & Garden Veg",
    description: "Grass-fed sirloin with charred vegetables and chimichurri.",
    price: 31,
    image: "./images/hero-steak.webp",
    tags: ["gf"],
    options: [doneness, grillSides],
  },
  {
    id: "short-ribs",
    category: "grill",
    name: "Smoked Beef Short Ribs",
    description: "Twelve hours over oak, black-garlic glaze, pickled red cabbage.",
    price: 32,
    image: "./images/hero-ribs.webp",
    tags: ["gf"],
    options: [grillSides],
  },
  {
    id: "skewers",
    category: "grill",
    name: "Chicken Shish Skewers",
    description: "Yoghurt-marinated thigh, peppers and onion, herbed rice, toum.",
    price: 21,
    image: img("skewers"),
    tags: ["gf", "spicy"],
    options: [
      {
        id: "heat",
        label: "Heat level",
        type: "single",
        required: true,
        choices: [
          { id: "mild", label: "Mild", price: 0 },
          { id: "medium", label: "Medium", price: 0 },
          { id: "hot", label: "Hot", price: 0 },
        ],
      },
    ],
  },

  // Bowls
  {
    id: "lasagne",
    category: "bowls",
    name: "Lasagne al Forno",
    description: "Slow-cooked beef & pork ragù, béchamel, fresh pasta sheets, Parmigiano.",
    price: 19.5,
    image: img("lasagne"),
    tags: [],
    popular: true,
  },
  {
    id: "wagyu-ramen",
    category: "bowls",
    name: "Tokusen Wagyu Ramen",
    description: "Rich tonkotsu broth, A5 wagyu slices, ajitama egg, nori, spring onion.",
    price: 24,
    image: img("wagyu-ramen"),
    tags: ["spicy"],
    options: [
      {
        id: "spice",
        label: "Spice",
        type: "single",
        required: true,
        choices: [
          { id: "none", label: "No chilli", price: 0 },
          { id: "some", label: "Chilli oil", price: 0 },
          { id: "lots", label: "Extra hot", price: 0 },
        ],
      },
      {
        id: "extras",
        label: "Extras",
        type: "multi",
        choices: [
          { id: "egg", label: "Extra ajitama egg", price: 1.5 },
          { id: "noodles", label: "Extra noodles", price: 2.5 },
        ],
      },
    ],
  },
  {
    id: "feast",
    category: "bowls",
    name: "Sunday Feast for Four",
    description: "Roast chicken, seasonal sides, salads and sauces to share. Sundays only, order by noon.",
    price: 89,
    image: "./images/feast-top.webp",
    tags: ["signature"],
  },

  // Desserts
  {
    id: "mango-cake",
    category: "desserts",
    name: "Mango Passion Entremet",
    description: "Mango mousse, passion fruit curd, coconut dacquoise, edible flowers.",
    price: 9.5,
    image: img("mango-cake"),
    tags: ["v", "gf"],
    popular: true,
  },
  {
    id: "basque-cheesecake",
    category: "desserts",
    name: "Burnt Basque Cheesecake",
    description: "Caramelised top, impossibly soft centre, sherry-soaked raisins.",
    price: 8.5,
    tags: ["v", "gf"],
  },
  {
    id: "affogato",
    category: "desserts",
    name: "Affogato",
    description: "Vanilla gelato drowned in a double espresso. Add amaretto for £3.",
    price: 6,
    tags: ["v", "gf"],
  },

  // Drinks
  {
    id: "old-fashioned",
    category: "drinks",
    name: "Smoked Old Fashioned",
    description: "Bourbon, demerara, orange bitters, smoked at the bar.",
    price: 13,
    image: img("old-fashioned"),
    tags: ["vg", "gf"],
    popular: true,
  },
  {
    id: "spritz",
    category: "drinks",
    name: "Blood Orange Spritz",
    description: "Aperol, blood orange, prosecco, soda.",
    price: 11,
    tags: ["vg", "gf"],
  },
  {
    id: "garden-tonic",
    category: "drinks",
    name: "Garden Tonic (0%)",
    description: "Seedlip Garden, cucumber, elderflower tonic.",
    price: 7.5,
    tags: ["vg", "gf"],
  },
  {
    id: "lemonade",
    category: "drinks",
    name: "House Lemonade",
    description: "Pressed lemons, mint, sparkling water.",
    price: 4.5,
    tags: ["vg", "gf"],
  },

  // Wine
  {
    id: "albarino",
    category: "wine",
    name: "Albariño, Rías Baixas 2023",
    description: "Saline and bright, white peach and lime. Lovely with the ceviche.",
    price: 9,
    tags: ["vg", "gf"],
    options: [
      {
        id: "size",
        label: "Size",
        type: "single",
        required: true,
        choices: [
          { id: "glass", label: "175ml glass", price: 0 },
          { id: "carafe", label: "500ml carafe", price: 15 },
          { id: "bottle", label: "Bottle", price: 25 },
        ],
      },
    ],
  },
  {
    id: "rioja",
    category: "wine",
    name: "Rioja Reserva 2018",
    description: "Cherry, vanilla and leather. Made for the ribeye.",
    price: 11,
    tags: ["vg", "gf"],
    options: [
      {
        id: "size",
        label: "Size",
        type: "single",
        required: true,
        choices: [
          { id: "glass", label: "175ml glass", price: 0 },
          { id: "carafe", label: "500ml carafe", price: 18 },
          { id: "bottle", label: "Bottle", price: 31 },
        ],
      },
    ],
  },
  {
    id: "english-sparkling",
    category: "wine",
    name: "English Sparkling, Sussex NV",
    description: "Fine bubbles, green apple and brioche. Our toast of choice.",
    price: 12,
    tags: ["vg", "gf"],
    options: [
      {
        id: "size",
        label: "Size",
        type: "single",
        required: true,
        choices: [
          { id: "glass", label: "125ml glass", price: 0 },
          { id: "bottle", label: "Bottle", price: 46 },
        ],
      },
    ],
  },
];

export const findDish = (id) => menu.find((d) => d.id === id);
