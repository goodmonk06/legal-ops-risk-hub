import Link from 'next/link'
import RiskBadge from '@/components/RiskBadge'

async function getContract(id: string) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
  const res = await fetch(`${baseUrl}/api/contracts/${id}`, {
    cache: 'no-store',
  })

  if (!res.ok) {
    return null
  }

  return res.json()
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

export default async function ContractDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const contract = await getContract(params.id)

  if (!contract) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">契約が見つかりません</p>
        <Link href="/contracts" className="text-blue-600 hover:text-blue-800 mt-4 inline-block">
          契約一覧に戻る
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link
          href="/contracts"
          className="text-sm text-blue-600 hover:text-blue-800 mb-4 inline-block"
        >
          ← 契約一覧に戻る
        </Link>
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{contract.title}</h1>
            <p className="mt-2 text-gray-600">{contract.counterparty.name}</p>
          </div>
          <Link
            href={`/contracts/${contract.id}/edit`}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            編集
          </Link>
        </div>
      </div>

      {/* Contract Info */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">契約情報</h2>
        <dl className="grid grid-cols-2 gap-4">
          <div>
            <dt className="text-sm font-medium text-gray-500">種別</dt>
            <dd className="mt-1 text-sm text-gray-900">
              {contractTypeLabels[contract.type]}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-500">ステータス</dt>
            <dd className="mt-1 text-sm text-gray-900">
              {statusLabels[contract.status]}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-500">開始日</dt>
            <dd className="mt-1 text-sm text-gray-900">
              {new Date(contract.effectiveDate).toLocaleDateString('ja-JP')}
            </dd>
          </div>
          {contract.endDate && (
            <div>
              <dt className="text-sm font-medium text-gray-500">終了日</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {new Date(contract.endDate).toLocaleDateString('ja-JP')}
              </dd>
            </div>
          )}
          <div>
            <dt className="text-sm font-medium text-gray-500">自動更新</dt>
            <dd className="mt-1 text-sm text-gray-900">
              {contract.autoRenew ? 'あり' : 'なし'}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-500">ファイル名</dt>
            <dd className="mt-1 text-sm text-gray-900">
              {contract.originalName}
            </dd>
          </div>
        </dl>
      </div>

      {/* Clause Summaries */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          AI分析結果 - 主要条項
        </h2>
        {contract.clauseSummaries.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p className="mb-2">AI分析中です...</p>
            <p className="text-sm">数分後にページを再読み込みしてください</p>
          </div>
        ) : (
          <div className="space-y-4">
            {contract.clauseSummaries.map((clause: any) => (
              <div
                key={clause.id}
                className="border border-gray-200 rounded-lg p-4"
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-medium text-gray-900">
                    {clause.sectionName}
                  </h3>
                  <RiskBadge level={clause.riskLevel} />
                </div>
                <p className="text-sm text-gray-700 mb-2">{clause.summary}</p>
                {clause.notes && (
                  <div
                    className={`text-sm p-3 rounded ${
                      clause.riskLevel === 'HIGH'
                        ? 'bg-red-50 text-red-800'
                        : clause.riskLevel === 'MEDIUM'
                        ? 'bg-yellow-50 text-yellow-800'
                        : 'bg-gray-50 text-gray-700'
                    }`}
                  >
                    ⚠️ {clause.notes}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tasks */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          関連タスク
        </h2>
        {contract.tasks.length === 0 ? (
          <p className="text-center py-8 text-gray-500">
            タスクはありません
          </p>
        ) : (
          <div className="space-y-3">
            {contract.tasks.map((task: any) => (
              <div
                key={task.id}
                className="flex justify-between items-start p-3 border border-gray-200 rounded"
              >
                <div>
                  <h3 className="font-medium text-gray-900">{task.title}</h3>
                  {task.description && (
                    <p className="text-sm text-gray-600 mt-1">
                      {task.description}
                    </p>
                  )}
                </div>
                {task.dueDate && (
                  <div className="text-sm text-gray-500">
                    {new Date(task.dueDate).toLocaleDateString('ja-JP')}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Counterparty Info */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">相手方情報</h2>
        <dl className="space-y-3">
          <div>
            <dt className="text-sm font-medium text-gray-500">名称</dt>
            <dd className="mt-1 text-sm text-gray-900">
              {contract.counterparty.name}
            </dd>
          </div>
          {contract.counterparty.email && (
            <div>
              <dt className="text-sm font-medium text-gray-500">
                メールアドレス
              </dt>
              <dd className="mt-1 text-sm text-gray-900">
                {contract.counterparty.email}
              </dd>
            </div>
          )}
          {contract.counterparty.phone && (
            <div>
              <dt className="text-sm font-medium text-gray-500">電話番号</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {contract.counterparty.phone}
              </dd>
            </div>
          )}
        </dl>
      </div>
    </div>
  )
}
