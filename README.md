# Legal Ops Risk Hub

> 契約書の一元管理とAIによるリスク分析プラットフォーム

## ⚠️ 重要な免責事項

**本システムは契約書の管理と参考情報の提供を目的としたツールです。**

- 本システムは**法的助言を提供するものではありません**
- AI分析結果はあくまで参考情報であり、法的な判断の代替とはなりません
- 重要な法的判断は必ず弁護士等の専門家にご相談ください
- AI分析の精度は100%ではなく、誤った分析結果が出力される可能性があります

---

## 📋 Overview

Legal Ops Risk Hubは、個人・法人が日常的に扱う契約書を一元管理し、AIで自動分析することで、契約の期限管理やリスク把握を支援するプラットフォームです。

### 主な特徴

- **PDF自動分析**: アップロードしたPDFから主要条項を自動抽出
- **AIリスク判定**: OpenAI APIで契約条項のリスクレベルを自動判定（高・中・低）
- **期限管理**: 3ヶ月以内に期限が切れる契約を自動抽出
- **タスク管理**: 契約ごとのToDo管理（「更新検討」「条件交渉」など）
- **一元管理**: 散在する契約書をまとめて管理

---

## 🏗️ Tech Stack

| Category | Technology |
|----------|------------|
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS |
| **Backend** | Next.js API Routes, Prisma ORM |
| **Database** | PostgreSQL 14+ |
| **Storage** | S3/R2 互換ストレージ（AWS S3, Cloudflare R2など） |
| **AI/ML** | OpenAI API (GPT-4o-mini) |
| **PDF Processing** | pdf-parse |
| **Validation** | Zod |
| **Testing** | Vitest |
| **DevOps** | Docker, Docker Compose |

---

## 🗃️ Domain Model

### Core Entities

```
Counterparty (相手方)
├─ name: string
├─ email?: string
├─ phone?: string
└─ contracts: Contract[]

Contract (契約)
├─ title: string
├─ type: ContractType (MSA, NDA, CONSULTING, etc.)
├─ status: ContractStatus (ACTIVE, EXPIRED, etc.)
├─ effectiveDate: Date
├─ endDate?: Date
├─ autoRenew: boolean
├─ storageKey: string (S3 key)
├─ counterparty: Counterparty
├─ clauseSummaries: ClauseSummary[]
└─ tasks: Task[]

ClauseSummary (条項サマリ)
├─ sectionName: string
├─ summary: string
├─ riskLevel: LOW | MEDIUM | HIGH
├─ notes?: string
└─ contract: Contract

Task (タスク)
├─ title: string
├─ description?: string
├─ dueDate?: Date
├─ status: PENDING | IN_PROGRESS | COMPLETED | CANCELLED
├─ priority: LOW | MEDIUM | HIGH | URGENT
└─ contract?: Contract
```

### Key Relationships

- **Counterparty** → **Contract**: 1対多（1つの相手方が複数の契約を持つ）
- **Contract** → **ClauseSummary**: 1対多（1つの契約が複数の条項サマリを持つ）
- **Contract** → **Task**: 1対多（1つの契約が複数のタスクを持つ）

---

## 🚀 Getting Started

### Requirements

