import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { UpdateContractSchema } from '@/lib/validations'
import { handleError, AppError } from '@/lib/errors'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const contract = await prisma.contract.findUnique({
      where: { id: params.id },
      include: {
        counterparty: true,
        clauseSummaries: {
          orderBy: {
            createdAt: 'asc',
          },
        },
        tasks: {
          orderBy: {
            dueDate: 'asc',
          },
        },
      },
    })

    if (!contract) {
      throw new AppError(404, '契約が見つかりません', 'NOT_FOUND')
    }

    return NextResponse.json(contract)
  } catch (error) {
    return handleError(error)
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const data = UpdateContractSchema.parse(body)

    // Convert date strings to Date objects if present
    const updateData: any = { ...data }
    if (data.effectiveDate) {
      updateData.effectiveDate = new Date(data.effectiveDate)
    }
    if (data.endDate) {
      updateData.endDate = new Date(data.endDate)
    }

    const contract = await prisma.contract.update({
      where: { id: params.id },
      data: updateData,
      include: {
        counterparty: true,
        clauseSummaries: true,
        tasks: true,
      },
    })

    return NextResponse.json(contract)
  } catch (error) {
    return handleError(error)
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.contract.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    return handleError(error)
  }
}
