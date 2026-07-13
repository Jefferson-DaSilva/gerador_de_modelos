import type { Person } from '@domain/entities/Person'
import { PersonCard } from '@presentation/components/persons/PersonCard'
import { Spinner } from '@presentation/components/ui/Spinner'
import type { SaveStatus } from '@presentation/stores/usePersonStore'

interface PersonListProps {
  persons: Person[]
  selectedId: string | null
  loading: boolean
  onSelect: (id: string) => void
  onDelete: (id: string) => void
  saveStatus?: Record<string, SaveStatus>
}

export function PersonList({
  persons,
  selectedId,
  loading,
  onSelect,
  onDelete,
  saveStatus = {},
}: PersonListProps) {
  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <Spinner />
      </div>
    )
  }

  if (persons.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-gray-500">
        Nenhuma pessoa cadastrada.
        <br />
        Use o formulário acima para cadastrar.
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {persons.map((person) => (
        <PersonCard
          key={person.id}
          person={person}
          isSelected={person.id === selectedId}
          onSelect={onSelect}
          onDelete={onDelete}
          saveStatus={saveStatus[person.id] ?? 'idle'}
        />
      ))}
    </div>
  )
}
