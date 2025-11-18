import { describe, it, expect } from 'vitest'
import { AppError, handleError } from '../errors'
import { ZodError } from 'zod'

describe('Error Handling', () => {
  describe('AppError', () => {
    it('should create an AppError with status code and message', () => {
      const error = new AppError(404, 'Not found', 'NOT_FOUND')

      expect(error.statusCode).toBe(404)
      expect(error.message).toBe('Not found')
      expect(error.code).toBe('NOT_FOUND')
      expect(error.name).toBe('AppError')
    })
  })

  describe('handleError', () => {
    it('should handle AppError correctly', () => {
      const error = new AppError(400, 'Bad request', 'BAD_REQUEST')
      const response = handleError(error)

      expect(response.status).toBe(400)

      // Test the JSON structure
      response.json().then((data: any) => {
        expect(data.error.message).toBe('Bad request')
        expect(data.error.code).toBe('BAD_REQUEST')
      })
    })

    it('should handle ZodError correctly', () => {
      const zodError = new ZodError([
        {
          code: 'invalid_type',
          expected: 'string',
          received: 'number',
          path: ['title'],
          message: 'Expected string, received number',
        },
      ])

      const response = handleError(zodError)
      expect(response.status).toBe(400)

      response.json().then((data: any) => {
        expect(data.error.code).toBe('VALIDATION_ERROR')
        expect(data.error.details).toHaveLength(1)
        expect(data.error.details[0].path).toBe('title')
      })
    })

    it('should handle generic Error correctly', () => {
      const error = new Error('Something went wrong')
      const response = handleError(error)

      expect(response.status).toBe(500)

      response.json().then((data: any) => {
        expect(data.error.message).toBe('Something went wrong')
        expect(data.error.code).toBe('INTERNAL_ERROR')
      })
    })

    it('should handle unknown errors', () => {
      const error = 'string error'
      const response = handleError(error)

      expect(response.status).toBe(500)

      response.json().then((data: any) => {
        expect(data.error.code).toBe('UNKNOWN_ERROR')
      })
    })
  })
})
