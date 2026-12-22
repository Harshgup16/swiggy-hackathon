import type {
  AppState,
  DropOrder,
  DropSlot,
  HostelBlock,
  Kitchen,
} from "./types.ts";
import { DEFAULT_ASSUMPTIONS } from "./pricing.ts";

export const INSPIRATION_CATEGORIES = [
  {
    id: "biryani",
    label: "Biryani",
    query: "biryani",
    imageUrl:
      "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=320&q=80",
  },
  {
    id: "rolls",
    label: "Rolls",
    query: "rolls",
    imageUrl:
      "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=320&q=80",
  },
  {
    id: "pizza",
    label: "Pizza",
    query: "pizza",
    imageUrl:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=320&q=80",
  },
  {
    id: "momos",
    label: "Momos",
    query: "momos",
    imageUrl:
      "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=320&q=80",
  },
  {
    id: "burger",
    label: "Burger",
    query: "burger",
    imageUrl:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=320&q=80",
  },
  {
    id: "chai",
    label: "Chai & Maggi",
    query: "maggi",
    imageUrl:
      "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=320&q=80",
  },
  {
    id: "chinese",
    label: "Bowls",
    query: "chinese",
    imageUrl:
      "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=320&q=80",
  },
  {
    id: "desserts",
    label: "Shakes",
    query: "shake",
    imageUrl:
      "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=320&q=80",
  },
];

export const SEED_BLOCKS: HostelBlock[] = [
  {
    id: "block-a",
    name: "Block A — Malviya Wing",
    wing: "A",
    gateName: "Block A Main Gate",
    campus: "Jaipur Residential Campus",
    activeInPilot: true,
    lat: 26.8639,
    lng: 75.8108,
  },
  {
    id: "block-b",
    name: "Block B — Amber Wing",
    wing: "B",
    gateName: "Block B East Gate",
    campus: "Jaipur Residential Campus",
    activeInPilot: false,
    lat: 26.8651,
    lng: 75.8124,
  },
  {
    id: "block-c",
    name: "Block C — Aravalli Wing",
    wing: "C",
    gateName: "Block C South Gate",
    campus: "Jaipur Residential Campus",
    activeInPilot: false,
    lat: 26.8622,
    lng: 75.8091,
  },
];

