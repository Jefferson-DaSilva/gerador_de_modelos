import { DomainError } from '@shared/errors/AppError'

export class DateVO {
  private readonly value: string

  private static readonly DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/

  private constructor(value: string) {
    this.value = value
  }

  static create(raw: string): DateVO {
    const trimmed = raw.trim()
    if (!trimmed) {
      throw new DomainError('Data é obrigatória', 'DATE_REQUIRED')
    }
    if (!DateVO.DATE_REGEX.test(trimmed)) {
      throw new DomainError('Data deve estar no formato YYYY-MM-DD', 'INVALID_DATE_FORMAT', { raw })
    }
    const [year, month, day] = trimmed.split('-').map(Number)
    const date = new Date(year, month - 1, day)
    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      throw new DomainError('Data inválida (dia/mês inexistente)', 'INVALID_DATE_VALUE', { raw })
    }
    if (year < 1900 || year > 2100) {
      throw new DomainError('Ano fora do intervalo permitido (1900-2100)', 'DATE_OUT_OF_RANGE', { raw })
    }
    return new DateVO(trimmed)
  }

  static isValid(raw: string): boolean {
    try {
      DateVO.create(raw)
      return true
    } catch {
      return false
    }
  }

  get raw(): string {
    return this.value
  }

  get date(): Date {
    const [year, month, day] = this.value.split('-').map(Number)
    return new Date(year, month - 1, day)
  }

  get formattedBR(): string {
    const [year, month, day] = this.value.split('-')
    return `${day}/${month}/${year}`
  }

  equals(other: DateVO): boolean {
    return this.value === other.value
  }

  toString(): string {
    return this.value
  }
}
