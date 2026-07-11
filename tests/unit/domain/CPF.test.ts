import { describe, it, expect } from 'vitest'
import { CPF } from '@domain/value-objects/CPF'

describe('CPF', () => {
  describe('create', () => {
    it('should create a valid CPF', () => {
      const cpf = CPF.create('529.982.247-25')
      expect(cpf.raw).toBe('52998224725')
    })

    it('should throw for CPF with wrong length', () => {
      expect(() => CPF.create('123')).toThrow('CPF deve conter 11 dígitos')
    })

    it('should throw for CPF with all same digits', () => {
      expect(() => CPF.create('111.111.111-11')).toThrow('todos os dígitos iguais')
    })

    it('should throw for CPF with invalid checksum', () => {
      expect(() => CPF.create('123.456.789-00')).toThrow('dígitos verificadores')
    })
  })

  describe('isValid', () => {
    it('should return true for valid CPF', () => {
      expect(CPF.isValid('52998224725')).toBe(true)
    })

    it('should return false for invalid CPF', () => {
      expect(CPF.isValid('00000000000')).toBe(false)
      expect(CPF.isValid('123')).toBe(false)
      expect(CPF.isValid('52998224726')).toBe(false)
    })
  })

  describe('formatted', () => {
    it('should format CPF correctly', () => {
      const cpf = CPF.create('52998224725')
      expect(cpf.formatted).toBe('529.982.247-25')
    })
  })

  describe('tryCreate', () => {
    it('should return CPF instance for valid input', () => {
      const cpf = CPF.tryCreate('529.982.247-25')
      expect(cpf).not.toBeNull()
      expect(cpf!.raw).toBe('52998224725')
    })

    it('should return null for invalid input', () => {
      expect(CPF.tryCreate('invalid')).toBeNull()
    })
  })
})
