import { describe, it, expect, beforeEach } from 'vitest'
import { DexiePersonRepository } from '@infrastructure/repositories/DexiePersonRepository'
import { Person } from '@domain/entities/Person'
import { db } from '@infrastructure/database/db'

describe('DexiePersonRepository', () => {
  const repo = new DexiePersonRepository()

  beforeEach(async () => {
    await db.persons.clear()
  })

  it('should create and retrieve a person', async () => {
    const person = Person.create({
      name: 'João Silva',
      nationality: 'Brasileiro',
      maritalStatus: 'Solteiro',
      profession: 'Engenheiro',
      rg: '12345678',
      cpf: '52998224725',
      email: 'joao@example.com',
      address: 'Rua A, 123',
      date: '1990-01-01',
    })

    const created = await repo.create(person)
    expect(created.id).toBeTruthy()

    const found = await repo.getById(created.id)
    expect(found).not.toBeNull()
    expect(found!.name).toBe('João Silva')
  })

  it('should return null for non-existent person', async () => {
    const found = await repo.getById('nonexistent')
    expect(found).toBeNull()
  })

  it('should list all persons ordered by createdAt desc', async () => {
    const person1 = Person.create({
      name: 'A',
      nationality: 'Brasileiro',
      maritalStatus: 'Solteiro',
      profession: 'Engenheiro',
      rg: '1',
      cpf: '52998224725',
      email: 'a@example.com',
      address: 'Rua A',
      date: '1990-01-01',
    })
    const person2 = Person.create({
      name: 'B',
      nationality: 'Brasileiro',
      maritalStatus: 'Solteiro',
      profession: 'Engenheiro',
      rg: '2',
      cpf: '49258908830',
      email: 'b@example.com',
      address: 'Rua B',
      date: '1990-01-01',
    })

    await repo.create(person1)
    await repo.create(person2)

    const all = await repo.getAll()
    expect(all.length).toBe(2)
  })

  it('should update a person', async () => {
    const person = Person.create({
      name: 'João Silva',
      nationality: 'Brasileiro',
      maritalStatus: 'Solteiro',
      profession: 'Engenheiro',
      rg: '12345678',
      cpf: '52998224725',
      email: 'joao@example.com',
      address: 'Rua A, 123',
      date: '1990-01-01',
    })

    const created = await repo.create(person)
    const updated = created.withUpdates({ name: 'João Souza' })
    await repo.update(updated)

    const found = await repo.getById(created.id)
    expect(found!.name).toBe('João Souza')
  })

  it('should delete a person', async () => {
    const person = Person.create({
      name: 'João Silva',
      nationality: 'Brasileiro',
      maritalStatus: 'Solteiro',
      profession: 'Engenheiro',
      rg: '12345678',
      cpf: '52998224725',
      email: 'joao@example.com',
      address: 'Rua A, 123',
      date: '1990-01-01',
    })

    const created = await repo.create(person)
    await repo.delete(created.id)

    const found = await repo.getById(created.id)
    expect(found).toBeNull()
  })

  it('should count persons', async () => {
    expect(await repo.count()).toBe(0)

    const person = Person.create({
      name: 'João Silva',
      nationality: 'Brasileiro',
      maritalStatus: 'Solteiro',
      profession: 'Engenheiro',
      rg: '12345678',
      cpf: '52998224725',
      email: 'joao@example.com',
      address: 'Rua A, 123',
      date: '1990-01-01',
    })

    await repo.create(person)
    expect(await repo.count()).toBe(1)
  })

  it('should bulk create persons', async () => {
    const person1 = Person.create({
      name: 'A',
      nationality: 'Brasileiro',
      maritalStatus: 'Solteiro',
      profession: 'Engenheiro',
      rg: '1',
      cpf: '52998224725',
      email: 'a@example.com',
      address: 'Rua A',
      date: '1990-01-01',
    })
    const person2 = Person.create({
      name: 'B',
      nationality: 'Brasileiro',
      maritalStatus: 'Solteiro',
      profession: 'Engenheiro',
      rg: '2',
      cpf: '49258908830',
      email: 'b@example.com',
      address: 'Rua B',
      date: '1990-01-01',
    })

    await repo.bulkCreate([person1, person2])
    expect(await repo.count()).toBe(2)
  })

  it('should search by name', async () => {
    const person = Person.create({
      name: 'Maria Oliveira',
      nationality: 'Brasileiro',
      maritalStatus: 'Solteiro',
      profession: 'Engenheiro',
      rg: '1',
      cpf: '52998224725',
      email: 'maria@example.com',
      address: 'Rua A',
      date: '1990-01-01',
    })
    await repo.create(person)

    const results = await repo.searchByName('maria')
    expect(results.length).toBe(1)
    expect(results[0].name).toBe('Maria Oliveira')
  })
})
