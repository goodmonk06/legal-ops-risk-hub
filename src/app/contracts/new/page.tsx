'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function NewContractPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [counterparties, setCounterparties] = useState<any[]>([])
  const [showNewCounterparty, setShowNewCounterparty] = useState(false)

  useEffect(() => {
    fetchCounterparties()
  }, [])

  const fetchCounterparties = async () => {
    try {
      const res = await fetch('/api/counterparties')
      const data = await res.json()
      setCounterparties(data)
    } catch (error) {
      console.error('Failed to fetch counterparties:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)

    try {
      // Create counterparty if new
      if (showNewCounterparty) {
        const counterpartyRes = await fetch('/api/counterparties', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formData.get('newCounterpartyName'),
            email: formData.get('newCounterpartyEmail'),
          }),
        })

        const counterparty = await counterpartyRes.json()
        formData.set('counterpartyId', counterparty.id)
        formData.delete('newCounterpartyName')
        formData.delete('newCounterpartyEmail')
      }

      const res = await fetch('/api/contracts/upload', {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) {
        throw new Error('Upload failed')
      }

      const contract = await res.json()
      router.push(`/contracts/${contract.id}`)
    } catch (error) {
      console.error('Error uploading contract:', error)
      alert('契約書のアップロードに失敗しました')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">契約書をアップロード</h1>
        <p className="mt-2 text-gray-600">
          PDFファイルをアップロードすると、自動的にAI分析が実行されます
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white shadow-sm rounded-lg p-6 space-y-6">
        {/* File Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            契約書PDF <span className="text-red-500">*</span>
          </label>
          <input
            type="file"
            name="file"
            accept=".pdf"
            required
            className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 focus:outline-none"
          />
        </div>

        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            契約タイトル <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="title"
            required
            placeholder="例: AWS利用契約"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Counterparty */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            相手方 <span className="text-red-500">*</span>
          </label>
          {!showNewCounterparty ? (
            <div className="space-y-2">
              <select
                name="counterpartyId"
                required={!showNewCounterparty}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">選択してください</option>
                {counterparties.map((cp) => (
                  <option key={cp.id} value={cp.id}>
                    {cp.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setShowNewCounterparty(true)}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                + 新しい相手方を追加
              </button>
            </div>
          ) : (
            <div className="space-y-3 p-4 bg-gray-50 rounded-md">
              <input
                type="text"
                name="newCounterpartyName"
                placeholder="会社名・個人名"
                required={showNewCounterparty}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="email"
                name="newCounterpartyEmail"
                placeholder="メールアドレス（任意）"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={() => setShowNewCounterparty(false)}
                className="text-sm text-gray-600 hover:text-gray-800"
              >
                既存の相手方から選択
              </button>
            </div>
          )}
        </div>

        {/* Contract Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            契約種別 <span className="text-red-500">*</span>
          </label>
          <select
            name="type"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">選択してください</option>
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

        {/* Dates */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              開始日 <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              name="effectiveDate"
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
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Auto Renew */}
        <div className="flex items-center">
          <input
            type="checkbox"
            name="autoRenew"
            value="true"
            id="autoRenew"
            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          <label htmlFor="autoRenew" className="ml-2 text-sm text-gray-700">
            自動更新あり
          </label>
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-4 pt-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            キャンセル
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'アップロード中...' : 'アップロード'}
          </button>
        </div>
      </form>

      <div className="mt-6 p-4 bg-blue-50 border-l-4 border-blue-400 rounded">
        <h3 className="text-sm font-medium text-blue-800 mb-2">
          アップロード後の処理
        </h3>
        <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
          <li>PDFからテキストを自動抽出します</li>
          <li>OpenAI APIで主要条項を分析します</li>
          <li>リスクレベルを自動判定します</li>
          <li>結果は契約詳細ページで確認できます（処理には1-2分かかります）</li>
        </ul>
      </div>
    </div>
  )
}
