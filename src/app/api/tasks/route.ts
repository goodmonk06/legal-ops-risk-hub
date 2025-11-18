import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { CreateTaskSchema } from '@/lib/validations'
import { handleError } from '@/lib/errors'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const contractId = searchParams.get('contractId')
    const status = searchParams.get('status')

    const tasks = await prisma.task.findMany({
      where: {
        ...(contractId && { contractId }),
        ...(status && { status: status as any }),
      },
      include: {
        contract: {
          include: {
            counterparty: true,
          },
        },
      },
      orderBy: {
        dueDate: 'asc',
      },
    })

    return NextResponse.json(tasks)
  } catch (error) {
    return handleError(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const data = CreateTaskSchema.parse(body)

    // Convert date string to Date if present
    const createData: any = { ...data }
    if (data.dueDate) {
      createData.dueDate = new Date(data.dueDate)
    }

    const task = await prisma.task.create({
      data: createData,
      include: {
        contract: {
          include: {
            counterparty: true,
          },
        },
      },
    })

    return NextResponse.json(task)
  } catch (error) {
    return handleError(error)
  }
}
