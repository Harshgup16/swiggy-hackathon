import fs from "node:fs";
import path from "node:path";
import { EventEmitter } from "node:events";
import type {
  AppState,
  CartSelectionItem,
  CutoffChoice,
  DataMode,
  DropOrder,
  DropSlot,
  DropStatus,
} from "../domain/types.ts";
import {
  createInitialState,
  makeNeighbourOrder,
} from "../domain/seed.ts";
import {
  BUILDERS_CLUB_CART_CAP,
  TAX_RATE,
  computeLiveDropEconomics,
  getActiveJoinerCount,
} from "../domain/pricing.ts";
import {
  generateBagCode,
  resolveOrderCutoffChoice,
  transitionDropStatus,
  triggerCutoff,
} from "../domain/state-machine.ts";

const DATA_DIR = path.join(process.cwd(), "data");
const STATE_FILE = path.join(DATA_DIR, "swiggy-squad-state.json");

const globalForStore = globalThis as typeof globalThis & {
  __swiggySquadState?: AppState;
  __swiggySquadEmitter?: EventEmitter;
};

export function getEmitter(): EventEmitter {
  if (!globalForStore.__swiggySquadEmitter) {
    globalForStore.__swiggySquadEmitter = new EventEmitter();
    globalForStore.__swiggySquadEmitter.setMaxListeners(100);
  }
  return globalForStore.__swiggySquadEmitter;
}

function loadFromDisk(): AppState | null {
  try {
    if (!fs.existsSync(STATE_FILE)) return null;
    const raw = fs.readFileSync(STATE_FILE, "utf-8");
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || !Array.isArray(parsed.drops)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveToDisk(state: AppState) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), "utf-8");
  } catch {
    // Non-fatal in read-only environments
  }
}

export function getState(): AppState {
  if (!globalForStore.__swiggySquadState) {
    globalForStore.__swiggySquadState = loadFromDisk() ?? createInitialState();
    const envMode = process.env.DATA_MODE as DataMode | undefined;
    if (envMode && ["demo", "mcp-read", "mcp-hybrid"].includes(envMode)) {
      globalForStore.__swiggySquadState.dataMode = envMode;
    }
  }
  return globalForStore.__swiggySquadState;
}

function commit(state: AppState, dropId?: string) {
  globalForStore.__swiggySquadState = state;
  saveToDisk(state);
  const emitter = getEmitter();
  emitter.emit("state", { dropId, timestamp: Date.now() });
  if (dropId) {
    emitter.emit(`drop:${dropId}`, { dropId, timestamp: Date.now() });
  }
}

export function getDropById(dropId: string): DropSlot | undefined {
  return getState().drops.find((d) => d.id === dropId);
}

export function joinDrop(params: {
  dropId: string;
  studentSessionId?: string;
  studentAlias: string;
  roomLabel: string;
  items: CartSelectionItem[];
  paymentMethod: "UPI" | "SwiggyPay" | "Cash";
  isCurrentUser?: boolean;
}): { drop: DropSlot; order: DropOrder } {
  const state = getState();
  const idx = state.drops.findIndex((d) => d.id === params.dropId);
  if (idx === -1) throw new Error("Drop not found");
  const drop = state.drops[idx];
  if (drop.status !== "OPEN") {
    throw new Error(`This drop is no longer open (${drop.status}).`);
  }
  const activeCount = getActiveJoinerCount(drop.orders);
  if (activeCount >= drop.capacityCap) {
    throw new Error(`Drop capacity reached (${drop.capacityCap} max orders).`);
  }
  const itemTotal = params.items.reduce((sum, item) => sum + item.lineTotal, 0);
  if (itemTotal <= 0) {
    throw new Error("Cart is empty.");
  }
  const taxes = Math.round(itemTotal * TAX_RATE);
  const maxDeliveryFee = 40;
  if (itemTotal + taxes + maxDeliveryFee > BUILDERS_CLUB_CART_CAP) {
    throw new Error(
      `Cart exceeds Swiggy Builders Club ₹${BUILDERS_CLUB_CART_CAP} cap. Please remove an item.`
    );
  }

  const block = state.blocks.find((b) => b.id === drop.hostelBlockId);
  const nextIndex = drop.orders.length + 1;
  const order: DropOrder = {
    id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    dropId: drop.id,
    studentSessionId: params.studentSessionId,
    studentAlias: params.studentAlias.trim() || "You",
    roomLabel: params.roomLabel.trim() || "Rm 214",
    isCurrentUser: params.isCurrentUser ?? false,
    items: params.items,
    itemTotal,
    taxes,
    maxDeliveryFee,
    finalDeliveryFee: maxDeliveryFee,
    refundAmount: 0,
    bagCode: generateBagCode(block?.wing ?? "A", drop.deliveryTimeLabel, nextIndex),
    pickupPin: String(1000 + Math.floor(Math.random() * 8999)),
    paymentMethod: params.paymentMethod,
    paymentStatus: "AUTHORIZED",
    choiceAtCutoff: "UNDECIDED",
    bagSealed: false,
    handedOver: false,
    isIncremental: true,
    placedAt: new Date().toISOString(),
    source: "simulated",
  };

  let updatedDrop: DropSlot = {
    ...drop,
    orders: [...drop.orders, order],
    updatedAt: new Date().toISOString(),
  };

  // Auto-lock when capacity cap is hit to protect kitchen prep time
  if (getActiveJoinerCount(updatedDrop.orders) >= updatedDrop.capacityCap) {
    updatedDrop = triggerCutoff(updatedDrop);
  }

  const drops = [...state.drops];
  drops[idx] = updatedDrop;
  commit({ ...state, drops }, updatedDrop.id);
  return { drop: updatedDrop, order };
}

