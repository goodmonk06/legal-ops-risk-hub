import { NextResponse } from 'next/server'
import { ZodError } from 'zod'
import { Prisma } from '@prisma/client'

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export interface ErrorResponse {
  error: {
    message: string
    code?: string
    details?: any
  }
}

export function handleError(error: unknown): NextResponse<ErrorResponse> {
  console.error('API Error:', error)

  // Zod validation errors
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: {
          message: 'バリデーションエラー',
          code: 'VALIDATION_ERROR',
          details: error.errors.map((e) => ({
            path: e.path.join('.'),
            message: e.message,
          })),
        },
      },
      { status: 400 }
    )
  }

  // Custom app errors
  if (error instanceof AppError) {
    return NextResponse.json(
      {
        error: {
          message: error.message,
          code: error.code,
        },
      },
      { status: error.statusCode }
    )
  }

  // Prisma errors
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      return NextResponse.json(
        {
          error: {
            message: '既に存在するデータです',
            code: 'DUPLICATE_ERROR',
          },
        },
        { status: 409 }
      )
    }

    if (error.code === 'P2025') {
      return NextResponse.json(
        {
          error: {
            message: 'データが見つかりません',
            code: 'NOT_FOUND',
          },
        },
        { status: 404 }
      )
    }

    if (error.code === 'P2003') {
      return NextResponse.json(
        {
          error: {
            message: '関連するデータが見つかりません',
            code: 'FOREIGN_KEY_ERROR',
          },
        },
        { status: 400 }
      )
    }
  }

  // Generic errors
  if (error instanceof Error) {
    return NextResponse.json(
      {
        error: {
          message: error.message,
          code: 'INTERNAL_ERROR',
        },
      },
      { status: 500 }
    )
  }

  // Unknown errors
  return NextResponse.json(
    {
      error: {
        message: '予期しないエラーが発生しました',
        code: 'UNKNOWN_ERROR',
      },
    },
    { status: 500 }
  )
}
