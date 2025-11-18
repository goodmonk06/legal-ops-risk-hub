'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function EditContractPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [contract, setContract] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchContract()
  }, [])

  const fetchContract = async () => {
    try {
      const res = await fetch(`/api/contracts/${params.id}`)
      if (!res.ok) throw new Error('契約の読み込みに失敗しました')
      const data = await res.json()
      setContract(data)
    } catch (err) {
      setError('契約の読み込みに失敗しました')
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    const data = {
      title: formData.get('title'),
      type: formData.get('type'),
      effectiveDate: new Date(formData.get('effectiveDate') as string).toISOString(),
      endDate: formData.get('endDate')
        ? new Date(formData.get('endDate') as string).toISOString()
        : null,
      autoRenew: formData.get('autoRenew') === 'on',
      status: formData.get('status'),
    }

    try {
      const res = await fetch(`/api/contracts/${params.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.error?.message || '更新に失敗しました')
      }

      router.push(`/contracts/${params.id}`)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (!contract) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">読み込み中...</p>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <Link
          href={`/contracts/${params.id}`}
          className="text-sm text-blue-600 hover:text-blue-800 mb-4 inline-block"
        >
          ← 契約詳細に戻る
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">契約情報を編集</h1>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-400 text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white shadow-sm rounded-lg p-6 space-y-6">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            契約タイトル <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="title"
            defaultValue={contract.title}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Contract Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            契約種別 <span className="text-red-500">*</span>
          </label>
          <select
            name="type"
            defaultValue={contract.type}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="MSA">MSA (Master Service Agreement)</option>
            <option value="NDA">秘密保持契約 (NDA)</option>
            <option value="EMPLOYMENT">雇用契約</option>
            <option value="CONSULTING">業務委託契約</option>
            <option value="LEASE">賃貸借契約</option>
            <option value="PURCHASE">売買契約</option>
            <option value="LICENSE">ライセンス契約</option>
            <option value="PARTNERSHIP">パートナーシップ契約</option>
            <option value="SUBSCRIPTION">サブスクリプション契約</option>
            <option value="OTHER">その他</option>
          </select>
        </div>

        {/* Status */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            ステータス <span className="text-red-500">*</span>
          </label>
          <select
            name="status"
            defaultValue={contract.status}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="DRAFT">下書き</option>
            <option value="ACTIVE">有効</option>
            <option value="EXPIRED">期限切れ</option>
            <option value="TERMINATED">終了</option>
            <option value="UNDER_REVIEW">レビュー中</option>
          </select>
        </div>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              開始日 <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              name="effectiveDate"
              defaultValue={new Date(contract.effectiveDate).toISOString().split('T')[0]}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              終了日
            </label>
            <input
              type="date"
              name="endDate"
              defaultValue={
                contract.endDate
                  ? new Date(contract.endDate).toISOString().split('T')[0]
                  : ''
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Auto Renew */}
        <div className="flex items-center">
          <input
            type="checkbox"
            name="autoRenew"
            defaultChecked={contract.autoRenew}
            id="autoRenew"
            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          <label htmlFor="autoRenew" className="ml-2 text-sm text-gray-700">
            自動更新あり
          </label>
        </div>

        {/* Info */}
        <div className="bg-gray-50 p-4 rounded-md">
          <p className="text-sm text-gray-600">
            相手方: <strong>{contract.counterparty.name}</strong>
          </p>
          <p className="text-sm text-gray-600 mt-1">
            ファイル: {contract.originalName}
          </p>
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-4 pt-4">
          <Link
            href={`/contracts/${params.id}`}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            キャンセル
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? '更新中...' : '更新する'}
          </button>
        </div>
      </form>
    </div>
  )
}
