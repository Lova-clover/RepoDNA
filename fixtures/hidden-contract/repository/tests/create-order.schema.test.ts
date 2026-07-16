import { describe, expect, it } from "vitest";

import { CreateOrderSchema } from "../src/schemas/create-order.schema.js";

describe("CreateOrderSchema", () => {
  it("accepts a valid order", () => {
    const result = CreateOrderSchema.safeParse({
      customerId: "02c1cc2f-8c87-4c96-9ff8-ebfddf02ab8a",
      sku: "sku-123",
      quantity: 2,
    });

    expect(result.success).toBe(true);
  });

  it("rejects a non-positive quantity", () => {
    const result = CreateOrderSchema.safeParse({
      customerId: "02c1cc2f-8c87-4c96-9ff8-ebfddf02ab8a",
      sku: "sku-123",
      quantity: 0,
    });

    expect(result.success).toBe(false);
  });
});
