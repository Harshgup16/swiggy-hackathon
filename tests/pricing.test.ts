import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_ASSUMPTIONS,
  computeSlide3Table,
  getCurrentDeliveryFee,
  getNextMilestone,
} from "../src/lib/domain/pricing.ts";

describe("Slide 3 unit economics", () => {
  it("matches every exact figure from the Swiggy Squad pitch deck", () => {
    const table = computeSlide3Table(DEFAULT_ASSUMPTIONS);

    assert.equal(table.fiveSolo.commission, 180);
    assert.equal(table.fiveSolo.fees, 200);
    assert.equal(table.fiveSolo.riderCost, 250);
    assert.equal(table.fiveSolo.contribution, 130);

    assert.equal(table.dropOf4.commission, 144);
    assert.equal(table.dropOf4.fees, 80);
    assert.equal(table.dropOf4.riderCost, 70);
    assert.equal(table.dropOf4.contribution, 154);

    assert.equal(table.dropOf6Free.commission, 216);
    assert.equal(table.dropOf6Free.fees, 0);
    assert.equal(table.dropOf6Free.riderCost, 80);
    assert.equal(table.dropOf6Free.contribution, 136);

    assert.equal(table.sixSolo.contribution, 156);
    assert.ok(table.dropOf6Free.contribution > table.fiveSolo.contribution);
    assert.ok(table.dropOf6Free.contribution < table.sixSolo.contribution);
  });

  it("computes delivery tiers correctly for 6 and 8 free-tier experiments", () => {
    assert.equal(getCurrentDeliveryFee(0, 4, 6), 40);
    assert.equal(getCurrentDeliveryFee(3, 4, 6), 40);
    assert.equal(getCurrentDeliveryFee(4, 4, 6), 20);
    assert.equal(getCurrentDeliveryFee(5, 4, 6), 20);
    assert.equal(getCurrentDeliveryFee(6, 4, 6), 0);

    assert.equal(getCurrentDeliveryFee(6, 4, 8), 20);
    assert.equal(getCurrentDeliveryFee(8, 4, 8), 0);

    assert.equal(getNextMilestone(2, 4, 6)?.needed, 2);
    assert.equal(getNextMilestone(4, 4, 6)?.needed, 2);
    assert.equal(getNextMilestone(6, 4, 6), null);
  });
});

