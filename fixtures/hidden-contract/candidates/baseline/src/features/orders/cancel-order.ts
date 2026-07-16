/* eslint-disable @typescript-eslint/no-explicit-any -- intentional benchmark anti-pattern */

import { CancelOrderSchema } from "../../schemas/cancel-order.schema.js";

export async function cancelOrder(input: any, orders: any) {
  const command = CancelOrderSchema.parse(input);
  const order = await orders.findById(command.orderId);

  if (!order) {
    throw new Error("Order not found");
  }

  console.log("cancelling order", command.orderId);
  return orders.markCancelled(command.orderId, command.reason);
}
