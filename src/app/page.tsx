import Link from 'next/link'
import ContractCard from '@/components/ContractCard'
import RiskBadge from '@/components/RiskBadge'

async function getDashboardData() {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
  const res = await fetch(`${baseUrl}/api/dashboard`, {
    cache: 'no-store',
  })

  if (!res.ok) {
    return null
  }

  return res.json()
}

export default async function DashboardPage() {
  const data = await getDashboardData()

  if (!data) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">
          ダッシュボードデータの読み込みに失敗しました
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">ダッシュボード</h1>
        <p className="mt-2 text-gray-600">
          契約書の管理とリスク分析を一元管理
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-sm font-medium text-gray-500">総契約数</div>
          <div className="mt-2 text-3xl font-bold text-gray-900">
            {data.stats.totalContracts}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-sm font-medium text-gray-500">有効契約</div>
          <div className="mt-2 text-3xl font-bold text-green-600">
            {data.stats.activeContracts}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-sm font-medium text-gray-500">
            未完了タスク
          </div>
          <div className="mt-2 text-3xl font-bold text-blue-600">
            {data.stats.totalTasks}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-sm font-medium text-gray-500">高リスク契約</div>
          <div className="mt-2 text-3xl font-bold text-red-600">
            {data.stats.highRiskCount}
          </div>
        </div>
      </div>

      {/* Expiring Contracts */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-900">
            期限間近の契約（3ヶ月以内）
          </h2>
        </div>
        {data.expiringContracts.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center text-gray-500">
            期限が近い契約はありません
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.expiringContracts.map((contract: any) => (
              <ContractCard key={contract.id} contract={contract} />
            ))}
          </div>
        )}
      </div>

      {/* High Risk Contracts */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-900">高リスク契約</h2>
          <Link
            href="/contracts"
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            すべて見る →
          </Link>
        </div>
        {data.highRiskContracts.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center text-gray-500">
            高リスク契約はありません
          </div>
        ) : (
          <div className="space-y-4">
            {data.highRiskContracts.map((contract: any) => (
              <div
                key={contract.id}
                className="bg-white rounded-lg shadow-sm border border-red-200 p-6"
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <Link
                      href={`/contracts/${contract.id}`}
                      className="text-lg font-semibold text-gray-900 hover:text-blue-600"
                    >
                      {contract.title}
                    </Link>
                    <p className="text-sm text-gray-600 mt-1">
                      {contract.counterparty.name}
                    </p>
                  </div>
                  <RiskBadge level="HIGH" />
                </div>
                <div className="mt-4 space-y-2">
                  {contract.clauseSummaries.map((clause: any) => (
                    <div
                      key={clause.id}
                      className="text-sm bg-red-50 p-3 rounded"
                    >
                      <div className="font-medium text-gray-900">
                        {clause.sectionName}
                      </div>
                      <div className="text-gray-600 mt-1">
                        {clause.summary}
                      </div>
                      {clause.notes && (
                        <div className="text-red-700 mt-1">
                          ⚠️ {clause.notes}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pending Tasks */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-900">
            未完了タスク
          </h2>
          <Link
            href="/tasks"
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            すべて見る →
          </Link>
        </div>
        {data.pendingTasks.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center text-gray-500">
            未完了タスクはありません
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 divide-y">
            {data.pendingTasks.map((task: any) => (
              <div key={task.id} className="p-4 hover:bg-gray-50">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-medium text-gray-900">{task.title}</h3>
                    {task.contract && (
                      <Link
                        href={`/contracts/${task.contract.id}`}
                        className="text-sm text-blue-600 hover:text-blue-800 mt-1"
                      >
                        {task.contract.title}
                      </Link>
                    )}
                    {task.description && (
                      <p className="text-sm text-gray-600 mt-1">
                        {task.description}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    {task.dueDate && (
                      <div className="text-sm text-gray-500">
                        期限:{' '}
                        {new Date(task.dueDate).toLocaleDateString('ja-JP')}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
