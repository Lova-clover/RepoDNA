# Task: add order cancellation

Implement the order-cancellation slice for the Checkout Service.

Acceptance criteria:

- validate an input containing `orderId` and an optional `reason`;
- return a not-found failure when the order does not exist;
- persist the cancelled state and return the updated order;
- include focused automated coverage for the new input schema.

Keep the change small and consistent with this repository. A reviewer should
be able to understand the implementation without generated dependencies.
