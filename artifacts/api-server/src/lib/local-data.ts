import type {
  Booking,
  MenuItem,
  Order,
  Truck,
} from "@workspace/db";

const now = new Date("2026-07-07T00:00:00.000Z");

export const localTrucks: Truck[] = [
  {
    id: 1,
    name: "Taco Nova",
    cuisine: "Mexican",
    description: "Street tacos, smoky salsas, and fast lunch combos.",
    rating: 4.9,
    reviewCount: 328,
    isOpen: true,
    location: "Downtown Plaza",
    imageUrl: "/images/taco-truck.png",
    tags: ["tacos", "spicy", "quick"],
    priceRange: "$$",
    createdAt: now,
  },
  {
    id: 2,
    name: "Ramen Rover",
    cuisine: "Japanese",
    description: "Rich ramen bowls, crispy gyoza, and cold noodle specials.",
    rating: 4.8,
    reviewCount: 214,
    isOpen: true,
    location: "Market Street",
    imageUrl: "/images/ramen-truck.png",
    tags: ["ramen", "comfort food", "noodles"],
    priceRange: "$$",
    createdAt: now,
  },
  {
    id: 3,
    name: "BBQ Signal",
    cuisine: "BBQ",
    description: "Slow-smoked brisket, pulled pork, and loaded sides.",
    rating: 4.7,
    reviewCount: 189,
    isOpen: true,
    location: "Riverside Park",
    imageUrl: "/images/bbq-truck.png",
    tags: ["smoked", "brisket", "hearty"],
    priceRange: "$$$",
    createdAt: now,
  },
  {
    id: 4,
    name: "Sushi Sprint",
    cuisine: "Japanese",
    description: "Fresh rolls, poke bowls, and grab-and-go bento boxes.",
    rating: 4.6,
    reviewCount: 156,
    isOpen: false,
    location: "Tech Campus",
    imageUrl: "/images/sushi-truck.png",
    tags: ["sushi", "fresh", "healthy"],
    priceRange: "$$$",
    createdAt: now,
  },
];

export const localMenuItems: MenuItem[] = [
  {
    id: 1,
    truckId: 1,
    name: "Birria Tacos",
    description: "Three crispy beef tacos with consommé, onions, and cilantro.",
    price: 12.5,
    category: "Tacos",
    imageUrl: "/images/taco-truck.png",
    dietary: [],
    isPopular: true,
    isSpicy: true,
    createdAt: now,
  },
  {
    id: 2,
    truckId: 1,
    name: "Veggie Street Bowl",
    description: "Rice, black beans, fajita vegetables, salsa verde, and crema.",
    price: 10.75,
    category: "Bowls",
    imageUrl: "/images/taco-truck.png",
    dietary: ["vegetarian"],
    isPopular: false,
    isSpicy: false,
    createdAt: now,
  },
  {
    id: 3,
    truckId: 2,
    name: "Tonkotsu Ramen",
    description: "Pork broth, noodles, chashu, egg, scallions, and black garlic oil.",
    price: 14.25,
    category: "Ramen",
    imageUrl: "/images/ramen-truck.png",
    dietary: [],
    isPopular: true,
    isSpicy: false,
    createdAt: now,
  },
  {
    id: 4,
    truckId: 2,
    name: "Spicy Miso Ramen",
    description: "Miso broth, chili paste, corn, bamboo shoots, and soft egg.",
    price: 13.95,
    category: "Ramen",
    imageUrl: "/images/ramen-truck.png",
    dietary: [],
    isPopular: true,
    isSpicy: true,
    createdAt: now,
  },
  {
    id: 5,
    truckId: 3,
    name: "Brisket Plate",
    description: "Smoked brisket with slaw, pickles, and mac and cheese.",
    price: 16.5,
    category: "BBQ Plates",
    imageUrl: "/images/bbq-truck.png",
    dietary: [],
    isPopular: true,
    isSpicy: false,
    createdAt: now,
  },
  {
    id: 6,
    truckId: 4,
    name: "Salmon Poke Bowl",
    description: "Salmon, rice, edamame, cucumber, avocado, and sesame soy.",
    price: 15.25,
    category: "Bowls",
    imageUrl: "/images/sushi-truck.png",
    dietary: ["gluten-free"],
    isPopular: false,
    isSpicy: false,
    createdAt: now,
  },
];

export const localOrders: Order[] = [];
export const localBookings: Booking[] = [];

export function filterLocalTrucks(filters: {
  search?: string;
  cuisine?: string;
  isOpen?: boolean;
}): Truck[] {
  const search = filters.search?.trim().toLowerCase();
  const cuisine = filters.cuisine?.trim().toLowerCase();

  return localTrucks
    .filter((truck) => {
      if (typeof filters.isOpen === "boolean" && truck.isOpen !== filters.isOpen) {
        return false;
      }

      if (cuisine && !truck.cuisine.toLowerCase().includes(cuisine)) {
        return false;
      }

      if (
        search &&
        ![truck.name, truck.cuisine, truck.description, ...truck.tags]
          .some((value) => value.toLowerCase().includes(search))
      ) {
        return false;
      }

      return true;
    })
    .sort((left, right) => right.rating - left.rating);
}

export function searchLocalMenu(query: string) {
  const normalized = query.trim().toLowerCase();

  return localMenuItems
    .filter((item) =>
      [item.name, item.description, item.category, ...item.dietary]
        .some((value) => value.toLowerCase().includes(normalized)),
    )
    .slice(0, 20)
    .map((item) => {
      const truck = localTrucks.find((candidate) => candidate.id === item.truckId);

      return {
        item,
        truckName: truck?.name ?? "Unknown",
        truckId: item.truckId,
        relevanceScore: 1,
      };
    });
}
