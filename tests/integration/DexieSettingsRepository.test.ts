import { describe, it, expect, beforeEach } from 'vitest'
import { DexieSettingsRepository } from '@infrastructure/repositories/DexieSettingsRepository'
import { db } from '@infrastructure/database/db'

describe('DexieSettingsRepository', () => {
  const repo = new DexieSettingsRepository()

  beforeEach(async () => {
    await db.defaultValues.clear()
    await db.backupMetadata.clear()
  })

  it('should return default values when none saved', async () => {
    const values = await repo.getDefaultValues()
    expect(values.name).toBe('')
    expect(values.nationality).toBe('')
  })

  it('should save and retrieve default values', async () => {
    await repo.saveDefaultValues({
      name: 'Padrão Nome',
      nationality: 'Brasileiro',
      maritalStatus: '',
      profession: '',
      rg: '',
      cpf: '',
      email: '',
      address: '',
      date: '',
    })

    const values = await repo.getDefaultValues()
    expect(values.name).toBe('Padrão Nome')
    expect(values.nationality).toBe('Brasileiro')
  })

  it('should track backup and restore timestamps', async () => {
    const now = Date.now()
    await repo.setLastBackupAt(now)
    expect(await repo.getLastBackupAt()).toBe(now)

    await repo.setLastRestoreAt(now + 1000)
    expect(await repo.getLastRestoreAt()).toBe(now + 1000)
  })

  it('should return null for timestamps when not set', async () => {
    expect(await repo.getLastBackupAt()).toBeNull()
    expect(await repo.getLastRestoreAt()).toBeNull()
  })

  it('should get and set schema version', async () => {
    expect(await repo.getSchemaVersion()).toBe(1)
    await repo.setSchemaVersion(2)
    expect(await repo.getSchemaVersion()).toBe(2)
  })
})
