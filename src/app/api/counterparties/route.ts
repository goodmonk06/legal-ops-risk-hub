import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const counterparties = await prisma.counterparty.findMany({
      orderBy: {
        name: 'asc',
      },
    })

    return NextResponse.json(counterparties)
  } catch (error) {
    console.error('Error fetching counterparties:', error)
    return NextResponse.json(
      { error: 'Failed to fetch counterparties' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const counterparty = await prisma.counterparty.create({
      data: body,
    })

    return NextResponse.json(counterparty)
  } catch (error) {
    console.error('Error creating counterparty:', error)
    return NextResponse.json(
      { error: 'Failed to create counterparty' },
      { status: 500 }
    )
  }
}