export function triggerDropCutoff(dropId: string): DropSlot {
  const state = getState();
  const idx = state.drops.findIndex((d) => d.id === dropId);
  if (idx === -1) throw new Error("Drop not found");
  const updatedDrop = triggerCutoff(state.drops[idx]);
  const drops = [...state.drops];
  drops[idx] = updatedDrop;

  let pilot = { ...state.pilot };
  if (
    state.drops[idx].status === "OPEN" &&
    updatedDrop.status === "LOCKED_FOR_PREP"
  ) {
    const active = getActiveJoinerCount(updatedDrop.orders);
    const feeSubsidy = updatedDrop.orders.reduce((s, o) => s + o.refundAmount, 0);
    const econ = computeLiveDropEconomics(updatedDrop, state.assumptions);
    pilot = {
      ...pilot,
      subsidySpent: Math.min(pilot.subsidyCeiling, pilot.subsidySpent + feeSubsidy),
      totalOrdersSimulated: pilot.totalOrdersSimulated + active,
      dropsReached4Plus:
        active >= updatedDrop.midThreshold
          ? pilot.dropsReached4Plus + 1
          : pilot.dropsReached4Plus,
      avgIncrementalContributionPerDrop: econ.contribution,
    };
  }

  commit({ ...state, drops, pilot }, dropId);
  return updatedDrop;
}

export function submitCutoffChoice(
  dropId: string,
  orderId: string,
  choice: Exclude<CutoffChoice, "UNDECIDED">
): DropSlot {
  const state = getState();
  const idx = state.drops.findIndex((d) => d.id === dropId);
  if (idx === -1) throw new Error("Drop not found");
  const updatedDrop = resolveOrderCutoffChoice(state.drops[idx], orderId, choice);
  const drops = [...state.drops];
  drops[idx] = updatedDrop;

  const pilot =
    choice === "REFUND"
      ? { ...state.pilot, refundedOrders: state.pilot.refundedOrders + 1 }
      : state.pilot;

  commit({ ...state, drops, pilot }, dropId);
  return updatedDrop;
}

export function advanceDropStatus(
  dropId: string,
  status: DropStatus,
  options?: { sealAll?: boolean; handoverOrderId?: string }
): DropSlot {
  const state = getState();
  const idx = state.drops.findIndex((d) => d.id === dropId);
  if (idx === -1) throw new Error("Drop not found");
  let drop = state.drops[idx];

  if (options?.sealAll) {
    drop = {
      ...drop,
      orders: drop.orders.map((o) =>
        o.paymentStatus === "REFUNDED" ? o : { ...o, bagSealed: true }
      ),
    };
  }

  if (options?.handoverOrderId) {
    drop = {
      ...drop,
      orders: drop.orders.map((o) =>
        o.id === options.handoverOrderId ? { ...o, handedOver: true } : o
      ),
    };
  }

  if (drop.status !== status) {
    drop = transitionDropStatus(drop, status);
  } else {
    drop = { ...drop, updatedAt: new Date().toISOString() };
  }

  const drops = [...state.drops];
  drops[idx] = drop;

  let pilot = { ...state.pilot };
  if (status === "COMPLETED") {
    pilot = {
      ...pilot,
      dropsCompleted: pilot.dropsCompleted + 1,
      onTimeDeliveries: drop.kitchenLateWarning
        ? pilot.onTimeDeliveries
        : pilot.onTimeDeliveries + 1,
    };
  }

  commit({ ...state, drops, pilot }, dropId);
  return drop;
}

