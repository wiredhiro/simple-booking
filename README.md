# Simple Booking - 予約管理システム

美容室・サロン向けのシンプルで使いやすい予約管理システム。

## 機能

- **公開予約ページ** - カレンダーUIで顧客が簡単に予約
- **予約管理** - 予約一覧・ステータス変更（未確認/確認済み/完了/キャンセル）
- **ダッシュボード** - 今日の予約・統計情報
- **スタッフ管理** - スタッフの追加・編集・勤務スケジュール設定
- **サービス管理** - メニュー・料金・所要時間の設定
- **認証** - メール/パスワードによるログイン・登録

## 技術スタック

| カテゴリ | 技術 |
|---------|------|
| フレームワーク | Next.js 14 (App Router) |
| 言語 | TypeScript |
| スタイリング | Tailwind CSS |
| UIコンポーネント | shadcn/ui |
| データベース | SQLite + Prisma |
| 認証 | NextAuth.js v5 |

## セットアップ

```bash
# 依存関係のインストール
npm install

# データベースの初期化
npm run db:push

# シードデータの投入（デモ用）
npm run db:seed

# 開発サーバーの起動
npm run dev
```

http://localhost:3000 でアクセス

## デモアカウント

- **Email**: demo@example.com
- **Password**: password123
- **予約ページ**: http://localhost:3000/book/demo

## ディレクトリ構成

```
src/
├── app/
│   ├── (auth)/              # 認証ページ
│   │   ├── login/
│   │   └── register/
│   ├── (dashboard)/         # 管理画面
│   │   └── dashboard/
│   │       ├── bookings/    # 予約管理
│   │       ├── services/    # サービス管理
│   │       ├── settings/    # 設定
│   │       └── staff/       # スタッフ管理
│   ├── api/                 # APIエンドポイント
│   ├── book/[slug]/         # 公開予約ページ
│   └── page.tsx             # ランディングページ
├── components/
│   └── ui/                  # UIコンポーネント
├── lib/
│   ├── auth.ts              # 認証設定
│   ├── prisma.ts            # Prismaクライアント
│   └── utils.ts             # ユーティリティ関数
└── types/
    └── next-auth.d.ts       # 型定義
```

## 主要なページ

| パス | 説明 |
|------|------|
| `/` | ランディングページ |
| `/login` | ログイン |
| `/register` | 新規登録 |
| `/dashboard` | ダッシュボード |
| `/dashboard/bookings` | 予約管理 |
| `/dashboard/staff` | スタッフ管理 |
| `/dashboard/services` | サービス管理 |
| `/dashboard/settings` | 店舗設定 |
| `/book/[slug]` | 公開予約ページ |

## 環境変数

`.env` ファイルを作成し、以下を設定:

```env
DATABASE_URL="file:./dev.db"
AUTH_SECRET="your-secret-key"
AUTH_URL="http://localhost:3000"

# デモモード（オプション）
DEMO_MODE="false"
NEXT_PUBLIC_DEMO_MODE="false"
```

## デモモード

デモモードを有効にすると、データベースへの書き込み操作を全て無効化できます。
公開デモやポートフォリオ展示に最適です。

### 有効化方法

`.env` ファイルで以下を設定:

```env
DEMO_MODE="true"
NEXT_PUBLIC_DEMO_MODE="true"
```

### デモモードの動作

| 機能 | 動作 |
|------|------|
| 予約作成 | フォーム操作は可能、送信時に「デモ完了」画面表示（DB保存なし） |
| 新規登録 | 無効化（403エラー） |
| スタッフ追加/編集/削除 | 無効化（403エラー） |
| サービス追加/編集/削除 | 無効化（403エラー） |
| 店舗設定変更 | 無効化（403エラー） |
| 予約ステータス変更 | 無効化（403エラー） |
| ログイン | 「デモアカウントでログイン」ボタン表示 |
| 画面上部 | 黄色のデモモードバナー表示 |

### デモデータの準備

```bash
npm run db:seed
```

これにより以下が作成されます:
- デモユーザー（`demo@example.com` / `password123`）
- デモ店舗「ヘアサロン デモ」
- スタッフ2名（月〜土 10:00-19:00）
- サービス4種類（カット、カラー、カット+カラー、パーマ）

## スクリプト

| コマンド | 説明 |
|---------|------|
| `npm run dev` | 開発サーバー起動 |
| `npm run build` | プロダクションビルド |
| `npm run start` | プロダクションサーバー起動 |
| `npm run db:push` | DBスキーマ反映 |
| `npm run db:seed` | シードデータ投入 |
| `npm run db:studio` | Prisma Studio起動 |

## 本番環境へのデプロイ

1. PostgreSQLなどの本番用DBに変更
2. `prisma/schema.prisma` の `provider` を `postgresql` に変更
3. 環境変数を本番用に設定
4. Vercel等にデプロイ

## ライセンス

MIT
