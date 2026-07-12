import type { IPersonRepository } from '@application/ports/IPersonRepository'
import { Person } from '@domain/entities/Person'
import type { PersonFormOutput } from '@domain/schemas/PersonSchema'
import { generateId } from '@shared/utils/id-generator'

export class ManagePersonUseCase {
  constructor(private readonly personRepo: IPersonRepository) {}

  async listAll(): Promise<Person[]> {
    return this.personRepo.getAll()
  }

  async getById(id: string): Promise<Person | null> {
    return this.personRepo.getById(id)
  }

  async create(data: PersonFormOutput): Promise<Person> {
    const person = Person.create({
      ...data,
      id: generateId(),
    })
    return this.personRepo.create(person)
  }

  async update(id: string, data: Partial<PersonFormOutput>): Promise<Person> {
    const existing = await this.personRepo.getById(id)
    if (!existing) {
      throw new Error('Pessoa não encontrada')
    }
    const updated = existing.withUpdates(data)
    return this.personRepo.update(updated)
  }

  async delete(id: string): Promise<void> {
    const existing = await this.personRepo.getById(id)
    if (!existing) {
      throw new Error('Pessoa não encontrada')
    }
    return this.personRepo.delete(id)
  }

  async searchByName(query: string): Promise<Person[]> {
    if (!query.trim()) {
      return this.listAll()
    }
    return this.personRepo.searchByName(query.trim())
  }

  async count(): Promise<number> {
    return this.personRepo.count()
  }
}
