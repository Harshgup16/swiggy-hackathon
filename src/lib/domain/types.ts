export type DataMode = "demo" | "mcp-read" | "mcp-hybrid";

export type DropStatus =
  | "OPEN"
  | "CUTOFF_PENDING"
  | "CANCELLED_LOW_FILL"
  | "LOCKED_FOR_PREP"
  | "PREPARING"
  | "READY_FOR_PICKUP"
  | "OUT_FOR_DELIVERY"
  | "AT_GATE"
  | "COMPLETED";

export type PaymentStatus =
  | "AUTHORIZED"
  | "SETTLED"
  | "PARTIALLY_REFUNDED"
  | "REFUNDED";

export type CutoffChoice = "UNDECIDED" | "KEEP_AT_40" | "REFUND";

export interface MenuVariantOption {
  id: string;
  groupId: string;
  name: string;
  priceDelta: number;
}

export interface MenuAddonOption {
  id: string;
  groupId: string;
  name: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  isVeg: boolean;
  isBestseller?: boolean;
  rating?: number;
  inStock: boolean;
  imageUrl: string;
  variantFormat?: "variations" | "variantsV2";
  variants?: MenuVariantOption[];
  addons?: MenuAddonOption[];
}

export interface Kitchen {
  id: string;
  name: string;
  cuisines: string[];
  avgRating: number;
  totalRatings: string;
  costForTwo: string;
  areaName: string;
  distanceKm: number;
  deliveryTimeMinutes: number;
  deliveryTimeRange: string;
  vegOnly?: boolean;
  offerTag?: string;
  availabilityStatus: "OPEN" | "CLOSED" | "UNAVAILABLE";
  imageUrl: string;
  accentColor: string;
  logoInitials: string;
  menu: MenuItem[];
  source: "simulated" | "swiggy-mcp";
}

export interface CartSelectionItem {
  menuItemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  isVeg: boolean;
  variantName?: string;
  addonNames?: string[];
  lineTotal: number;
}

export interface DropOrder {
  id: string;
  dropId: string;
  studentSessionId?: string;
  studentAlias: string;
  roomLabel: string;
  isCurrentUser?: boolean;
  items: CartSelectionItem[];
  itemTotal: number;
  taxes: number;
  maxDeliveryFee: number;
  finalDeliveryFee: number;
  refundAmount: number;
  bagCode: string;
  pickupPin: string;
  paymentMethod: "UPI" | "SwiggyPay" | "Cash";
  paymentStatus: PaymentStatus;
  choiceAtCutoff: CutoffChoice;
  bagSealed: boolean;
  handedOver: boolean;
  isIncremental: boolean;
  placedAt: string;
  source: "simulated" | "swiggy-mcp";
}

export interface HostelBlock {
  id: string;
  name: string;
  wing: string;
  gateName: string;
  campus: string;
  activeInPilot: boolean;
  lat: number;
  lng: number;
}

export interface UnitEconomicsAssumptions {
  aov: number;
  commissionRate: number;
  soloFee: number;
  midTierFee: number;
  freeTierFee: number;
  soloRiderCost: number;
  dropOf4RiderCost: number;
  dropOf6RiderCost: number;
  dropOf8RiderCost: number;
}

export interface DropSlot {
  id: string;
  hostelBlockId: string;
  hostelBlockName: string;
  gateName: string;
  label: string;
  deliveryTimeLabel: string;
  cutoffTimeLabel: string;
  cutoffTimestamp: number;
  kitchenId: string;
  kitchenName: string;
  kitchenArea: string;
  kitchenRating: number;
  kitchenImageUrl: string;
  kitchenCuisines: string[];
  midThreshold: number;
  freeThreshold: number;
  capacityCap: number;
  status: DropStatus;
  kitchenLateWarning: boolean;
  kitchenLateMinutes: number;
  orders: DropOrder[];
  createdAt: string;
  updatedAt: string;
}

export interface PilotMetrics {
  subsidyCeiling: number;
  subsidySpent: number;
  totalOrdersSimulated: number;
  dropsCompleted: number;
  dropsReached4Plus: number;
  onTimeDeliveries: number;
  incrementalOrders: number;
  repeatJoins: number;
  refundedOrders: number;
  avgIncrementalContributionPerDrop: number;
  pilotPhase: "Weeks 1-2" | "Weeks 3-6" | "Scale";
}

export interface AppState {
  dataMode: DataMode;
  blocks: HostelBlock[];
  kitchens: Kitchen[];
  drops: DropSlot[];
  assumptions: UnitEconomicsAssumptions;
  pilot: PilotMetrics;
  activeFreeTierTest: 6 | 8;
}

