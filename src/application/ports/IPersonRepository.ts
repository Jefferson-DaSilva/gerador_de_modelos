import type { Person } from '@domain/entities/Person'

export interface IPersonRepository {
  getAll(): Promise<Person[]>
  getById(id: string): Promise<Person | null>
  create(person: Person): Promise<Person>
  update(person: Person): Promise<Person>
  delete(id: string): Promise<void>
  bulkCreate(persons: Person[]): Promise<Person[]>
  count(): Promise<number>
  findByCpf(cpf: string): Promise<Person | null>
  searchByName(query: string): Promise<Person[]>
  clear(): Promise<void>
}
