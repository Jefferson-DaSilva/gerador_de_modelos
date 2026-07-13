let counter = 0
const timestamp = Date.now().toString(36)

export function generateId(): string {
  counter++
  const random = Math.random().toString(36).substring(2, 10)
  return `${timestamp}-${counter.toString(36)}-${random}`
}
