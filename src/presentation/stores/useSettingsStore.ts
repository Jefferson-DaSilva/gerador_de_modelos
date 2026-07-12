import { create } from 'zustand'
import type { DefaultValues } from '@domain/schemas/DefaultValuesSchema'
import { container } from '@di/container'

interface SettingsStore {
  defaults: DefaultValues
  loading: boolean
  error: string | null

  loadDefaults: () => Promise<void>
  saveDefaults: (values: Partial<DefaultValues>) => Promise<void>
  clearError: () => void
}

export const useSettingsStore = create<SettingsStore>((set) => ({
  defaults: {
    name: '',
    nationality: '',
    maritalStatus: '',
    profession: '',
    rg: '',
    cpf: '',
    email: '',
    address: '',
    date: '',
  },
  loading: false,
  error: null,

  loadDefaults: async () => {
    set({ loading: true })
    try {
      const defaults = await container.manageDefaults.getDefaults()
      set({ defaults, loading: false })
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Erro ao carregar configurações', loading: false })
    }
  },

  saveDefaults: async (values) => {
    set({ loading: true })
    try {
      const defaults = await container.manageDefaults.saveDefaults(values)
      set({ defaults, loading: false })
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Erro ao salvar configurações', loading: false })
      throw err
    }
  },

  clearError: () => set({ error: null }),
}))
