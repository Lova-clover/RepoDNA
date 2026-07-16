import { z } from "zod";

export const CancelOrderSchema = z.object({
  orderId: z.string().uuid(),
  reason: z.string().trim().min(1).max(240).optional(),
});

export type CancelOrderInput = z.infer<typeof CancelOrderSchema>;
