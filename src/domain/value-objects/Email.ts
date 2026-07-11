import { DomainError } from '@shared/errors/AppError'

export class Email {
  private readonly value: string

  private static readonly EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  private constructor(value: string) {
    this.value = value
  }

  static create(raw: string): Email {
    const trimmed = raw.trim().toLowerCase()
    if (!trimmed) {
      throw new DomainError('E-mail é obrigatório', 'EMAIL_REQUIRED')
    }
    if (!Email.EMAIL_REGEX.test(trimmed)) {
      throw new DomainError('E-mail inválido', 'INVALID_EMAIL_FORMAT', { raw })
    }
    if (trimmed.length > 254) {
      throw new DomainError('E-mail excede o tamanho máximo de 254 caracteres', 'EMAIL_TOO_LONG')
    }
    return new Email(trimmed)
  }

  static isValid(raw: string): boolean {
    try {
      Email.create(raw)
      return true
    } catch {
      return false
    }
  }

  get raw(): string {
    return this.value
  }

  equals(other: Email): boolean {
    return this.value === other.value
  }

  toString(): string {
    return this.value
  }
}
