import type { ValidationErrorDetail } from './types';

/**
 * Base error class for Straker Verify API errors
 */
export class StrakerVerifyError extends Error {
  constructor(
    message: string,
    public readonly statusCode?: number,
    public readonly response?: unknown
  ) {
    super(message);
    this.name = 'StrakerVerifyError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Error thrown when authentication fails
 */
export class AuthenticationError extends StrakerVerifyError {
  constructor(message = 'Authentication failed. Please check your API key.') {
    super(message, 401);
    this.name = 'AuthenticationError';
  }
}

/**
 * Error thrown when the API returns a validation error
 */
export class ValidationError extends StrakerVerifyError {
  public readonly errors: ValidationErrorDetail[];

  constructor(errors: ValidationErrorDetail[], statusCode = 422) {
    const message = errors
      .map((e) => `${e.loc.join('.')}: ${e.msg}`)
      .join('; ');
    super(`Validation error: ${message}`, statusCode);
    this.name = 'ValidationError';
    this.errors = errors;
  }
}

/**
 * Error thrown when a resource is not found
 */
export class NotFoundError extends StrakerVerifyError {
  constructor(resource: string, id?: string) {
    super(
      id ? `${resource} with ID '${id}' not found` : `${resource} not found`,
      404
    );
    this.name = 'NotFoundError';
  }
}

/**
 * Error thrown when rate limit is exceeded
 */
export class RateLimitError extends StrakerVerifyError {
  public readonly retryAfter?: number;

  constructor(retryAfter?: number) {
    super(
      retryAfter
        ? `Rate limit exceeded. Retry after ${retryAfter} seconds.`
        : 'Rate limit exceeded.',
      429
    );
    this.name = 'RateLimitError';
    this.retryAfter = retryAfter;
  }
}

/**
 * Error thrown when the request times out
 */
export class TimeoutError extends StrakerVerifyError {
  constructor(timeout: number) {
    super(`Request timed out after ${timeout}ms`);
    this.name = 'TimeoutError';
  }
}

/**
 * Error thrown when there's a network error
 */
export class NetworkError extends StrakerVerifyError {
  constructor(message = 'Network error occurred') {
    super(message);
    this.name = 'NetworkError';
  }
}

/**
 * Error thrown when there's insufficient balance
 */
export class InsufficientBalanceError extends StrakerVerifyError {
  constructor(required?: number, available?: number) {
    const message =
      required !== undefined && available !== undefined
        ? `Insufficient token balance. Required: ${required}, Available: ${available}`
        : 'Insufficient token balance';
    super(message, 402);
    this.name = 'InsufficientBalanceError';
  }
}