export const SEED_KITCHENS: Kitchen[] = [
  {
    id: "kitchen-biryani-club",
    name: "Hostel Biryani Club",
    cuisines: ["Hyderabadi Biryani", "Kebabs", "North Indian"],
    avgRating: 4.4,
    totalRatings: "2.8K",
    costForTwo: "₹350 for two",
    areaName: "Malviya Nagar, Jaipur",
    distanceKm: 1.9,
    deliveryTimeMinutes: 24,
    deliveryTimeRange: "20–25 min",
    offerTag: "Drop fee ₹0 at 6 joiners",
    availabilityStatus: "OPEN",
    imageUrl:
      "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?auto=format&fit=crop&w=900&q=80",
    accentColor: "#FC8019",
    logoInitials: "HB",
    source: "simulated",
    menu: [
      {
        id: "hb-1",
        name: "Hyderabadi Chicken Dum Biryani",
        category: "Biryani Bowls",
        description: "Single-serve fragrant basmati rice slow-cooked with spiced chicken & mint raita.",
        price: 180,
        isVeg: false,
        isBestseller: true,
        rating: 4.5,
        inStock: true,
        imageUrl:
          "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=400&q=80",
        variantFormat: "variations",
        variants: [
          { id: "v-reg", groupId: "portion", name: "Solo Bowl (450g)", priceDelta: 0 },
          { id: "v-jumbo", groupId: "portion", name: "Jumbo Bowl (650g)", priceDelta: 70 },
        ],
        addons: [
          { id: "a-raita", groupId: "extras", name: "Extra Burhani Raita", price: 25 },
          { id: "a-egg", groupId: "extras", name: "Boiled Masala Egg", price: 20 },
          { id: "a-salan", groupId: "extras", name: "Mirchi Ka Salan", price: 20 },
        ],
      },
      {
        id: "hb-2",
        name: "Smoked Paneer Tikka Biryani",
        category: "Biryani Bowls",
        description: "Chargrilled malai paneer cubes layered with saffron rice and crispy onions.",
        price: 175,
        isVeg: true,
        isBestseller: true,
        rating: 4.4,
        inStock: true,
        imageUrl:
          "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=400&q=80",
        variantFormat: "variations",
        variants: [
          { id: "v-reg-p", groupId: "portion", name: "Solo Bowl (450g)", priceDelta: 0 },
          { id: "v-jumbo-p", groupId: "portion", name: "Jumbo Bowl (650g)", priceDelta: 65 },
        ],
        addons: [
          { id: "a-raita-p", groupId: "extras", name: "Extra Mint Raita", price: 25 },
          { id: "a-gulab", groupId: "extras", name: "Gulab Jamun (2 pcs)", price: 45 },
        ],
      },
      {
        id: "hb-3",
        name: "Masala Egg Biryani",
        category: "Biryani Bowls",
        description: "Two roasted eggs nestled in aromatic hostel-favourite spicy dum rice.",
        price: 155,
        isVeg: false,
        rating: 4.2,
        inStock: true,
        imageUrl:
          "https://images.unsplash.com/photo-1642821373181-696a54913e93?auto=format&fit=crop&w=400&q=80",
        addons: [
          { id: "a-raita-e", groupId: "extras", name: "Extra Mint Raita", price: 25 },
        ],
      },
      {
        id: "hb-4",
        name: "Double Chicken Seekh Roll",
        category: "Late-Night Wraps",
        description: "Flaky roomali roti wrapped around charcoal seekh kebabs & pickled onions.",
        price: 165,
        isVeg: false,
        rating: 4.3,
        inStock: true,
        imageUrl:
          "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=400&q=80",
      },
      {
        id: "hb-5",
        name: "Cold Coffee Bottle (250ml)",
        category: "Beverages",
        description: "Thick hostel-style chilled coffee with roasted espresso foam.",
        price: 90,
        isVeg: true,
        rating: 4.6,
        inStock: true,
        imageUrl:
          "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=400&q=80",
      },
      {
        id: "hb-6",
        name: "Masala Thums Up Fizz",
        category: "Beverages",
        description: "Chilled cola with roasted cumin, lime and rock salt.",
        price: 60,
        isVeg: true,
        rating: 4.4,
        inStock: true,
        imageUrl:
          "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=400&q=80",
      },
    ],
  },
  {
    id: "kitchen-midnight-rolls",
    name: "Midnight Kathi Roll Co.",
    cuisines: ["Rolls", "Momos", "Fast Food"],
    avgRating: 4.2,
    totalRatings: "1.9K",
    costForTwo: "₹300 for two",
    areaName: "Gaurav Tower, Jaipur",
    distanceKm: 2.3,
    deliveryTimeMinutes: 22,
    deliveryTimeRange: "18–23 min",
    offerTag: "Batch Cap: 10 orders",
    availabilityStatus: "OPEN",
    imageUrl:
      "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=900&q=80",
    accentColor: "#E23744",
    logoInitials: "MR",
    source: "simulated",
    menu: [
      {
        id: "mr-1",
        name: "Paneer Bhurji Kathi Roll",
        category: "Kathi Rolls",
        description: "Spiced crumbled paneer, laccha onion & green chutney in crisp paratha.",
        price: 150,
        isVeg: true,
        isBestseller: true,
        rating: 4.3,
        inStock: true,
        imageUrl:
          "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=400&q=80",
        addons: [{ id: "mr-a1", groupId: "extras", name: "Cheese Melt", price: 30 }],
      },
      {
        id: "mr-2",
        name: "Tandoori Kurkure Momos (6 pcs)",
        category: "Momos",
        description: "Crunchy outer shell served with fiery red garlic chutney & mayo.",
        price: 140,
        isVeg: true,
        isBestseller: true,
        rating: 4.5,
        inStock: true,
        imageUrl:
          "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=400&q=80",
      },
      {
        id: "mr-3",
        name: "Double Egg Chicken Roll",
        category: "Kathi Rolls",
        description: "Kolkata-style crispy paratha stuffed with smoky chicken tikka & egg.",
        price: 185,
        isVeg: false,
        rating: 4.4,
        inStock: true,
        imageUrl:
          "https://images.unsplash.com/photo-1551782450-17144efb9c50?auto=format&fit=crop&w=400&q=80",
      },
    ],
  },
  {
    id: "kitchen-slice-shake",
    name: "Crust & Shake House",
    cuisines: ["Pizza", "Burgers", "Shakes"],
    avgRating: 4.3,
    totalRatings: "3.4K",
    costForTwo: "₹400 for two",
    areaName: "JLN Marg, Jaipur",
    distanceKm: 2.6,
    deliveryTimeMinutes: 26,
    deliveryTimeRange: "22–28 min",
    offerTag: "Popular at 11:30 PM",
    availabilityStatus: "OPEN",
    imageUrl:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=80",
    accentColor: "#111827",
    logoInitials: "CS",
    source: "simulated",
    menu: [
      {
        id: "cs-1",
        name: "Farmhouse Personal Pizza (7 in)",
        category: "Pizzas",
        description: "Crisp hand-tossed crust topped with charred capsicum, onion & mozzarella.",
        price: 199,
        isVeg: true,
        isBestseller: true,
        rating: 4.4,
        inStock: true,
        imageUrl:
          "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=400&q=80",
      },
      {
        id: "cs-2",
        name: "Peri Peri Crispy Burger + Fries",
        category: "Combos",
        description: "Spicy crunch burger combo sealed hot for hostel gate handover.",
        price: 179,
        isVeg: true,
        rating: 4.2,
        inStock: true,
        imageUrl:
          "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80",
      },
      {
        id: "cs-3",
        name: "Belgian Chocolate Shake",
        category: "Shakes",
        description: "Rich chilled chocolate shake in spill-proof sealed bottle.",
        price: 135,
        isVeg: true,
        rating: 4.5,
        inStock: true,
        imageUrl:
          "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=400&q=80",
      },
    ],
  },
];

