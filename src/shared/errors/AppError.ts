export class AppError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly details?: unknown,
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export class DomainError extends AppError {
  constructor(message: string, code: string, details?: unknown) {
    super(message, code, details)
    this.name = 'DomainError'
  }
}

export class InfrastructureError extends AppError {
  constructor(message: string, code: string, details?: unknown) {
    super(message, code, details)
    this.name = 'InfrastructureError'
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 'VALIDATION_ERROR', details)
    this.name = 'ValidationError'
  }
}
