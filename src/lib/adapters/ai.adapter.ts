/**
 * AI Adapter Interface
 *
 * Allows pluggable AI providers (OpenAI, Anthropic, local models, etc.)
 */

import { RiskLevel } from '@prisma/client'

export interface ClauseAnalysisResult {
  sectionName: string
  summary: string
  riskLevel: RiskLevel
  notes?: string
  confidence?: number
}

export interface IAIAdapter {
  /**
   * Analyze contract text and extract clause summaries
   */
  analyzeContract(
    contractText: string,
    contractTitle: string
  ): Promise<ClauseAnalysisResult[]>

  /**
   * Generate a summary of the contract
   */
  generateSummary(contractText: string): Promise<string>

  /**
   * Compare two contracts and identify differences
   */
  compareContracts?(
    contract1Text: string,
    contract2Text: string
  ): Promise<{ differences: string[]; summary: string }>

  /**
   * Extract specific information from contract
   */
  extractInformation?(
    contractText: string,
    query: string
  ): Promise<string>

  /**
   * Get adapter name
   */
  getName(): string

  /**
   * Check if adapter is configured
   */
  isConfigured(): boolean
}

/**
 * OpenAI adapter implementation
 */
export class OpenAIAdapter implements IAIAdapter {
  private openai: any
  private model: string

  constructor(apiKey: string, model: string = 'gpt-4o-mini') {
    if (!apiKey) {
      throw new Error('OpenAI API key is required')
    }

    const OpenAI = require('openai')
    this.openai = new OpenAI({ apiKey })
    this.model = model
  }

  getName(): string {
    return 'openai'
  }

  isConfigured(): boolean {
    return !!this.openai
  }

  async analyzeContract(
    contractText: string,
    contractTitle: string
  ): Promise<ClauseAnalysisResult[]> {
    const prompt = `あなたは契約書のリスク分析の専門家です。以下の契約書を分析し、重要な条項を抽出してください。

契約書タイトル: ${contractTitle}

契約書本文:
${contractText.substring(0, 10000)}

以下のJSON形式で、重要な条項を抽出してください（最大10個）:
{
  "clauses": [
    {
      "sectionName": "条項名（例：契約期間、解除条件、損害賠償など）",
      "summary": "その条項の内容を2-3文で要約",
      "riskLevel": "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
      "notes": "リスクや注意点があれば記載",
      "confidence": 0.0-1.0 (分析の信頼度)
    }
  ]
}

リスクレベルの判断基準:
- CRITICAL: 重大な法的リスク、事業継続に関わる条項
- HIGH: 多額の損害賠償、一方的に不利な条件、曖昧な解除条件など
- MEDIUM: 自動更新条項、標準的でない支払条件など
- LOW: 一般的な条項、リスクが低いもの

必ずJSON形式のみを返してください。`

    try {
      const completion = await this.openai.chat.completions.create({
        model: this.model,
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

      const parsed = JSON.parse(content)
      const clauses = parsed.clauses || []

      return clauses.map((clause: any) => ({
        sectionName: clause.sectionName || 'Unknown Section',
        summary: clause.summary || '',
        riskLevel: (clause.riskLevel as RiskLevel) || 'LOW',
        notes: clause.notes,
        confidence: clause.confidence || 0.5,
      }))
    } catch (error) {
      console.error('OpenAI API error:', error)
      return [
        {
          sectionName: '自動抽出失敗',
          summary:
            'AI分析に失敗しました。手動で契約書を確認してください。',
          riskLevel: 'MEDIUM',
          notes: 'OpenAI APIエラーが発生しました',
          confidence: 0,
        },
      ]
    }
  }

  async generateSummary(contractText: string): Promise<string> {
    const prompt = `以下の契約書の内容を3-5文で簡潔に要約してください：\n\n${contractText.substring(0, 5000)}`

    try {
      const completion = await this.openai.chat.completions.create({
        model: this.model,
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

      return (
        completion.choices[0]?.message?.content || '要約を生成できませんでした'
      )
    } catch (error) {
      console.error('OpenAI API error:', error)
      return '要約の生成に失敗しました'
    }
  }

  async compareContracts(
    contract1Text: string,
    contract2Text: string
  ): Promise<{ differences: string[]; summary: string }> {
    const prompt = `以下の2つの契約書を比較し、主な違いを抽出してください。

契約書1:
${contract1Text.substring(0, 5000)}

契約書2:
${contract2Text.substring(0, 5000)}

以下のJSON形式で回答してください:
{
  "differences": ["違い1", "違い2", ...],
  "summary": "全体的な違いの要約"
}`

    try {
      const completion = await this.openai.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: '契約書を比較し、違いを明確に説明してください。',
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

      return JSON.parse(content)
    } catch (error) {
      console.error('OpenAI API error:', error)
      return {
        differences: [],
        summary: '比較に失敗しました',
      }
    }
  }

  async extractInformation(
    contractText: string,
    query: string
  ): Promise<string> {
    const prompt = `以下の契約書から「${query}」に関する情報を抽出してください：\n\n${contractText.substring(0, 5000)}`

    try {
      const completion = await this.openai.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: '契約書から指定された情報を正確に抽出してください。',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.2,
      })

      return (
        completion.choices[0]?.message?.content ||
        '情報を抽出できませんでした'
      )
    } catch (error) {
      console.error('OpenAI API error:', error)
      return '情報抽出に失敗しました'
    }
  }
}

/**
 * Mock AI adapter for testing
 */
export class MockAIAdapter implements IAIAdapter {
  getName(): string {
    return 'mock'
  }

  isConfigured(): boolean {
    return true
  }

  async analyzeContract(): Promise<ClauseAnalysisResult[]> {
    return [
      {
        sectionName: 'モック条項',
        summary: 'これはテスト用のモックデータです',
        riskLevel: 'LOW',
        confidence: 1.0,
      },
    ]
  }

  async generateSummary(): Promise<string> {
    return 'これはモックの要約です'
  }
}