export const PRESET_NEIGHBOURS: Array<{
  alias: string;
  room: string;
  itemName: string;
  itemId: string;
  price: number;
  isVeg: boolean;
  isIncremental: boolean;
}> = [
  { alias: "Aarav M.", room: "Rm 104", itemName: "Hyderabadi Chicken Dum Biryani", itemId: "hb-1", price: 180, isVeg: false, isIncremental: false },
  { alias: "Priya S.", room: "Rm 218", itemName: "Smoked Paneer Tikka Biryani", itemId: "hb-2", price: 175, isVeg: true, isIncremental: true },
  { alias: "Rohan K.", room: "Rm 309", itemName: "Double Chicken Seekh Roll", itemId: "hb-4", price: 165, isVeg: false, isIncremental: false },
  { alias: "Ananya T.", room: "Rm 412", itemName: "Smoked Paneer Tikka Biryani", itemId: "hb-2", price: 175, isVeg: true, isIncremental: true },
  { alias: "Kabir J.", room: "Rm 116", itemName: "Masala Egg Biryani", itemId: "hb-3", price: 155, isVeg: false, isIncremental: true },
  { alias: "Meera R.", room: "Rm 205", itemName: "Hyderabadi Chicken Dum Biryani", itemId: "hb-1", price: 180, isVeg: false, isIncremental: false },
  { alias: "Dev P.", room: "Rm 321", itemName: "Cold Coffee Bottle (250ml)", itemId: "hb-5", price: 90, isVeg: true, isIncremental: true },
  { alias: "Isha G.", room: "Rm 407", itemName: "Smoked Paneer Tikka Biryani", itemId: "hb-2", price: 175, isVeg: true, isIncremental: true },
];

