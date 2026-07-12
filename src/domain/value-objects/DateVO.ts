import { DomainError } from '@shared/errors/AppError'

const MONTH_NAMES: Record<number, string> = {
  1: 'janeiro',
  2: 'fevereiro',
  3: 'março',
  4: 'abril',
  5: 'maio',
  6: 'junho',
  7: 'julho',
  8: 'agosto',
  9: 'setembro',
  10: 'outubro',
  11: 'novembro',
  12: 'dezembro',
}

export class DateVO {
  private readonly value: string

  private static readonly DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/
  private static readonly BR_DATE_REGEX = /^\d{2}\/\d{2}\/\d{4}$/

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
    DateVO.validateCalendar(year, month, day, raw)
    return new DateVO(trimmed)
  }

  static fromBR(raw: string): DateVO {
    const trimmed = raw.trim()
    if (!trimmed) {
      throw new DomainError('Data é obrigatória', 'DATE_REQUIRED')
    }
    if (!DateVO.BR_DATE_REGEX.test(trimmed)) {
      throw new DomainError('Data deve estar no formato dd/mm/aaaa', 'INVALID_DATE_FORMAT', { raw })
    }
    const [dayStr, monthStr, yearStr] = trimmed.split('/')
    const day = Number(dayStr)
    const month = Number(monthStr)
    const year = Number(yearStr)
    DateVO.validateCalendar(year, month, day, raw)
    const iso = `${yearStr}-${monthStr.padStart(2, '0')}-${dayStr.padStart(2, '0')}`
    return new DateVO(iso)
  }

  private static validateCalendar(year: number, month: number, day: number, raw: string): void {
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
  }

  static isValid(raw: string): boolean {
    try {
      DateVO.create(raw)
      return true
    } catch {
      return false
    }
  }

  static isValidBR(raw: string): boolean {
    try {
      DateVO.fromBR(raw)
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

  get formattedExtenso(): string {
    const [year, month, day] = this.value.split('-')
    const monthName = MONTH_NAMES[Number(month)]
    return `${Number(day)} de ${monthName} de ${year}`
  }

  equals(other: DateVO): boolean {
    return this.value === other.value
  }

  toString(): string {
    return this.value
  }
}
