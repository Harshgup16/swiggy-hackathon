import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readToolData } from "../src/lib/mcp/read-result.ts";

describe("Swiggy MCP readToolData", () => {
  it("reads structuredContent even when content is prose summary", () => {
    const payload = readToolData<{ restaurants: Array<{ id: string }> }>({
      content: [{ type: "text", text: "Found 3 restaurants near Malviya Nagar." }],
      structuredContent: { restaurants: [{ id: "rest_1" }] },
    });
    assert.equal(payload.restaurants[0].id, "rest_1");
  });

  it("throws when success is false even without isError", () => {
    assert.throws(
      () =>
        readToolData({
          content: [],
          structuredContent: {
            success: false,
            error: { message: "Restaurant is closed", reportId: "ERR-1" },
          },
        }),
      /Restaurant is closed/
    );
  });

  it("falls back to JSON envelope in content when structuredContent is missing", () => {
    const payload = readToolData<{ orderId: string; city: string }>({
      content: [
        {
          type: "text",
          text: JSON.stringify({
            success: true,
            city: "Jaipur",
            data: { orderId: "ORD-99" },
          }),
        },
      ],
    });
    assert.equal(payload.orderId, "ORD-99");
    assert.equal(payload.city, "Jaipur");
  });
});