export function makeNeighbourOrder(
  dropId: string,
  index: number,
  bagCodePrefix = "A-1030"
): DropOrder {
  const preset = PRESET_NEIGHBOURS[(index - 1) % PRESET_NEIGHBOURS.length];
  const taxes = Math.round(preset.price * 0.05);
  return {
    id: `ord-${dropId}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    dropId,
    studentAlias: preset.alias,
    roomLabel: preset.room,
    isCurrentUser: false,
    items: [
      {
        menuItemId: preset.itemId,
        name: preset.itemName,
        quantity: 1,
        unitPrice: preset.price,
        isVeg: preset.isVeg,
        lineTotal: preset.price,
      },
    ],
    itemTotal: preset.price,
    taxes,
    maxDeliveryFee: 40,
    finalDeliveryFee: 40,
    refundAmount: 0,
    bagCode: `${bagCodePrefix}-${String(index).padStart(2, "0")}`,
    pickupPin: String(4100 + index * 37),
    paymentMethod: index % 2 === 0 ? "UPI" : "SwiggyPay",
    paymentStatus: "AUTHORIZED",
    choiceAtCutoff: "UNDECIDED",
    bagSealed: false,
    handedOver: false,
    isIncremental: preset.isIncremental,
    placedAt: new Date(Date.now() - (10 - Math.min(index, 9)) * 60_000).toISOString(),
    source: "simulated",
  };
}

export function createInitialState(): AppState {
  const primaryKitchen = SEED_KITCHENS[0];
  const secondKitchen = SEED_KITCHENS[1];
  const thirdKitchen = SEED_KITCHENS[2];
  const primaryDropId = "drop-block-a-1030";
  const now = new Date().toISOString();

  const initialOrders: DropOrder[] = [
    makeNeighbourOrder(primaryDropId, 1, "A-1030"),
    makeNeighbourOrder(primaryDropId, 2, "A-1030"),
  ];

  const drops: DropSlot[] = [
    {
      id: primaryDropId,
      hostelBlockId: "block-a",
      hostelBlockName: "Block A — Malviya Wing",
      gateName: "Block A Main Gate",
      label: "10:30 PM Drop",
      deliveryTimeLabel: "10:30 PM",
      cutoffTimeLabel: "10:15 PM",
      cutoffTimestamp: Date.now() + 14 * 60 * 1000,
      kitchenId: primaryKitchen.id,
      kitchenName: primaryKitchen.name,
      kitchenArea: primaryKitchen.areaName,
      kitchenRating: primaryKitchen.avgRating,
      kitchenImageUrl: primaryKitchen.imageUrl,
      kitchenCuisines: primaryKitchen.cuisines,
      midThreshold: 4,
      freeThreshold: 6,
      capacityCap: 10,
      status: "OPEN",
      kitchenLateWarning: false,
      kitchenLateMinutes: 0,
      orders: initialOrders,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "drop-block-a-1130",
      hostelBlockId: "block-a",
      hostelBlockName: "Block A — Malviya Wing",
      gateName: "Block A Main Gate",
      label: "11:30 PM Drop",
      deliveryTimeLabel: "11:30 PM",
      cutoffTimeLabel: "11:15 PM",
      cutoffTimestamp: Date.now() + 74 * 60 * 1000,
      kitchenId: secondKitchen.id,
      kitchenName: secondKitchen.name,
      kitchenArea: secondKitchen.areaName,
      kitchenRating: secondKitchen.avgRating,
      kitchenImageUrl: secondKitchen.imageUrl,
      kitchenCuisines: secondKitchen.cuisines,
      midThreshold: 4,
      freeThreshold: 6,
      capacityCap: 10,
      status: "OPEN",
      kitchenLateWarning: false,
      kitchenLateMinutes: 0,
      orders: [makeNeighbourOrder("drop-block-a-1130", 3, "A-1130")],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "drop-block-b-1030",
      hostelBlockId: "block-b",
      hostelBlockName: "Block B — Amber Wing",
      gateName: "Block B East Gate",
      label: "10:30 PM Drop",
      deliveryTimeLabel: "10:30 PM",
      cutoffTimeLabel: "10:15 PM",
      cutoffTimestamp: Date.now() + 14 * 60 * 1000,
      kitchenId: thirdKitchen.id,
      kitchenName: thirdKitchen.name,
      kitchenArea: thirdKitchen.areaName,
      kitchenRating: thirdKitchen.avgRating,
      kitchenImageUrl: thirdKitchen.imageUrl,
      kitchenCuisines: thirdKitchen.cuisines,
      midThreshold: 4,
      freeThreshold: 6,
      capacityCap: 8,
      status: "OPEN",
      kitchenLateWarning: false,
      kitchenLateMinutes: 0,
      orders: [
        makeNeighbourOrder("drop-block-b-1030", 4, "B-1030"),
        makeNeighbourOrder("drop-block-b-1030", 5, "B-1030"),
        makeNeighbourOrder("drop-block-b-1030", 6, "B-1030"),
        makeNeighbourOrder("drop-block-b-1030", 7, "B-1030"),
      ],
      createdAt: now,
      updatedAt: now,
    },
  ];

  return {
    dataMode: "demo",
    blocks: SEED_BLOCKS,
    kitchens: SEED_KITCHENS,
    drops,
    assumptions: DEFAULT_ASSUMPTIONS,
    pilot: {
      subsidyCeiling: 20000,
      subsidySpent: 2840,
      totalOrdersSimulated: 71,
      dropsCompleted: 14,
      dropsReached4Plus: 10,
      onTimeDeliveries: 13,
      incrementalOrders: 24,
      repeatJoins: 31,
      refundedOrders: 4,
      avgIncrementalContributionPerDrop: 142,
      pilotPhase: "Weeks 1-2",
    },
    activeFreeTierTest: 6,
  };
}

