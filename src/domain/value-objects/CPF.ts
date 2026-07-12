import { DomainError } from '@shared/errors/AppError'

export class CPF {
  private readonly value: string

  private constructor(value: string) {
    this.value = value
  }

  static create(raw: string): CPF {
    const cleaned = raw.replace(/\D/g, '')
    if (cleaned.length !== 11) {
      throw new DomainError('CPF deve conter 11 dígitos', 'INVALID_CPF_LENGTH', { raw })
    }
    if (/^(\d)\1{10}$/.test(cleaned)) {
      throw new DomainError('CPF não pode ter todos os dígitos iguais', 'INVALID_CPF_REPEATED', { raw })
    }
    if (!CPF.validateChecksum(cleaned)) {
      throw new DomainError('CPF inválido: dígitos verificadores incorretos', 'INVALID_CPF_CHECKSUM', { raw })
    }
    return new CPF(cleaned)
  }

  static tryCreate(raw: string): CPF | null {
    try {
      return CPF.create(raw)
    } catch {
      return null
    }
  }

  static isValid(raw: string): boolean {
    return CPF.tryCreate(raw) !== null
  }

  private static validateChecksum(cpf: string): boolean {
    let sum = 0
    for (let i = 0; i < 9; i++) {
      sum += parseInt(cpf[i]) * (10 - i)
    }
    let remainder = (sum * 10) % 11
    if (remainder === 10) remainder = 0
    if (remainder !== parseInt(cpf[9])) return false

    sum = 0
    for (let i = 0; i < 10; i++) {
      sum += parseInt(cpf[i]) * (11 - i)
    }
    remainder = (sum * 10) % 11
    if (remainder === 10) remainder = 0
    if (remainder !== parseInt(cpf[10])) return false

    return true
  }

  get raw(): string {
    return this.value
  }

  get formatted(): string {
    return `${this.value.slice(0, 3)}.${this.value.slice(3, 6)}.${this.value.slice(6, 9)}-${this.value.slice(9, 11)}`
  }

  equals(other: CPF): boolean {
    return this.value === other.value
  }

  toString(): string {
    return this.formatted
  }
}
