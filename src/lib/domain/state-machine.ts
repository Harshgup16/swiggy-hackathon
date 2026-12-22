import type { CutoffChoice, DropOrder, DropSlot, DropStatus } from "./types.ts";
import { getActiveJoinerCount, settleOrderFeesAtCutoff } from "./pricing.ts";

const ALLOWED_TRANSITIONS: Record<DropStatus, DropStatus[]> = {
  OPEN: ["CUTOFF_PENDING", "LOCKED_FOR_PREP", "CANCELLED_LOW_FILL"],
  CUTOFF_PENDING: ["LOCKED_FOR_PREP", "CANCELLED_LOW_FILL"],
  CANCELLED_LOW_FILL: [],
  LOCKED_FOR_PREP: ["PREPARING"],
  PREPARING: ["READY_FOR_PICKUP"],
  READY_FOR_PICKUP: ["OUT_FOR_DELIVERY"],
  OUT_FOR_DELIVERY: ["AT_GATE"],
  AT_GATE: ["COMPLETED"],
  COMPLETED: [],
};

export function canTransition(from: DropStatus, to: DropStatus): boolean {
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}

export function transitionDropStatus(drop: DropSlot, to: DropStatus): DropSlot {
  if (drop.status === to) return drop;
  if (!canTransition(drop.status, to)) {
    throw new Error(`Invalid drop transition: ${drop.status} -> ${to}`);
  }
  return {
    ...drop,
    status: to,
    updatedAt: new Date().toISOString(),
  };
}

export function triggerCutoff(drop: DropSlot): DropSlot {
  if (drop.status !== "OPEN") {
    return drop;
  }
  const activeCount = getActiveJoinerCount(drop.orders);
  if (activeCount === 0) {
    return {
      ...drop,
      status: "CANCELLED_LOW_FILL",
      updatedAt: new Date().toISOString(),
    };
  }
  if (activeCount >= drop.midThreshold) {
    const settled = drop.orders.map((o) =>
      settleOrderFeesAtCutoff(o, activeCount, drop.midThreshold, drop.freeThreshold)
    );
    return {
      ...drop,
      status: "LOCKED_FOR_PREP",
      orders: settled,
      updatedAt: new Date().toISOString(),
    };
  }
  return {
    ...drop,
    status: "CUTOFF_PENDING",
    orders: drop.orders.map((o) =>
      o.paymentStatus === "REFUNDED"
        ? o
        : {
            ...o,
            finalDeliveryFee: o.maxDeliveryFee,
            choiceAtCutoff: "UNDECIDED",
          }
    ),
    updatedAt: new Date().toISOString(),
  };
}

export function resolveOrderCutoffChoice(
  drop: DropSlot,
  orderId: string,
  choice: Exclude<CutoffChoice, "UNDECIDED">
): DropSlot {
  if (drop.status !== "CUTOFF_PENDING") {
    throw new Error("Order cutoff choice is only valid while CUTOFF_PENDING");
  }
  const updatedOrders: DropOrder[] = drop.orders.map((o) => {
    if (o.id !== orderId) return o;
    if (choice === "REFUND") {
      return {
        ...o,
        choiceAtCutoff: "REFUND",
        finalDeliveryFee: 0,
        refundAmount: o.itemTotal + o.taxes + o.maxDeliveryFee,
        paymentStatus: "REFUNDED",
      };
    }
    return {
      ...o,
      choiceAtCutoff: "KEEP_AT_40",
      finalDeliveryFee: 40,
      refundAmount: 0,
      paymentStatus: "SETTLED",
    };
  });

  const nonRefunded = updatedOrders.filter((o) => o.paymentStatus !== "REFUNDED");
  const allDecided = nonRefunded.every((o) => o.choiceAtCutoff === "KEEP_AT_40");

  let nextStatus: DropStatus = "CUTOFF_PENDING";
  if (nonRefunded.length === 0) {
    nextStatus = "CANCELLED_LOW_FILL";
  } else if (allDecided) {
    nextStatus = "LOCKED_FOR_PREP";
  }

  return {
    ...drop,
    status: nextStatus,
    orders: updatedOrders,
    updatedAt: new Date().toISOString(),
  };
}

export function generateBagCode(
  blockCode: string,
  slotLabel: string,
  index: number
): string {
  const cleanSlot = slotLabel.replace(/[^0-9]/g, "").slice(0, 4) || "1030";
  return `${blockCode}-${cleanSlot}-${String(index).padStart(2, "0")}`;
}

