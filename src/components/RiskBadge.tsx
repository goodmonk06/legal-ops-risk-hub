import { RiskLevel } from '@prisma/client'

interface RiskBadgeProps {
  level: RiskLevel
}

const riskConfig = {
  LOW: {
    label: '低リスク',
    className: 'bg-green-100 text-green-800',
  },
  MEDIUM: {
    label: '中リスク',
    className: 'bg-yellow-100 text-yellow-800',
  },
  HIGH: {
    label: '高リスク',
    className: 'bg-red-100 text-red-800',
  },
}

export default function RiskBadge({ level }: RiskBadgeProps) {
  const config = riskConfig[level]

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.className}`}
    >
      {config.label}
    </span>
  )
}
