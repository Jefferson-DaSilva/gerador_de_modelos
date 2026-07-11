import type { Person } from '@domain/entities/Person'

export interface PersonDTO {
  id: string
  name: string
  nationality: string
  maritalStatus: string
  profession: string
  rg: string
  cpf: string
  email: string
  address: string
  date: string
  createdAt: number
  updatedAt: number
}

export function personToDTO(person: Person): PersonDTO {
  return {
    id: person.id,
    name: person.name,
    nationality: person.nationality,
    maritalStatus: person.maritalStatus,
    profession: person.profession,
    rg: person.rg,
    cpf: person.cpf.raw,
    email: person.email.raw,
    address: person.address,
    date: person.date.raw,
    createdAt: person.createdAt,
    updatedAt: person.updatedAt,
  }
}
