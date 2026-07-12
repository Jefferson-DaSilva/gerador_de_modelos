import type { Person } from '@domain/entities/Person'

interface PersonCardProps {
  person: Person
  isSelected: boolean
  onSelect: (id: string) => void
  onDelete: (id: string) => void
  saveStatus?: 'idle' | 'saving' | 'saved' | 'error'
}

export function PersonCard({ person, isSelected, onSelect, onDelete, saveStatus = 'idle' }: PersonCardProps) {
  return (
    <div
      role="button"
      tabIndex={0}
      className={`cursor-pointer rounded-lg border p-3 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
        isSelected
          ? 'border-blue-400 bg-blue-50'
          : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
      }`}
      onClick={() => onSelect(person.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect(person.id)
        }
      }}
    >
      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <h4 className="truncate text-sm font-medium text-gray-900">{person.name}</h4>
          <p className="mt-0.5 text-xs text-gray-500">{person.cpf.formatted}</p>
          <p className="truncate text-xs text-gray-500">{person.email.raw}</p>
          {isSelected && saveStatus !== 'idle' && (
            <p className="mt-1 text-xs">
              {saveStatus === 'saving' && (
                <span className="text-amber-600">Salvando...</span>
              )}
              {saveStatus === 'saved' && (
                <span className="text-green-600">Salvo</span>
              )}
              {saveStatus === 'error' && (
                <span className="text-red-600">Erro ao salvar</span>
              )}
            </p>
          )}
        </div>
        <div className="ml-2 flex flex-shrink-0 gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation()
              onDelete(person.id)
            }}
            className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-red-600"
            title="Remover"
            aria-label={`Remover ${person.name}`}
          >
            <svg className="h-4 w-4" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
