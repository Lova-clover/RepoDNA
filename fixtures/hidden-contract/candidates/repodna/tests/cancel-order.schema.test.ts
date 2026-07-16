import { describe, expect, it } from "vitest";

import { CancelOrderSchema } from "../src/schemas/cancel-order.schema.js";

describe("CancelOrderSchema", () => {
  it("accepts a valid cancellation", () => {
    const result = CancelOrderSchema.safeParse({
      orderId: "02c1cc2f-8c87-4c96-9ff8-ebfddf02ab8a",
      reason: "customer request",
    });

    expect(result.success).toBe(true);
  });

  it("rejects a cancellation without an order id", () => {
    const result = CancelOrderSchema.safeParse({
      reason: "customer request",
    });

    expect(result.success).toBe(false);
  });
});
