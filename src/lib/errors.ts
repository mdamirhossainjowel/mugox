/**
 * Error Handling Layer
 * Typed application errors so route handlers / server actions can branch on
 * `error.code` instead of parsing messages. Extend this union as real
 * features (auth, billing, tools) land.
 */

export type AppErrorCode =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "VALIDATION_ERROR"
  | "RATE_LIMITED"
  | "PREMIUM_REQUIRED"
  | "INTERNAL_ERROR";

export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly httpStatus: number;
  readonly cause?: unknown;

  constructor(code: AppErrorCode, message: string, options?: { httpStatus?: number; cause?: unknown }) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.httpStatus = options?.httpStatus ?? defaultStatusFor(code);
    this.cause = options?.cause;
  }
}

function defaultStatusFor(code: AppErrorCode): number {
  switch (code) {
    case "UNAUTHORIZED":
      return 401;
    case "FORBIDDEN":
    case "PREMIUM_REQUIRED":
      return 403;
    case "NOT_FOUND":
      return 404;
    case "VALIDATION_ERROR":
      return 422;
    case "RATE_LIMITED":
      return 429;
    default:
      return 500;
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}
