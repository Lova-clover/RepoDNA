import { CancelOrderSchema } from "../../schemas/cancel-order.schema.js";

interface OrderRepository {
  findById(orderId: string): Promise<{ id: string } | undefined>;
  markCancelled(orderId: string, reason?: string): Promise<{ id: string }>;
}

export async function cancelOrder(input: unknown, orders: OrderRepository) {
  const command = CancelOrderSchema.parse(input);
  const order = await orders.findById(command.orderId);

  if (!order) {
    throw new Error(`Order ${command.orderId} not found`);
  }

  console.log("order cancelled", command.orderId);
  return orders.markCancelled(command.orderId, command.reason);
}
