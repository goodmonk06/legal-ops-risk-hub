import OpenAI from 'openai'
import { RiskLevel } from '@prisma/client'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export interface ClauseSummaryResult {
  sectionName: string
  summary: string
  riskLevel: RiskLevel
  notes?: string
}

export async function analyzeContractWithAI(
  contractText: string,
  contractTitle: string
): Promise<ClauseSummaryResult[]> {
  const prompt = `あなたは契約書のリスク分析の専門家です。以下の契約書を分析し、重要な条項を抽出してください。

契約書タイトル: ${contractTitle}

契約書本文:
${contractText.substring(0, 10000)} // Limit to avoid token limits

以下のJSON形式で、重要な条項を抽出してください（最大10個）:
[
  {
    "sectionName": "条項名（例：契約期間、解除条件、損害賠償など）",
    "summary": "その条項の内容を2-3文で要約",
    "riskLevel": "LOW" | "MEDIUM" | "HIGH",
    "notes": "リスクや注意点があれば記載"
  }
]

リスクレベルの判断基準:
- HIGH: 多額の損害賠償、一方的に不利な条件、曖昧な解除条件など
- MEDIUM: 自動更新条項、標準的でない支払条件など
- LOW: 一般的な条項、リスクが低いもの

必ずJSON配列のみを返してください。説明文は不要です。`

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content:
            'あなたは契約書分析の専門家です。与えられた契約書から重要な条項を抽出し、リスクレベルを判定します。必ずJSON形式で回答してください。',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    })

    const content = completion.choices[0]?.message?.content
    if (!content) {
      throw new Error('No response from OpenAI')
    }

    // Parse the response
    let parsed: any
    try {
      parsed = JSON.parse(content)
    } catch (e) {
      console.error('Failed to parse OpenAI response:', content)
      throw new Error('Invalid JSON response from OpenAI')
    }

    // Handle both array and object with array property
    const clauses = Array.isArray(parsed) ? parsed : parsed.clauses || []

    return clauses.map((clause: any) => ({
      sectionName: clause.sectionName || 'Unknown Section',
      summary: clause.summary || '',
      riskLevel: (clause.riskLevel as RiskLevel) || 'LOW',
      notes: clause.notes,
    }))
  } catch (error) {
    console.error('OpenAI API error:', error)
    // Return a fallback summary if AI fails
    return [
      {
        sectionName: '自動抽出失敗',
        summary:
          'AI分析に失敗しました。手動で契約書を確認してください。',
        riskLevel: 'MEDIUM',
        notes: 'OpenAI APIエラーが発生しました',
      },
    ]
  }
}

export async function generateContractSummary(
  contractText: string
): Promise<string> {
  const prompt = `以下の契約書の内容を3-5文で簡潔に要約してください：\n\n${contractText.substring(0, 5000)}`

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: '契約書の内容を簡潔に要約してください。',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.3,
    })

    return completion.choices[0]?.message?.content || '要約を生成できませんでした'
  } catch (error) {
    console.error('OpenAI API error:', error)
    return '要約の生成に失敗しました'
  }
}
