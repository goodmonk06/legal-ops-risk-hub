import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const now = new Date()
    const threeMonthsFromNow = new Date()
    threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3)

    // Contracts expiring soon
    const expiringContracts = await prisma.contract.findMany({
      where: {
        status: 'ACTIVE',
        endDate: {
          not: null,
          lte: threeMonthsFromNow,
          gte: now,
        },
      },
      include: {
        counterparty: true,
        _count: {
          select: {
            tasks: true,
          },
        },
      },
      orderBy: {
        endDate: 'asc',
      },
    })

    // High risk contracts
    const highRiskContracts = await prisma.contract.findMany({
      where: {
        status: 'ACTIVE',
        clauseSummaries: {
          some: {
            riskLevel: 'HIGH',
          },
        },
      },
      include: {
        counterparty: true,
        clauseSummaries: {
          where: {
            riskLevel: 'HIGH',
          },
        },
      },
      take: 10,
    })

    // Recent contracts
    const recentContracts = await prisma.contract.findMany({
      take: 5,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        counterparty: true,
      },
    })

    // Pending tasks
    const pendingTasks = await prisma.task.findMany({
      where: {
        status: {
          in: ['PENDING', 'IN_PROGRESS'],
        },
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
      take: 10,
    })

    // Statistics
    const totalContracts = await prisma.contract.count()
    const activeContracts = await prisma.contract.count({
      where: { status: 'ACTIVE' },
    })
    const totalTasks = await prisma.task.count({
      where: { status: { in: ['PENDING', 'IN_PROGRESS'] } },
    })
    const highRiskCount = await prisma.contract.count({
      where: {
        clauseSummaries: {
          some: {
            riskLevel: 'HIGH',
          },
        },
      },
    })

    return NextResponse.json({
      expiringContracts,
      highRiskContracts,
      recentContracts,
      pendingTasks,
      stats: {
        totalContracts,
        activeContracts,
        totalTasks,
        highRiskCount,
      },
    })
  } catch (error) {
    console.error('Error fetching dashboard data:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dashboard data' },
      { status: 500 }
    )
  }
}
