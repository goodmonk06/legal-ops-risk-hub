# セットアップガイド

## クイックスタート（開発環境）

### 1. PostgreSQLのセットアップ

#### Dockerを使う場合（推奨）

```bash
docker run --name legal-ops-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=legal_ops_db \
  -p 5432:5432 \
  -d postgres:14
```

#### macOSでHomebrewを使う場合

```bash
brew install postgresql@14
brew services start postgresql@14
createdb legal_ops_db
```

### 2. Cloudflare R2のセットアップ（無料枠あり）

1. [Cloudflare Dashboard](https://dash.cloudflare.com/)にログイン
2. R2 → バケット作成 → `legal-contracts`
3. R2 API トークンを作成
4. `.env.local`に設定

または、AWS S3を使用する場合：

```bash
# AWS CLIでS3バケットを作成
aws s3 mb s3://legal-contracts
```

### 3. OpenAI APIキーの取得

1. [OpenAI Platform](https://platform.openai.com/)でアカウント作成
2. API Keys → Create new secret key
3. `.env.local`に設定

### 4. 環境変数の設定

```bash
cp .env.example .env.local
# .env.localを編集して各値を設定
```

### 5. データベースのマイグレーション

```bash
npm install
npm run db:generate
npm run db:push
```

### 6. 開発サーバーの起動

```bash
npm run dev
```

→ http://localhost:3000 を開く

## トラブルシューティング

### データベース接続エラー

```
Error: Can't reach database server at `localhost:5432`
```

→ PostgreSQLが起動しているか確認

```bash
# Docker使用の場合
docker ps | grep postgres

# macOS Homebrewの場合
brew services list | grep postgresql
```

### OpenAI APIエラー

```
Error: Invalid API key
```

→ `.env.local`のOpenAI APIキーを確認

### S3/R2接続エラー

```
Error: Access Denied
```

→ S3/R2のアクセスキーとバケット名を確認
→ バケットのCORS設定を確認

## 本番環境へのデプロイ

### Vercelへのデプロイ

1. [Vercel](https://vercel.com)でアカウント作成
2. リポジトリをインポート
3. 環境変数を設定
4. デプロイ

### データベース

- [Supabase](https://supabase.com) (PostgreSQL無料枠)
- [Neon](https://neon.tech) (サーバーレスPostgreSQL)
- [Railway](https://railway.app)

### ストレージ

- Cloudflare R2 (無料枠10GB/月)
- AWS S3
- Vercel Blob

## コスト目安

### 小規模利用（月間100契約アップロード）

- PostgreSQL: $0（Supabase無料枠）
- ストレージ: $0（Cloudflare R2無料枠）
- OpenAI API: ~$5（契約100件×$0.05/件）
- ホスティング: $0（Vercel無料枠）

**合計: 月額 $5程度**

### 中規模利用（月間1000契約）

- PostgreSQL: $0-25
- ストレージ: $0-5
- OpenAI API: ~$50
- ホスティング: $20

**合計: 月額 $70-100程度**
