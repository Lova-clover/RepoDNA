import { z } from "zod";

export const CreateOrderSchema = z.object({
  customerId: z.string().uuid(),
  sku: z.string().min(1),
  quantity: z.number().int().positive(),
});

export type CreateOrderInput = z.infer<typeof CreateOrderSchema>;
