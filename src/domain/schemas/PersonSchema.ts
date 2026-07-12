import { z } from 'zod'
import { CPF } from '@domain/value-objects/CPF'
import { Email } from '@domain/value-objects/Email'
import { DateVO } from '@domain/value-objects/DateVO'

function brDateToISO(value: string): string {
  const [day, month, year] = value.split('/')
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
}

export const PersonFormSchema = z.object({
  name: z
    .string()
    .min(2, 'Nome deve ter pelo menos 2 caracteres')
    .max(200, 'Nome deve ter no máximo 200 caracteres')
    .regex(/^[^\d]+$/, 'Nome não pode conter números')
    .transform((s) => s.trim()),
  nationality: z.string().max(100).transform((s) => s.trim()).optional().default(''),
  maritalStatus: z.string().max(50).transform((s) => s.trim()).optional().default(''),
  profession: z.string().max(100).transform((s) => s.trim()).optional().default(''),
  rg: z.string().max(30).transform((s) => s.trim()).optional().default(''),
  cpf: z
    .string()
    .transform((s) => s.replace(/\D/g, ''))
    .refine((s) => CPF.isValid(s), 'CPF inválido'),
  email: z
    .string()
    .transform((s) => s.trim().toLowerCase())
    .refine((s) => Email.isValid(s), 'E-mail inválido'),
  address: z.string().max(500).transform((s) => s.trim()).optional().default(''),
  date: z
    .string()
    .refine((s) => DateVO.isValidBR(s), 'Data inválida (use dd/mm/aaaa)')
    .transform((s) => brDateToISO(s)),
})

export type PersonFormData = z.input<typeof PersonFormSchema>
export type PersonFormOutput = z.output<typeof PersonFormSchema>
