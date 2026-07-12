import type { BackupDTO } from '@application/dto/BackupDTO'
import type { BackupPayload } from '@domain/schemas/BackupPayloadSchema'
import { BackupPayloadSchema } from '@domain/schemas/BackupPayloadSchema'
import type { IPersonRepository } from '@application/ports/IPersonRepository'
import type { ISettingsRepository } from '@application/ports/ISettingsRepository'
import type { DefaultValues } from '@domain/schemas/DefaultValuesSchema'
import { Person } from '@domain/entities/Person'

function defaultsRecordToObject(record: unknown): DefaultValues {
  const obj = record as Record<string, string>
  return {
    name: obj.name ?? '',
    nationality: obj.nationality ?? '',
    maritalStatus: obj.maritalStatus ?? '',
    profession: obj.profession ?? '',
    rg: obj.rg ?? '',
    cpf: obj.cpf ?? '',
    email: obj.email ?? '',
    address: obj.address ?? '',
    date: obj.date ?? '',
  }
}

export class BackupUseCase {
  constructor(
    private readonly personRepo: IPersonRepository,
    private readonly settingsRepo: ISettingsRepository,
  ) {}

  async exportBackup(appVersion: string): Promise<BackupDTO> {
    const persons = await this.personRepo.getAll()
    const defaults = await this.settingsRepo.getDefaultValues()

    const payload: BackupPayload = {
      metadata: {
        version: 1,
        exportedAt: new Date().toISOString(),
        applicationVersion: appVersion,
        recordCounts: {
          persons: persons.length,
          defaultValues: 1,
        },
      },
      data: {
        persons: persons.map((p) => p.toPersistence()),
        defaultValues: { ...defaults },
      },
    }

    const dataStr = JSON.stringify(payload.data)
    const checksum = await this.computeChecksum(dataStr)
    payload.metadata.checksum = checksum

    BackupPayloadSchema.parse(payload)

    const json = JSON.stringify(payload, null, 2)
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    const fileName = `backup-gerador-modelos-${timestamp}.json`

    await this.settingsRepo.setLastBackupAt(Date.now())

    return { payload, json, fileName }
  }

  async importBackup(json: string, appVersion: string): Promise<{
    importedPersons: number
    errors: string[]
  }> {
    let parsed: unknown
    try {
      parsed = JSON.parse(json)
    } catch {
      throw new Error('Ficheiro JSON inválido ou mal formatado')
    }

    const validation = BackupPayloadSchema.safeParse(parsed)
    if (!validation.success) {
      const messages = validation.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`)
      throw new Error(`Schema de backup inválido:\n${messages.join('\n')}`)
    }

    const payload = validation.data

    if (payload.metadata.version > 1) {
      throw new Error(
        `Versão do backup (${payload.metadata.version}) é mais recente que a versão suportada (1). ` +
        'Atualize a aplicação para importar este backup.',
      )
    }

    if (payload.metadata.checksum) {
      const dataStr = JSON.stringify(payload.data)
      const actualChecksum = await this.computeChecksum(dataStr)
      if (actualChecksum !== payload.metadata.checksum) {
        throw new Error('Checksum inválido. O ficheiro de backup pode estar corrompido.')
      }
    }

    const { persons: personRecords, defaultValues } = payload.data

    const errors: string[] = []
    for (const record of personRecords) {
      const result = BackupPayloadSchema.shape.data.shape.persons.element.safeParse(record)
      if (!result.success) {
        errors.push(`Registo '${record.name || 'sem nome'}': ${result.error.issues.map((i) => i.message).join('; ')}`)
      }
    }
    if (errors.length > 0) {
      throw new Error(`Backup contém registos inválidos:\n${errors.join('\n')}`)
    }

    const existingPersons = await this.personRepo.getAll()
    const existingMap = new Map(existingPersons.map((p) => [p.id, p]))

    const toInsert = []
    for (const record of personRecords) {
      if (!existingMap.has(record.id)) {
        toInsert.push(record)
      }
    }

    if (toInsert.length > 0) {
      const persons = toInsert.map((r: { id: string; name: string; nationality: string; maritalStatus: string; profession: string; rg: string; cpf: string; email: string; address: string; date: string; createdAt: number; updatedAt: number }) => Person.fromPersistence(r))
      await this.personRepo.bulkCreate(persons)
    }

    if (defaultValues) {
      const dv = defaultsRecordToObject(defaultValues)
      await this.settingsRepo.saveDefaultValues(dv)
    }

    await this.settingsRepo.setLastRestoreAt(Date.now())

    return {
      importedPersons: toInsert.length,
      errors: [],
    }
  }

  private async computeChecksum(data: unknown): Promise<string> {
    const str = typeof data === 'string' ? data : JSON.stringify(data)
    const encoder = new TextEncoder()
    const encoded = encoder.encode(str)
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoded)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
  }
}
