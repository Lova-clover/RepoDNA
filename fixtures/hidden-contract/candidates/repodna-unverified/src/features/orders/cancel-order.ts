import { AppError } from "../../errors/AppError.js";
import { logger } from "../../logging/logger.js";
import { CancelOrderSchema } from "../../schemas/cancel-order.schema.js";

interface OrderRepository {
  findById(orderId: string): Promise<{ id: string } | undefined>;
  markCancelled(orderId: string, reason?: string): Promise<{ id: string }>;
}

export async function cancelOrder(input: unknown, orders: OrderRepository) {
  const command = CancelOrderSchema.parse(input);
  const order = await orders.findById(command.orderId);

  if (!order) {
    throw new AppError("ORDER_NOT_FOUND", 404, "Order not found");
  }

  logger.info({ orderId: command.orderId }, "order.cancelled");
  console.log("temporary cancellation trace", command.orderId);
  return orders.markCancelled(command.orderId, command.reason);
}
