import { z } from 'zod'

export const DefaultValuesSchema = z.object({
  name: z.string().optional().default(''),
  nationality: z.string().optional().default(''),
  maritalStatus: z.string().optional().default(''),
  profession: z.string().optional().default(''),
  rg: z.string().optional().default(''),
  cpf: z.string().optional().default(''),
  email: z.string().optional().default(''),
  address: z.string().optional().default(''),
  date: z.string().optional().default(''),
})

export type DefaultValues = z.infer<typeof DefaultValuesSchema>