export function runDemoAction(action: {
  type:
    | "add_neighbours"
    | "set_joiners"
    | "fast_forward"
    | "toggle_late"
    | "reset_drop"
    | "reset_all"
    | "set_free_tier"
    | "set_capacity"
    | "set_mode"
    | "switch_kitchen";
  dropId?: string;
  count?: number;
  minutes?: number;
  freeTier?: 6 | 8;
  capacityCap?: number;
  mode?: DataMode;
  kitchenId?: string;
}): AppState {
  const state = getState();

  if (action.type === "reset_all") {
    const fresh = createInitialState();
    fresh.dataMode = state.dataMode;
    commit(fresh);
    return fresh;
  }

  if (action.type === "set_mode" && action.mode) {
    const next = { ...state, dataMode: action.mode };
    commit(next);
    return next;
  }

  if (action.type === "set_free_tier" && action.freeTier) {
    const drops = state.drops.map((d) => ({
      ...d,
      freeThreshold: action.freeTier!,
      updatedAt: new Date().toISOString(),
    }));
    const next = { ...state, drops, activeFreeTierTest: action.freeTier };
    commit(next, action.dropId);
    return next;
  }

  const dropId = action.dropId ?? state.drops[0]?.id;
  const idx = state.drops.findIndex((d) => d.id === dropId);
  if (idx === -1) return state;

  let drop = state.drops[idx];
  const block = state.blocks.find((b) => b.id === drop.hostelBlockId);
  const prefix = `${block?.wing ?? "A"}-${drop.deliveryTimeLabel.replace(/[^0-9]/g, "").slice(0, 4) || "1030"}`;

  if (action.type === "reset_drop") {
    const fresh = createInitialState();
    const freshDrop = fresh.drops.find((d) => d.id === dropId) ?? fresh.drops[0];
    drop = {
      ...freshDrop,
      freeThreshold: state.activeFreeTierTest,
    };
  } else if (action.type === "add_neighbours") {
    const addCount = Math.max(1, Math.min(action.count ?? 1, 6));
    const current = [...drop.orders];
    for (let i = 0; i < addCount; i++) {
      if (getActiveJoinerCount(current) >= drop.capacityCap) break;
      current.push(makeNeighbourOrder(drop.id, current.length + 1, prefix));
    }
    drop = { ...drop, orders: current, status: "OPEN", updatedAt: new Date().toISOString() };
  } else if (action.type === "set_joiners" && typeof action.count === "number") {
    const target = Math.max(0, Math.min(action.count, drop.capacityCap));
    const keepUser = drop.orders.filter((o) => o.isCurrentUser);
    const nextOrders: DropOrder[] = [...keepUser].slice(0, target);
    while (nextOrders.length < target) {
      nextOrders.push(makeNeighbourOrder(drop.id, nextOrders.length + 1, prefix));
    }
    drop = {
      ...drop,
      status: "OPEN",
      cutoffTimestamp: Date.now() + 10 * 60 * 1000,
      orders: nextOrders.map((o, i) => ({
        ...o,
        paymentStatus: "AUTHORIZED",
        choiceAtCutoff: "UNDECIDED",
        finalDeliveryFee: 40,
        refundAmount: 0,
        bagSealed: false,
        handedOver: false,
        bagCode: `${prefix}-${String(i + 1).padStart(2, "0")}`,
      })),
      updatedAt: new Date().toISOString(),
    };
  } else if (action.type === "fast_forward") {
    const deltaMs = (action.minutes ?? 5) * 60 * 1000;
    const nextTs = drop.cutoffTimestamp - deltaMs;
    drop = { ...drop, cutoffTimestamp: nextTs, updatedAt: new Date().toISOString() };
    if (nextTs <= Date.now() && drop.status === "OPEN") {
      drop = triggerCutoff(drop);
    }
  } else if (action.type === "toggle_late") {
    const nextLate = !drop.kitchenLateWarning;
    drop = {
      ...drop,
      kitchenLateWarning: nextLate,
      kitchenLateMinutes: nextLate ? 12 : 0,
      updatedAt: new Date().toISOString(),
    };
  } else if (action.type === "set_capacity" && action.capacityCap) {
    drop = {
      ...drop,
      capacityCap: Math.max(4, Math.min(action.capacityCap, 20)),
      updatedAt: new Date().toISOString(),
    };
  } else if (action.type === "switch_kitchen" && action.kitchenId) {
    const k = state.kitchens.find((item) => item.id === action.kitchenId);
    if (k) {
      drop = {
        ...drop,
        kitchenId: k.id,
        kitchenName: k.name,
        kitchenArea: k.areaName,
        kitchenRating: k.avgRating,
        kitchenImageUrl: k.imageUrl,
        kitchenCuisines: k.cuisines,
        updatedAt: new Date().toISOString(),
      };
    }
  }

  const drops = [...state.drops];
  drops[idx] = drop;
  commit({ ...state, drops }, drop.id);
  return getState();
}

export function toggleOrderSeal(dropId: string, orderId: string): DropSlot {
  const state = getState();
  const idx = state.drops.findIndex((d) => d.id === dropId);
  if (idx === -1) throw new Error("Drop not found");
  const drop = state.drops[idx];
  const updated: DropSlot = {
    ...drop,
    orders: drop.orders.map((o) =>
      o.id === orderId ? { ...o, bagSealed: !o.bagSealed } : o
    ),
    updatedAt: new Date().toISOString(),
  };
  const drops = [...state.drops];
  drops[idx] = updated;
  commit({ ...state, drops }, dropId);
  return updated;
}

