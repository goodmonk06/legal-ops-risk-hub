import { z } from 'zod'

// Contract validation schemas
export const CreateContractSchema = z.object({
  title: z.string().min(1, 'タイトルは必須です').max(200),
  counterpartyId: z.string().cuid('無効な相手方IDです'),
  type: z.enum([
    'MSA',
    'NDA',
    'EMPLOYMENT',
    'CONSULTING',
    'LEASE',
    'PURCHASE',
    'LICENSE',
    'PARTNERSHIP',
    'SUBSCRIPTION',
    'OTHER',
  ]),
  effectiveDate: z.string().datetime(),
  endDate: z.string().datetime().optional().nullable(),
  autoRenew: z.boolean().default(false),
})

export const UpdateContractSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  type: z
    .enum([
      'MSA',
      'NDA',
      'EMPLOYMENT',
      'CONSULTING',
      'LEASE',
      'PURCHASE',
      'LICENSE',
      'PARTNERSHIP',
      'SUBSCRIPTION',
      'OTHER',
    ])
    .optional(),
  effectiveDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional().nullable(),
  autoRenew: z.boolean().optional(),
  status: z
    .enum(['DRAFT', 'ACTIVE', 'EXPIRED', 'TERMINATED', 'UNDER_REVIEW'])
    .optional(),
})

// Counterparty validation schemas
export const CreateCounterpartySchema = z.object({
  name: z.string().min(1, '名称は必須です').max(200),
  email: z.string().email('無効なメールアドレスです').optional().nullable(),
  phone: z.string().max(50).optional().nullable(),
  address: z.string().max(500).optional().nullable(),
  notes: z.string().optional().nullable(),
})

export const UpdateCounterpartySchema = z.object({
  name: z.string().min(1).max(200).optional(),
  email: z.string().email().optional().nullable(),
  phone: z.string().max(50).optional().nullable(),
  address: z.string().max(500).optional().nullable(),
  notes: z.string().optional().nullable(),
})

// Task validation schemas
export const CreateTaskSchema = z.object({
  contractId: z.string().cuid().optional().nullable(),
  title: z.string().min(1, 'タイトルは必須です').max(200),
  description: z.string().optional().nullable(),
  dueDate: z.string().datetime().optional().nullable(),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']).default('PENDING'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
})

export const UpdateTaskSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().optional().nullable(),
  dueDate: z.string().datetime().optional().nullable(),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
})

// Upload contract schema
export const UploadContractSchema = z.object({
  title: z.string().min(1, 'タイトルは必須です'),
  counterpartyId: z.string().cuid('無効な相手方IDです'),
  type: z.enum([
    'MSA',
    'NDA',
    'EMPLOYMENT',
    'CONSULTING',
    'LEASE',
    'PURCHASE',
    'LICENSE',
    'PARTNERSHIP',
    'SUBSCRIPTION',
    'OTHER',
  ]),
  effectiveDate: z.string(),
  endDate: z.string().optional(),
  autoRenew: z.boolean().default(false),
})

// Type exports
export type CreateContractInput = z.infer<typeof CreateContractSchema>
export type UpdateContractInput = z.infer<typeof UpdateContractSchema>
export type CreateCounterpartyInput = z.infer<typeof CreateCounterpartySchema>
export type UpdateCounterpartyInput = z.infer<typeof UpdateCounterpartySchema>
export type CreateTaskInput = z.infer<typeof CreateTaskSchema>
export type UpdateTaskInput = z.infer<typeof UpdateTaskSchema>
