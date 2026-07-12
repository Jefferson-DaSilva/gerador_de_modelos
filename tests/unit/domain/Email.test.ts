import { describe, it, expect } from 'vitest'
import { Email } from '@domain/value-objects/Email'

describe('Email', () => {
  describe('create', () => {
    it('should create a valid email', () => {
      const email = Email.create('Joao@Exemplo.com')
      expect(email.raw).toBe('joao@exemplo.com')
    })

    it('should trim whitespace', () => {
      const email = Email.create('  test@example.com  ')
      expect(email.raw).toBe('test@example.com')
    })

    it('should throw for empty email', () => {
      expect(() => Email.create('')).toThrow('E-mail é obrigatório')
    })

    it('should throw for invalid email format', () => {
      expect(() => Email.create('not-an-email')).toThrow('E-mail inválido')
    })
  })

  describe('isValid', () => {
    it('should return true for valid emails', () => {
      expect(Email.isValid('test@example.com')).toBe(true)
      expect(Email.isValid('test+tag@example.co.uk')).toBe(true)
    })

    it('should return false for invalid emails', () => {
      expect(Email.isValid('')).toBe(false)
      expect(Email.isValid('not-email')).toBe(false)
    })
  })

  describe('equals', () => {
    it('should compare case-insensitively', () => {
      const a = Email.create('Test@Example.com')
      const b = Email.create('test@example.com')
      expect(a.equals(b)).toBe(true)
    })
  })
})
