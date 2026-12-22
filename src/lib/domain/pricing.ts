import type { DropOrder, DropSlot, UnitEconomicsAssumptions } from "./types.ts";

export const DEFAULT_ASSUMPTIONS: UnitEconomicsAssumptions = {
  aov: 180,
  commissionRate: 0.2,
  soloFee: 40,
  midTierFee: 20,
  freeTierFee: 0,
  soloRiderCost: 50,
  dropOf4RiderCost: 70,
  dropOf6RiderCost: 80,
  dropOf8RiderCost: 90,
};

export const BUILDERS_CLUB_CART_CAP = 1000;
export const TAX_RATE = 0.05;

export interface EconomicsRow {
  label: string;
  orderCount: number;
  commission: number;
  fees: number;
  riderCost: number;
  contribution: number;
}

export function computeContribution({
  orderCount,
  aov,
  commissionRate,
  deliveryFeePerOrder,
  riderCost,
}: {
  orderCount: number;
  aov: number;
  commissionRate: number;
  deliveryFeePerOrder: number;
  riderCost: number;
}) {
  const commission = Math.round(orderCount * aov * commissionRate);
  const fees = Math.round(orderCount * deliveryFeePerOrder);
  const contribution = Math.round(commission + fees - riderCost);
  return { commission, fees, riderCost, contribution };
}

export function computeSlide3Table(
  a: UnitEconomicsAssumptions = DEFAULT_ASSUMPTIONS
): {
  fiveSolo: EconomicsRow;
  dropOf4: EconomicsRow;
  dropOf6Free: EconomicsRow;
  sixSolo: EconomicsRow;
  dropOf8Free: EconomicsRow;
} {
  return {
    fiveSolo: {
      label: "5 separate orders",
      orderCount: 5,
      ...computeContribution({
        orderCount: 5,
        aov: a.aov,
        commissionRate: a.commissionRate,
        deliveryFeePerOrder: a.soloFee,
        riderCost: a.soloRiderCost * 5,
      }),
    },
    dropOf4: {
      label: "Drop of 4",
      orderCount: 4,
      ...computeContribution({
        orderCount: 4,
        aov: a.aov,
        commissionRate: a.commissionRate,
        deliveryFeePerOrder: a.midTierFee,
        riderCost: a.dropOf4RiderCost,
      }),
    },
    dropOf6Free: {
      label: "Drop of 6, free",
      orderCount: 6,
      ...computeContribution({
        orderCount: 6,
        aov: a.aov,
        commissionRate: a.commissionRate,
        deliveryFeePerOrder: a.freeTierFee,
        riderCost: a.dropOf6RiderCost,
      }),
    },
    sixSolo: {
      label: "6 separate orders",
      orderCount: 6,
      ...computeContribution({
        orderCount: 6,
        aov: a.aov,
        commissionRate: a.commissionRate,
        deliveryFeePerOrder: a.soloFee,
        riderCost: a.soloRiderCost * 6,
      }),
    },
    dropOf8Free: {
      label: "Drop of 8, free",
      orderCount: 8,
      ...computeContribution({
        orderCount: 8,
        aov: a.aov,
        commissionRate: a.commissionRate,
        deliveryFeePerOrder: a.freeTierFee,
        riderCost: a.dropOf8RiderCost,
      }),
    },
  };
}

export function getActiveJoinerCount(orders: DropOrder[]): number {
  return orders.filter((o) => o.paymentStatus !== "REFUNDED").length;
}

export function getCurrentDeliveryFee(
  joinerCount: number,
  midThreshold = 4,
  freeThreshold = 6
): number {
  if (joinerCount >= freeThreshold) return 0;
  if (joinerCount >= midThreshold) return 20;
  return 40;
}

export function getNextMilestone(
  joinerCount: number,
  midThreshold = 4,
  freeThreshold = 6
): { target: number; fee: number; needed: number; label: string } | null {
  if (joinerCount < midThreshold) {
    return {
      target: midThreshold,
      fee: 20,
      needed: midThreshold - joinerCount,
      label: `₹20 delivery at ${midThreshold} joiners`,
    };
  }
  if (joinerCount < freeThreshold) {
    return {
      target: freeThreshold,
      fee: 0,
      needed: freeThreshold - joinerCount,
      label: `FREE delivery at ${freeThreshold} joiners`,
    };
  }
  return null;
}

export function estimateRiderCostForCount(
  count: number,
  a: UnitEconomicsAssumptions = DEFAULT_ASSUMPTIONS
): number {
  if (count <= 0) return 0;
  if (count <= 1) return a.soloRiderCost;
  if (count <= 4) return a.dropOf4RiderCost;
  if (count <= 6) return a.dropOf6RiderCost;
  return a.dropOf8RiderCost;
}

export function computeLiveDropEconomics(
  drop: DropSlot,
  a: UnitEconomicsAssumptions = DEFAULT_ASSUMPTIONS
): EconomicsRow {
  const activeOrders = drop.orders.filter((o) => o.paymentStatus !== "REFUNDED");
  const count = activeOrders.length;
  const totalGmv = activeOrders.reduce((sum, o) => sum + o.itemTotal, 0);
  const feePerOrder = getCurrentDeliveryFee(
    count,
    drop.midThreshold,
    drop.freeThreshold
  );
  const commission = Math.round(totalGmv * a.commissionRate);
  const fees = count * feePerOrder;
  const riderCost = estimateRiderCostForCount(count, a);
  return {
    label: `Live drop (${count} ${count === 1 ? "order" : "orders"})`,
    orderCount: count,
    commission,
    fees,
    riderCost,
    contribution: commission + fees - riderCost,
  };
}

export function settleOrderFeesAtCutoff(
  order: DropOrder,
  activeCount: number,
  midThreshold: number,
  freeThreshold: number
): DropOrder {
  if (order.paymentStatus === "REFUNDED") return order;
  const finalFee = getCurrentDeliveryFee(activeCount, midThreshold, freeThreshold);
  const feeDiff = Math.max(0, order.maxDeliveryFee - finalFee);
  return {
    ...order,
    finalDeliveryFee: finalFee,
    refundAmount: feeDiff,
    paymentStatus: feeDiff > 0 ? "PARTIALLY_REFUNDED" : "SETTLED",
  };
}

