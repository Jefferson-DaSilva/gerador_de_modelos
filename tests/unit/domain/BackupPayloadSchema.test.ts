import { describe, it, expect } from 'vitest'
import { BackupPayloadSchema } from '@domain/schemas/BackupPayloadSchema'

describe('BackupPayloadSchema', () => {
  const validPayload = {
    metadata: {
      version: 1,
      exportedAt: '2026-07-10T12:00:00.000Z',
      applicationVersion: '1.0.0',
      recordCounts: {
        persons: 1,
        defaultValues: 1,
      },
      checksum: 'abc123',
    },
    data: {
      persons: [
        {
          id: 'test-1',
          name: 'João Silva',
          nationality: 'Brasileiro',
          maritalStatus: 'Solteiro',
          profession: 'Engenheiro',
          rg: '12345678',
          cpf: '52998224725',
          email: 'joao@example.com',
          address: 'Rua A, 123',
          date: '1990-01-01',
          createdAt: 1700000000000,
          updatedAt: 1700000000000,
        },
      ],
      defaultValues: {
        name: 'Padrão',
      },
    },
  }

  it('should parse a valid backup payload', () => {
    const result = BackupPayloadSchema.safeParse(validPayload)
    expect(result.success).toBe(true)
  })

  it('should reject payload without metadata', () => {
    const result = BackupPayloadSchema.safeParse({ data: validPayload.data })
    expect(result.success).toBe(false)
  })

  it('should reject payload without persons array', () => {
    const invalid = { ...validPayload, data: { persons: 'not-array' } }
    const result = BackupPayloadSchema.safeParse(invalid)
    expect(result.success).toBe(false)
  })
})
