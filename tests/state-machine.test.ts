import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createInitialState, makeNeighbourOrder } from "../src/lib/domain/seed.ts";
import {
  resolveOrderCutoffChoice,
  transitionDropStatus,
  triggerCutoff,
} from "../src/lib/domain/state-machine.ts";

describe("Drop state machine & cutoff resolution", () => {
  it("settles Drop of 4 to ₹20 fee with ₹20 refund per order", () => {
    const state = createInitialState();
    const drop = {
      ...state.drops[0],
      orders: [1, 2, 3, 4].map((i) => makeNeighbourOrder("d1", i)),
    };
    const settled = triggerCutoff(drop);
    assert.equal(settled.status, "LOCKED_FOR_PREP");
    for (const o of settled.orders) {
      assert.equal(o.finalDeliveryFee, 20);
      assert.equal(o.refundAmount, 20);
      assert.equal(o.paymentStatus, "PARTIALLY_REFUNDED");
    }
  });

  it("settles Drop of 6 to FREE delivery with ₹40 refund per order", () => {
    const state = createInitialState();
    const drop = {
      ...state.drops[0],
      orders: [1, 2, 3, 4, 5, 6].map((i) => makeNeighbourOrder("d1", i)),
    };
    const settled = triggerCutoff(drop);
    assert.equal(settled.status, "LOCKED_FOR_PREP");
    for (const o of settled.orders) {
      assert.equal(o.finalDeliveryFee, 0);
      assert.equal(o.refundAmount, 40);
      assert.equal(o.paymentStatus, "PARTIALLY_REFUNDED");
    }
  });

  it("handles missed threshold (<4) with Keep-at-₹40 and Full-Refund choices", () => {
    const state = createInitialState();
    const drop = {
      ...state.drops[0],
      orders: [1, 2, 3].map((i) => makeNeighbourOrder("d1", i)),
    };
    const pending = triggerCutoff(drop);
    assert.equal(pending.status, "CUTOFF_PENDING");

    const afterRefund = resolveOrderCutoffChoice(
      pending,
      pending.orders[0].id,
      "REFUND"
    );
    assert.equal(afterRefund.status, "CUTOFF_PENDING");
    assert.equal(afterRefund.orders[0].paymentStatus, "REFUNDED");
    assert.equal(
      afterRefund.orders[0].refundAmount,
      afterRefund.orders[0].itemTotal + afterRefund.orders[0].taxes + 40
    );

    const afterKeep1 = resolveOrderCutoffChoice(
      afterRefund,
      afterRefund.orders[1].id,
      "KEEP_AT_40"
    );
    assert.equal(afterKeep1.status, "CUTOFF_PENDING");

    const afterKeep2 = resolveOrderCutoffChoice(
      afterKeep1,
      afterKeep1.orders[2].id,
      "KEEP_AT_40"
    );
    assert.equal(afterKeep2.status, "LOCKED_FOR_PREP");

    const preparing = transitionDropStatus(afterKeep2, "PREPARING");
    assert.equal(preparing.status, "PREPARING");
  });
});

