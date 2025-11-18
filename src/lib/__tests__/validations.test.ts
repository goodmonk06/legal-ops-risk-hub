import { describe, it, expect } from 'vitest'
import {
  CreateContractSchema,
  UpdateContractSchema,
  CreateCounterpartySchema,
  CreateTaskSchema,
} from '../validations'

describe('Validation Schemas', () => {
  describe('CreateContractSchema', () => {
    it('should validate a valid contract', () => {
      const validData = {
        title: 'Test Contract',
        counterpartyId: 'clxxx1234567890',
        type: 'NDA' as const,
        effectiveDate: new Date().toISOString(),
        autoRenew: false,
      }

      const result = CreateContractSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    it('should reject empty title', () => {
      const invalidData = {
        title: '',
        counterpartyId: 'clxxx1234567890',
        type: 'NDA' as const,
        effectiveDate: new Date().toISOString(),
      }

      const result = CreateContractSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
    })

    it('should reject invalid contract type', () => {
      const invalidData = {
        title: 'Test',
        counterpartyId: 'clxxx1234567890',
        type: 'INVALID_TYPE',
        effectiveDate: new Date().toISOString(),
      }

      const result = CreateContractSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
    })

    it('should accept optional endDate', () => {
      const validData = {
        title: 'Test Contract',
        counterpartyId: 'clxxx1234567890',
        type: 'MSA' as const,
        effectiveDate: new Date().toISOString(),
        endDate: new Date('2025-12-31').toISOString(),
        autoRenew: true,
      }

      const result = CreateContractSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })
  })

  describe('UpdateContractSchema', () => {
    it('should validate partial updates', () => {
      const validData = {
        title: 'Updated Title',
      }

      const result = UpdateContractSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    it('should validate status updates', () => {
      const validData = {
        status: 'EXPIRED' as const,
      }

      const result = UpdateContractSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    it('should reject invalid status', () => {
      const invalidData = {
        status: 'INVALID_STATUS',
      }

      const result = UpdateContractSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
    })
  })

  describe('CreateCounterpartySchema', () => {
    it('should validate a valid counterparty', () => {
      const validData = {
        name: 'ACME Corporation',
        email: 'contact@acme.com',
        phone: '123-456-7890',
      }

      const result = CreateCounterpartySchema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    it('should reject empty name', () => {
      const invalidData = {
        name: '',
      }

      const result = CreateCounterpartySchema.safeParse(invalidData)
      expect(result.success).toBe(false)
    })

    it('should reject invalid email', () => {
      const invalidData = {
        name: 'ACME Corporation',
        email: 'invalid-email',
      }

      const result = CreateCounterpartySchema.safeParse(invalidData)
      expect(result.success).toBe(false)
    })

    it('should accept counterparty with only name', () => {
      const validData = {
        name: 'ACME Corporation',
      }

      const result = CreateCounterpartySchema.safeParse(validData)
      expect(result.success).toBe(true)
    })
  })

  describe('CreateTaskSchema', () => {
    it('should validate a valid task', () => {
      const validData = {
        title: 'Review contract',
        contractId: 'clxxx1234567890',
        description: 'Review the NDA with legal team',
        dueDate: new Date('2024-12-31').toISOString(),
        priority: 'HIGH' as const,
      }

      const result = CreateTaskSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    it('should accept task without contractId', () => {
      const validData = {
        title: 'General legal review',
        description: 'Review all active contracts',
      }

      const result = CreateTaskSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    it('should reject empty title', () => {
      const invalidData = {
        title: '',
      }

      const result = CreateTaskSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
    })

    it('should use default status and priority', () => {
      const validData = {
        title: 'Test Task',
      }

      const result = CreateTaskSchema.parse(validData)
      expect(result.status).toBe('PENDING')
      expect(result.priority).toBe('MEDIUM')
    })
  })
})
