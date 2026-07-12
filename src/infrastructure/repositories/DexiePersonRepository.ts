import type { IPersonRepository } from '@application/ports/IPersonRepository'
import type { Person } from '@domain/entities/Person'
import type { PersonRecord } from '@infrastructure/database/db'
import { db } from '@infrastructure/database/db'
import { wrapIndexedDbError } from '@shared/utils/indexeddb-error'

export class DexiePersonRepository implements IPersonRepository {
  async getAll(): Promise<Person[]> {
    try {
      const records = await db.persons.orderBy('createdAt').reverse().toArray()
      return records.map(toPerson)
    } catch (err) {
      throw wrapIndexedDbError(err, 'DexiePersonRepository.getAll')
    }
  }

  async getById(id: string): Promise<Person | null> {
    try {
      const record = await db.persons.get(id)
      return record ? toPerson(record) : null
    } catch (err) {
      throw wrapIndexedDbError(err, 'DexiePersonRepository.getById')
    }
  }

  async create(person: Person): Promise<Person> {
    try {
      const record = person.toPersistence()
      await db.persons.put(record)
      return person
    } catch (err) {
      throw wrapIndexedDbError(err, 'DexiePersonRepository.create')
    }
  }

  async update(person: Person): Promise<Person> {
    try {
      const record = person.toPersistence()
      await db.persons.put(record)
      return person
    } catch (err) {
      throw wrapIndexedDbError(err, 'DexiePersonRepository.update')
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await db.persons.delete(id)
    } catch (err) {
      throw wrapIndexedDbError(err, 'DexiePersonRepository.delete')
    }
  }

  async bulkCreate(persons: Person[]): Promise<Person[]> {
    try {
      const records = persons.map((p) => p.toPersistence())
      await db.persons.bulkPut(records)
      return persons
    } catch (err) {
      throw wrapIndexedDbError(err, 'DexiePersonRepository.bulkCreate')
    }
  }

  async count(): Promise<number> {
    try {
      return db.persons.count()
    } catch (err) {
      throw wrapIndexedDbError(err, 'DexiePersonRepository.count')
    }
  }

  async findByCpf(cpf: string): Promise<Person | null> {
    try {
      const record = await db.persons.where('cpf').equals(cpf).first()
      return record ? toPerson(record) : null
    } catch (err) {
      throw wrapIndexedDbError(err, 'DexiePersonRepository.findByCpf')
    }
  }

  async searchByName(query: string): Promise<Person[]> {
    try {
      const lower = query.toLowerCase()
      const all = await this.getAll()
      return all.filter(
        (p) =>
          p.name.toLowerCase().includes(lower) ||
          p.cpf.raw.includes(query) ||
          p.email.raw.includes(lower),
      )
    } catch (err) {
      throw wrapIndexedDbError(err, 'DexiePersonRepository.searchByName')
    }
  }

  async clear(): Promise<void> {
    try {
      await db.persons.clear()
    } catch (err) {
      throw wrapIndexedDbError(err, 'DexiePersonRepository.clear')
    }
  }
}

import { Person as PersonEntity } from '@domain/entities/Person'

function toPerson(record: PersonRecord): PersonEntity {
  return PersonEntity.fromPersistence(record)
}
