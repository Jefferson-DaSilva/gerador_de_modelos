import { create } from 'zustand'
import type { Person } from '@domain/entities/Person'
import type { PersonFormOutput } from '@domain/schemas/PersonSchema'
import { container } from '@di/container'

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

interface PersonStore {
  persons: Person[]
  selectedPersonId: string | null
  loading: boolean
  error: string | null
  saveStatus: Record<string, SaveStatus>

  loadPersons: () => Promise<void>
  createPerson: (data: PersonFormOutput) => Promise<Person>
  updatePerson: (id: string, data: Partial<PersonFormOutput>) => Promise<void>
  deletePerson: (id: string) => Promise<void>
  selectPerson: (id: string | null) => void
  getSelectedPerson: () => Person | null
  setSaveStatus: (id: string, status: SaveStatus) => void
  clearError: () => void
}

export const usePersonStore = create<PersonStore>((set, get) => ({
  persons: [],
  selectedPersonId: null,
  loading: false,
  error: null,
  saveStatus: {},

  loadPersons: async () => {
    set({ loading: true, error: null })
    try {
      const persons = await container.managePerson.listAll()
      set({ persons, loading: false })
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Erro ao carregar pessoas', loading: false })
    }
  },

  createPerson: async (data) => {
    set({ loading: true, error: null })
    try {
      const person = await container.managePerson.create(data)
      set((state) => ({ persons: [person, ...state.persons], loading: false }))
      return person
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Erro ao criar pessoa', loading: false })
      throw err
    }
  },

  updatePerson: async (id, data) => {
    set({ loading: true, error: null })
    try {
      const updated = await container.managePerson.update(id, data)
      set((state) => ({
        persons: state.persons.map((p) => (p.id === id ? updated : p)),
        loading: false,
      }))
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Erro ao atualizar pessoa', loading: false })
      throw err
    }
  },

  deletePerson: async (id) => {
    set({ loading: true, error: null })
    try {
      await container.managePerson.delete(id)
      set((state) => ({
        persons: state.persons.filter((p) => p.id !== id),
        selectedPersonId: state.selectedPersonId === id ? null : state.selectedPersonId,
        loading: false,
      }))
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Erro ao remover pessoa', loading: false })
    }
  },

  selectPerson: (id) => set({ selectedPersonId: id }),
  getSelectedPerson: () => {
    const { persons, selectedPersonId } = get()
    return selectedPersonId ? persons.find((p) => p.id === selectedPersonId) ?? null : null
  },
  setSaveStatus: (id, status) =>
    set((state) => ({
      saveStatus: { ...state.saveStatus, [id]: status },
    })),
  clearError: () => set({ error: null }),
}))
