export type AppErrorCode =
  | "ORDER_NOT_FOUND"
  | "ORDER_NOT_CANCELLABLE"
  | "VALIDATION_FAILED";

export class AppError extends Error {
  constructor(
    public readonly code: AppErrorCode,
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}
