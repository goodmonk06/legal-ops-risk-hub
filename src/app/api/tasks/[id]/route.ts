import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { UpdateTaskSchema } from '@/lib/validations'
import { handleError } from '@/lib/errors'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const data = UpdateTaskSchema.parse(body)

    // Convert date string to Date if present
    const updateData: any = { ...data }
    if (data.dueDate) {
      updateData.dueDate = new Date(data.dueDate)
    }

    const task = await prisma.task.update({
      where: { id: params.id },
      data: updateData,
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

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.task.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    return handleError(error)
  }
}
