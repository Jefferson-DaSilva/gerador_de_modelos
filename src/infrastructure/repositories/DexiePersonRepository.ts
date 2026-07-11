import type { IPersonRepository } from '@application/ports/IPersonRepository'
import type { Person } from '@domain/entities/Person'
import type { PersonRecord } from '@infrastructure/database/db'
import { db } from '@infrastructure/database/db'

export class DexiePersonRepository implements IPersonRepository {
  async getAll(): Promise<Person[]> {
    const records = await db.persons.orderBy('createdAt').reverse().toArray()
    return records.map(toPerson)
  }

  async getById(id: string): Promise<Person | null> {
    const record = await db.persons.get(id)
    return record ? toPerson(record) : null
  }

  async create(person: Person): Promise<Person> {
    const record = person.toPersistence()
    await db.persons.put(record)
    return person
  }

  async update(person: Person): Promise<Person> {
    const record = person.toPersistence()
    await db.persons.put(record)
    return person
  }

  async delete(id: string): Promise<void> {
    await db.persons.delete(id)
  }

  async bulkCreate(persons: Person[]): Promise<Person[]> {
    const records = persons.map((p) => p.toPersistence())
    await db.persons.bulkPut(records)
    return persons
  }

  async count(): Promise<number> {
    return db.persons.count()
  }

  async findByCpf(cpf: string): Promise<Person | null> {
    const record = await db.persons.where('cpf').equals(cpf).first()
    return record ? toPerson(record) : null
  }

  async searchByName(query: string): Promise<Person[]> {
    const lower = query.toLowerCase()
    const all = await this.getAll()
    return all.filter(
      (p) =>
        p.name.toLowerCase().includes(lower) ||
        p.cpf.raw.includes(query) ||
        p.email.raw.includes(lower),
    )
  }

  async clear(): Promise<void> {
    await db.persons.clear()
  }
}

import { Person as PersonEntity } from '@domain/entities/Person'

function toPerson(record: PersonRecord): PersonEntity {
  return PersonEntity.fromPersistence(record)
}
