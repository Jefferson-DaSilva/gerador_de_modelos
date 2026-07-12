const CPF_LENGTH = 11
const ALL_DIGITS_EQUAL = /^(\d)\1{10}$/
const BR_DATE_REGEX = /^\d{2}\/\d{2}\/\d{4}$/
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateCPFChecksum(cpf: string): boolean {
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

export function validateCPFInline(value: string): string | null {
  if (!value) return null
  const cleaned = value.replace(/\D/g, '')
  if (cleaned.length === 0) return null
  if (cleaned.length !== CPF_LENGTH) {
    return 'CPF deve ter 11 dígitos'
  }
  if (ALL_DIGITS_EQUAL.test(cleaned)) {
    return 'CPF não pode ter todos os dígitos iguais'
  }
  if (!validateCPFChecksum(cleaned)) {
    return 'CPF inválido: dígitos verificadores incorretos'
  }
  return null
}

export function validateEmailInline(value: string): string | null {
  if (!value) return null
  const trimmed = value.trim()
  if (trimmed.length === 0) return null
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Digite um e-mail válido (ex.: nome@dominio.com)'
  }
  if (trimmed.length > 254) {
    return 'E-mail excede o tamanho máximo de 254 caracteres'
  }
  return null
}

export function validateDateInline(value: string): string | null {
  if (!value) return null
  const trimmed = value.trim()
  if (trimmed.length === 0) return null
  if (trimmed.length !== 10) {
    return 'Use o formato dd/mm/aaaa'
  }
  if (!BR_DATE_REGEX.test(trimmed)) {
    return 'Use o formato dd/mm/aaaa'
  }
  const [dayStr, monthStr, yearStr] = trimmed.split('/')
  const day = Number(dayStr)
  const month = Number(monthStr)
  const year = Number(yearStr)
  const date = new Date(year, month - 1, day)
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return 'Data inválida (dia/mês inexistente)'
  }
  if (year < 1900 || year > 2100) {
    return 'Ano fora do intervalo permitido (1900-2100)'
  }
  return null
}
