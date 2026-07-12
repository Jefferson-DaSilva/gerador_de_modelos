import { CPF } from '@domain/value-objects/CPF'
import { Email } from '@domain/value-objects/Email'
import { DateVO } from '@domain/value-objects/DateVO'

export interface PersonData {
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

export class Person {
  private constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly nationality: string,
    public readonly maritalStatus: string,
    public readonly profession: string,
    public readonly rg: string,
    public readonly cpf: CPF,
    public readonly email: Email,
    public readonly address: string,
    public readonly date: DateVO,
    public readonly createdAt: number,
    public readonly updatedAt: number,
  ) {}

  static create(data: {
    name: string
    nationality: string
    maritalStatus: string
    profession: string
    rg: string
    cpf: string
    email: string
    address: string
    date: string
    id?: string
    createdAt?: number
    updatedAt?: number
  }): Person {
    const now = Date.now()
    let id = data.id
    if (!id) {
      id = `${now}-${Math.random().toString(36).substring(2, 10)}`
    }
    return new Person(
      id,
      data.name.trim(),
      data.nationality.trim(),
      data.maritalStatus.trim(),
      data.profession.trim(),
      data.rg.trim(),
      CPF.create(data.cpf),
      Email.create(data.email),
      data.address.trim(),
      DateVO.create(data.date),
      data.createdAt ?? now,
      data.updatedAt ?? now,
    )
  }

  static fromPersistence(data: PersonData): Person {
    return new Person(
      data.id,
      data.name,
      data.nationality,
      data.maritalStatus,
      data.profession,
      data.rg,
      CPF.create(data.cpf),
      Email.create(data.email),
      data.address,
      DateVO.create(data.date),
      data.createdAt,
      data.updatedAt,
    )
  }

  toPersistence(): PersonData {
    return {
      id: this.id,
      name: this.name,
      nationality: this.nationality,
      maritalStatus: this.maritalStatus,
      profession: this.profession,
      rg: this.rg,
      cpf: this.cpf.raw,
      email: this.email.raw,
      address: this.address,
      date: this.date.raw,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    }
  }

  toTagMap(): Record<string, string> {
    return {
      NOME: this.name,
      NACIONALIDADE: this.nationality,
      'ESTADO CIVIL': this.maritalStatus,
      PROFISSAO: this.profession,
      PROFISSÃO: this.profession,
      RG: this.rg,
      CPF: this.cpf.raw,
      EMAIL: this.email.raw,
      'E-MAIL': this.email.raw,
      ENDERECO: this.address,
      ENDEREÇO: this.address,
      DATA: this.date.formattedExtenso,
    }
  }

  withUpdates(partial: Partial<{
    name: string
    nationality: string
    maritalStatus: string
    profession: string
    rg: string
    cpf: string
    email: string
    address: string
    date: string
  }>): Person {
    return new Person(
      this.id,
      partial.name?.trim() ?? this.name,
      partial.nationality?.trim() ?? this.nationality,
      partial.maritalStatus?.trim() ?? this.maritalStatus,
      partial.profession?.trim() ?? this.profession,
      partial.rg?.trim() ?? this.rg,
      partial.cpf ? CPF.create(partial.cpf) : this.cpf,
      partial.email ? Email.create(partial.email) : this.email,
      partial.address?.trim() ?? this.address,
      partial.date ? DateVO.create(partial.date) : this.date,
      this.createdAt,
      Date.now(),
    )
  }
}
