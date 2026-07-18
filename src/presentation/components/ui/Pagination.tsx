interface PaginationProps {
  page: number
  pageCount: number
  onPageChange: (page: number) => void
  totalItems: number
  pageSize: number
}

export function Pagination({
  page,
  pageCount,
  onPageChange,
  totalItems,
  pageSize,
}: PaginationProps) {
  if (totalItems === 0 || pageCount <= 1) return null

  const firstIndex = (page - 1) * pageSize + 1
  const lastIndex = Math.min(page * pageSize, totalItems)

  return (
    <div className="flex items-center justify-between gap-2 pt-2">
      <span className="text-xs text-gray-500">
        {firstIndex}–{lastIndex} de {totalItems}
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="rounded-md px-2 py-1 text-xs text-gray-600 transition-colors hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent"
          aria-label="Página anterior"
        >
          ‹ Anterior
        </button>
        <span className="text-xs text-gray-500">
          {page}/{pageCount}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pageCount}
          className="rounded-md px-2 py-1 text-xs text-gray-600 transition-colors hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent"
          aria-label="Próxima página"
        >
          Próximo ›
        </button>
      </div>
    </div>
  )
}