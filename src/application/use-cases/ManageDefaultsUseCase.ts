import type { ISettingsRepository } from '@application/ports/ISettingsRepository'
import type { DefaultValues } from '@domain/schemas/DefaultValuesSchema'
import { DefaultValuesSchema } from '@domain/schemas/DefaultValuesSchema'

export class ManageDefaultsUseCase {
  constructor(private readonly settingsRepo: ISettingsRepository) {}

  async getDefaults(): Promise<DefaultValues> {
    return this.settingsRepo.getDefaultValues()
  }

  async saveDefaults(values: Partial<DefaultValues>): Promise<DefaultValues> {
    const current = await this.settingsRepo.getDefaultValues()
    const merged = { ...current, ...values }
    const parsed = DefaultValuesSchema.parse(merged)
    await this.settingsRepo.saveDefaultValues(parsed)
    return parsed
  }

  async resetDefaults(): Promise<DefaultValues> {
    const empty = DefaultValuesSchema.parse({})
    await this.settingsRepo.saveDefaultValues(empty)
    return empty
  }
}
