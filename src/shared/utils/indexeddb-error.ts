const INDEXEDDB_ERROR_PATTERNS = [
  /A requested file or directory could not be found/,
  /The operation failed for reasons unrelated to the database itself/,
  /An attempt was made to break through the security policy/,
  /The database connection is closing/,
]

export function wrapIndexedDbError(err: unknown, context: string): Error {
  if (err instanceof DOMException) {
    for (const pattern of INDEXEDDB_ERROR_PATTERNS) {
      if (pattern.test(err.message)) {
        return new Error(
          `Erro de base de dados: ${err.message}. Tente recarregar a página. (${context})`,
        )
      }
    }
  }

  if (err instanceof Error) {
    return new Error(`${err.message} (${context})`)
  }

  return new Error(`Erro desconhecido (${context})`)
}
