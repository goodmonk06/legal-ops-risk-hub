import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { CreateCounterpartySchema } from '@/lib/validations'
import { handleError } from '@/lib/errors'

export async function GET() {
  try {
    const counterparties = await prisma.counterparty.findMany({
      orderBy: {
        name: 'asc',
      },
    })

    return NextResponse.json(counterparties)
  } catch (error) {
    return handleError(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const data = CreateCounterpartySchema.parse(body)

    const counterparty = await prisma.counterparty.create({
      data,
    })

    return NextResponse.json(counterparty)
  } catch (error) {
    return handleError(error)
  }
}