- **Node.js**: 20.x以上
- **PostgreSQL**: 14.x以上
- **Docker**: 最新版（推奨）
- **OpenAI APIキー**: [OpenAI Platform](https://platform.openai.com/)で取得
- **S3互換ストレージ**: AWS S3、Cloudflare R2、MinIOなど

### Quick Start with Docker (推奨)

1. **リポジトリをクローン**

```bash
git clone https://github.com/yourusername/legal-ops-risk-hub.git
cd legal-ops-risk-hub
```

2. **環境変数を設定**

```bash
cp .env.example .env
# .envファイルを編集して以下を設定:
# - OPENAI_API_KEY (必須)
# - S3関連の設定 (開発環境ではMinIOを使用可能)
```

3. **Dockerで起動**

```bash
# すべてのサービスを起動（PostgreSQL, MinIO, アプリ）
npm run docker:up

# ログを確認
npm run docker:logs
```

4. **データベースをセットアップ**

```bash
# Prismaクライアントを生成
npm run db:generate

# マイグレーション実行
npm run db:push

# デモデータを投入
npm run db:seed
```

5. **アプリにアクセス**

```
http://localhost:3000
```

MinIO（ローカルS3）の管理画面:
```
http://localhost:9001
ユーザー名: minioadmin
パスワード: minioadmin123
```

### Local Development (Docker なし)

1. **PostgreSQLを起動**

```bash
# Dockerの場合
docker run --name legal-ops-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=legal_ops_db \
  -p 5432:5432 \
  -d postgres:14

# またはローカルインストール
brew install postgresql@14
brew services start postgresql@14
createdb legal_ops_db
```

2. **環境変数を設定**

```bash
cp .env.example .env
# DATABASE_URL を編集
```

3. **依存関係をインストール**

```bash
npm install
```

4. **データベースをセットアップ**

```bash
npm run db:generate
npm run db:push
npm run db:seed
```

5. **開発サーバーを起動**

```bash
npm run dev
```

---

## 📖 Example Flow

### 完全な垂直スライス: 契約管理フロー

Legal Ops Risk Hubは、以下のエンドツーエンドフローを提供します：

#### 1. **契約アップロード** (`/contracts/new`)

```
ユーザー → PDFファイル選択
       → 契約情報入力（タイトル、相手方、種別、期間）
       → アップロード
```

**バックエンド処理:**
- バリデーション（Zod）
- S3にPDFアップロード
- PDFからテキスト抽出（pdf-parse）
- OpenAI APIで条項分析（バックグラウンド）
- データベースに保存

**API**: `POST /api/contracts/upload`

#### 2. **契約一覧表示** (`/contracts`)

```
表示内容:
- 全契約のカード表示
- 種別、ステータス、期限でフィルタ
- 期限間近の契約をハイライト
```

**API**: `GET /api/contracts`

#### 3. **契約詳細表示** (`/contracts/[id]`)

```
表示内容:
- 契約の基本情報
- AI分析結果（条項サマリ + リスクレベル）
- 相手方情報
- 関連タスク
```

**API**: `GET /api/contracts/[id]`

#### 4. **契約編集** (`/contracts/[id]/edit`)

```
編集可能項目:
- タイトル
- 契約種別
- ステータス
- 開始日・終了日
- 自動更新フラグ
```

**API**: `PATCH /api/contracts/[id]`

#### 5. **ダッシュボード** (`/`)

```
表示内容:
- 統計情報（総契約数、有効契約、未完了タスク、高リスク契約）
- 期限間近の契約（3ヶ月以内）
- 高リスク契約
- 未完了タスク
```

**API**: `GET /api/dashboard`

### デモデータで試す

`npm run db:seed` で投入されるデモデータ:

- **AWS利用契約** (SUBSCRIPTION): 自動更新あり、2025年1月期限
- **ACME社とのNDA** (NDA): 高リスク条項あり（損害賠償上限なし）
- **山田氏との業務委託契約** (CONSULTING): 2024年9月期限

デモタスク:
- AWS料金の確認
- 契約更新検討
- 情報管理体制の確認

---

## 🧪 Testing

```bash
# すべてのテストを実行
npm test

# ウォッチモードで実行
npm run test:watch

# UIモードで実行（ブラウザ）
npx vitest --ui
```

### テスト対象

- **Validation**: Zodスキーマのバリデーションテスト
- **Error Handling**: エラーハンドラーの動作テスト

---

## 🛠️ Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | 開発サーバー起動（http://localhost:3000） |
| `npm run build` | 本番ビルド |
| `npm start` | 本番サーバー起動 |
| `npm test` | テスト実行 |
| `npm run lint` | ESLintでコード検証 |
| `npm run db:generate` | Prismaクライアント生成 |
| `npm run db:push` | データベーススキーマを同期 |
| `npm run db:migrate` | マイグレーション作成・実行 |
| `npm run db:seed` | デモデータを投入 |
| `npm run db:reset` | データベースをリセット |
| `npm run db:studio` | Prisma Studio起動 |
| `npm run docker:up` | Dockerコンテナ起動 |
| `npm run docker:down` | Dockerコンテナ停止 |
| `npm run docker:logs` | Dockerログ表示 |

---

## 🌟 Future Extensions

### Phase 3: 認証とマルチテナント
- [ ] ユーザー認証（NextAuth.js）
- [ ] 組織・チーム機能
- [ ] ロールベースアクセス制御

### Phase 4: 高度な分析機能
- [ ] 契約書の全文検索（Elasticsearch）
- [ ] 契約書比較機能
- [ ] カスタムレポート生成
- [ ] メール通知（期限アラート）

### Phase 5: モバイル対応
- [ ] レスポンシブデザインの改善
- [ ] PWA対応
- [ ] モバイルアプリ（React Native）

### Phase 6: エコシステム連携
- [ ] DocuSign連携
- [ ] Slack/Teams通知
- [ ] Google Drive/Dropboxインポート
- [ ] エクスポート機能（CSV、PDF）

---

## 🔒 Security & Privacy

### データの取り扱い

- **契約PDF**: S3互換ストレージに暗号化保存
- **データベース**: PostgreSQLで管理
- **OpenAI API**: テキスト抽出後の契約内容を送信

### 注意事項

- OpenAIのデータ保持ポリシーを確認してください
- 機密性の高い契約書をアップロードする前に、組織のセキュリティポリシーを確認してください
- 本番環境では必ずHTTPSを使用してください
- 環境変数（`.env`）は絶対にGitにコミットしないでください

---

## 📝 License

MIT License

---

## 🤝 Contributing

プルリクエスト歓迎！以下の流れでお願いします：

1. このリポジトリをフォーク
2. 新しいブランチを作成 (`git checkout -b feature/amazing-feature`)
3. 変更をコミット (`git commit -m 'Add amazing feature'`)
4. ブランチにプッシュ (`git push origin feature/amazing-feature`)
5. プルリクエストを作成

---

## 📧 Support

質問・要望・バグ報告は[Issues](https://github.com/yourusername/legal-ops-risk-hub/issues)へ

---

**再度の注意**: 本システムは法的助言を提供するものではありません。重要な法的判断は必ず専門家にご相談ください。
