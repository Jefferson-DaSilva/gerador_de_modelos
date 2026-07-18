import { useState } from 'react'
import type { Person } from '@domain/entities/Person'
import { Drawer } from '@presentation/components/ui/Drawer'
import { Spinner } from '@presentation/components/ui/Spinner'
import { PersonCard } from '@presentation/components/persons/PersonCard'
import { useDebounce } from '@shared/hooks/useDebounce'
import type { SaveStatus } from '@presentation/stores/usePersonStore'

interface PersonsDrawerProps {
  open: boolean
  onClose: () => void
  persons: Person[]
  selectedId: string | null
  loading?: boolean
  onSelect: (id: string) => void
  onDelete: (id: string) => void
  saveStatus?: Record<string, SaveStatus>
}

export function PersonsDrawer({
  open,
  onClose,
  persons,
  selectedId,
  loading = false,
  onSelect,
  onDelete,
  saveStatus = {},
}: PersonsDrawerProps) {
  const [query, setQuery] = useState('')
  const debounced = useDebounce(query, 200)
  const q = debounced.trim().toLowerCase()
  const filtered = q ? persons.filter((p) => p.name.toLowerCase().includes(q)) : persons

  const handleSelect = (id: string) => {
    onSelect(id)
    onClose()
  }

  return (
    <Drawer open={open} onClose={onClose} title="Cadastradas">
      <div className="relative flex-shrink-0">
        <svg
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z"
          />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nome..."
          aria-label="Buscar por nome"
          className="w-full rounded-md border border-gray-300 py-2 pl-9 pr-3 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 hover:border-gray-400"
        />
      </div>

      <div className="mt-3 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
        {loading ? (
          <div className="flex flex-1 items-center justify-center py-8">
            <Spinner />
          </div>
        ) : persons.length === 0 ? (
          <div className="flex flex-1 items-center justify-center py-8 text-center text-sm text-gray-500">
            Nenhuma pessoa cadastrada.
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-1 items-center justify-center py-8 text-center text-sm text-gray-500">
            Nenhuma pessoa encontrada para &ldquo;{query}&rdquo;.
          </div>
        ) : (
          filtered.map((person) => (
            <PersonCard
              key={person.id}
              person={person}
              isSelected={person.id === selectedId}
              onSelect={handleSelect}
              onDelete={onDelete}
              saveStatus={saveStatus[person.id] ?? 'idle'}
            />
          ))
        )}
      </div>
    </Drawer>
  )
}