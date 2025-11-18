import Link from 'next/link'
import ContractCard from '@/components/ContractCard'

async function getContracts() {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
  const res = await fetch(`${baseUrl}/api/contracts`, {
    cache: 'no-store',
  })

  if (!res.ok) {
    return []
  }

  return res.json()
}

export default async function ContractsPage() {
  const contracts = await getContracts()

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">契約一覧</h1>
          <p className="mt-2 text-gray-600">
            全 {contracts.length} 件の契約
          </p>
        </div>
        <Link
          href="/contracts/new"
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          新規アップロード
        </Link>
      </div>

      {contracts.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <div className="text-gray-400 text-6xl mb-4">📄</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            契約がまだありません
          </h3>
          <p className="text-gray-600 mb-6">
            最初の契約書をアップロードして始めましょう
          </p>
          <Link
            href="/contracts/new"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            契約をアップロード
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {contracts.map((contract: any) => (
            <ContractCard key={contract.id} contract={contract} />
          ))}
        </div>
      )}
    </div>
  )
}
