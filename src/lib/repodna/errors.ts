export type RepoDNAErrorCode =
  | "INVALID_REQUEST"
  | "INVALID_GITHUB_URL"
  | "GITHUB_NOT_FOUND"
  | "GITHUB_PRIVATE_REPOSITORY"
  | "GITHUB_RATE_LIMITED"
  | "GITHUB_UNAVAILABLE"
  | "INVALID_ANALYSIS";

export class RepoDNAError extends Error {
  readonly code: RepoDNAErrorCode;
  readonly status: number;

  constructor(code: RepoDNAErrorCode, message: string, status = 400) {
    super(message);
    this.name = "RepoDNAError";
    this.code = code;
    this.status = status;
  }
}

export function toRepoDNAError(error: unknown): RepoDNAError {
  if (error instanceof RepoDNAError) return error;
  return new RepoDNAError(
    "GITHUB_UNAVAILABLE",
    "Repository analysis could not be completed. Please try again.",
    502,
  );
}
