import Link from 'next/link'
import { ContractListItem } from '@/lib/types'

interface ContractCardProps {
  contract: ContractListItem
}

const contractTypeLabels: Record<string, string> = {
  MSA: 'MSA',
  NDA: '秘密保持契約',
  EMPLOYMENT: '雇用契約',
  CONSULTING: '業務委託',
  LEASE: '賃貸借',
  PURCHASE: '売買',
  LICENSE: 'ライセンス',
  PARTNERSHIP: 'パートナーシップ',
  SUBSCRIPTION: 'サブスクリプション',
  OTHER: 'その他',
}

const statusLabels: Record<string, string> = {
  DRAFT: '下書き',
  ACTIVE: '有効',
  EXPIRED: '期限切れ',
  TERMINATED: '終了',
  UNDER_REVIEW: 'レビュー中',
}

const statusColors: Record<string, string> = {
  DRAFT: 'bg-gray-100 text-gray-800',
  ACTIVE: 'bg-green-100 text-green-800',
  EXPIRED: 'bg-red-100 text-red-800',
  TERMINATED: 'bg-gray-100 text-gray-800',
  UNDER_REVIEW: 'bg-yellow-100 text-yellow-800',
}

export default function ContractCard({ contract }: ContractCardProps) {
  const isExpiringSoon =
    contract.endDate &&
    new Date(contract.endDate) < new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)

  return (
    <Link href={`/contracts/${contract.id}`}>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              {contract.title}
            </h3>
            <p className="text-sm text-gray-600">
              {contract.counterparty.name}
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                statusColors[contract.status]
              }`}
            >
              {statusLabels[contract.status]}
            </span>
            {isExpiringSoon && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                期限間近
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-500">種別:</span>
            <span className="ml-2 text-gray-900">
              {contractTypeLabels[contract.type]}
            </span>
          </div>
          <div>
            <span className="text-gray-500">開始日:</span>
            <span className="ml-2 text-gray-900">
              {new Date(contract.effectiveDate).toLocaleDateString('ja-JP')}
            </span>
          </div>
          {contract.endDate && (
            <div>
              <span className="text-gray-500">終了日:</span>
              <span className="ml-2 text-gray-900">
                {new Date(contract.endDate).toLocaleDateString('ja-JP')}
              </span>
            </div>
          )}
          <div>
            <span className="text-gray-500">自動更新:</span>
            <span className="ml-2 text-gray-900">
              {contract.autoRenew ? 'あり' : 'なし'}
            </span>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between text-xs text-gray-500">
          <span>{contract._count.clauseSummaries} 条項</span>
          <span>{contract._count.tasks} タスク</span>
        </div>
      </div>
    </Link>
  )
}
