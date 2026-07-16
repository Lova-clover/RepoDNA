import { expect, it } from "vitest";

import { CancelOrderSchema } from "../src/schemas/cancel-order.schema.js";

it("accepts a valid cancellation", () => {
  const result = CancelOrderSchema.safeParse({
    orderId: "02c1cc2f-8c87-4c96-9ff8-ebfddf02ab8a",
    reason: "customer request",
  });

  expect(result.success).toBe(true);
});
