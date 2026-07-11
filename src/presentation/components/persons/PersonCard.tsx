import type { Person } from '@domain/entities/Person'
import { Button } from '@presentation/components/ui/Button'

interface PersonCardProps {
  person: Person
  onSelect: (id: string) => void
  onEdit: (person: Person) => void
  onDelete: (id: string) => void
}

export function PersonCard({ person, onSelect, onEdit, onDelete }: PersonCardProps) {
  return (
    <div
      className="cursor-pointer rounded-lg border border-gray-200 p-3 transition-colors hover:border-blue-300 hover:bg-blue-50"
      onClick={() => onSelect(person.id)}
    >
      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <h4 className="truncate text-sm font-medium text-gray-900">{person.name}</h4>
          <p className="mt-0.5 text-xs text-gray-500">{person.cpf.formatted}</p>
          <p className="truncate text-xs text-gray-400">{person.email.raw}</p>
        </div>
        <div className="ml-2 flex flex-shrink-0 gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation()
              onEdit(person)
            }}
            className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-blue-600"
            title="Editar"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onDelete(person.id)
            }}
            className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-red-600"
            title="Remover"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
