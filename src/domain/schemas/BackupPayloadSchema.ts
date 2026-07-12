import { z } from 'zod'

export const PersonRecordSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  nationality: z.string(),
  maritalStatus: z.string(),
  profession: z.string(),
  rg: z.string(),
  cpf: z.string(),
  email: z.string(),
  address: z.string(),
  date: z.string(),
  createdAt: z.number(),
  updatedAt: z.number(),
})

export const BackupMetadataSchema = z.object({
  version: z.number(),
  exportedAt: z.string(),
  applicationVersion: z.string(),
  recordCounts: z.object({
    persons: z.number(),
    defaultValues: z.number().optional(),
  }),
  checksum: z.string().optional(),
})

export const BackupPayloadSchema = z.object({
  metadata: BackupMetadataSchema,
  data: z.object({
    persons: z.array(PersonRecordSchema),
    defaultValues: z.record(z.string()).optional(),
  }),
})

export type BackupPayload = z.infer<typeof BackupPayloadSchema>
export type BackupMetadata = z.infer<typeof BackupMetadataSchema>
