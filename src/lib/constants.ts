export const PIZZA_CATEGORIES = [
  "Classic Pizzas",
  "Vegetarian Pizzas",
  "Meat Lovers",
  "Specialty / Gourmet Pizzas",
  "Sides & Appetizers",
  "Beverages & Desserts",
] as const;

export const CATEGORY_DETAILS: Array<{
  name: (typeof PIZZA_CATEGORIES)[number];
  tagline: string;
  image: string;
}> = [
  {
    name: "Classic Pizzas",
    tagline: "San Marzano & timeless crusts",
    image:
      "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Vegetarian Pizzas",
    tagline: "Garden-fresh roasted toppings",
    image:
      "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Meat Lovers",
    tagline: "Smoky cuts & hot honey glaze",
    image:
      "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Specialty / Gourmet Pizzas",
    tagline: "Truffle, burrata & chef pies",
    image:
      "https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Sides & Appetizers",
    tagline: "Garlic knots, dips & warm bites",
    image:
      "https://images.unsplash.com/photo-1541745537411-b8046dc6d66c?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Beverages & Desserts",
    tagline: "Tiramisu & sparkling sodas",
    image:
      "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80",
  },
];

export const FALLBACK_PIZZA_IMAGE = "/images/showcase-pizzas.jpg";

export const TESTIMONIALS = [
  {
    name: "Tanvir Ahmed",
    role: "Food Blogger · Dhaka",
    quote:
      "Ordering from Bella Napoli through PizzaHub was effortless. The sourdough crust arrived blistered, crisp, and piping hot right on schedule.",
    rating: 5,
  },
  {
    name: "Farhana Karim",
    role: "Verified Customer",
    quote:
      "I love seeing real-time order updates and filtering by neighborhood. The Truffle Mushroom pie is officially our Friday night ritual.",
    rating: 5,
  },
  {
    name: "Marco Rossi",
    role: "Owner · Bella Napoli Wood-Fired",
    quote:
      "Upgrading to Premium gave our restaurant instant homepage visibility and unlimited seasonal pizzas. Orders doubled in our very first month.",
    rating: 5,
  },
];

export const FREE_ACTIVE_ITEM_LIMIT = 3;
