import { z } from "zod";

export const CancelOrderSchema = z.object({
  orderId: z.string().uuid(),
  reason: z.string().max(240).optional(),
});
