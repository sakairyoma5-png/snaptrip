# Snaptrip - AI搭載写真ベース旅行・カフェ発見アプリ

## 概要
SnaptripはZ世代向けのAI搭載旅行・カフェ発見アプリです。写真をアップロードするだけで、AIがユーザーの美的好みを分析し、インスタ映えするカフェや旅行スポットをおすすめします。

## 主な機能
- **写真解析**: OpenAI Vision APIで写真から美的好みを検出
- **AIチャット**: 自然言語でカフェ・スポットを検索・おすすめ
- **映えランキング**: 人気スポット・メニューのランキング表示
- **美的カテゴリ**: 韓国風、ムーディー、ボタニカル、和風など9種類
- **スポット検索**: フィルターと検索で好みのスポットを発見
- **保存・訪問履歴**: お気に入りスポットの管理

## 技術スタック
- **フロントエンド**: React, TypeScript, Tailwind CSS, shadcn/ui
- **バックエンド**: Express.js, Node.js
- **データベース**: PostgreSQL (Drizzle ORM)
- **AI**: OpenAI GPT-4o (Replit AI Integrations経由)
- **ルーティング**: wouter
- **状態管理**: TanStack Query

## プロジェクト構造
```
├── client/src/
│   ├── components/     # UIコンポーネント
│   ├── pages/         # ページコンポーネント
│   └── lib/           # ユーティリティ・API
├── server/
│   ├── routes.ts      # APIエンドポイント
│   ├── storage.ts     # データベース操作
│   ├── ai.ts          # OpenAI連携
│   └── seed.ts        # 初期データ
└── shared/
    └── schema.ts      # DBスキーマ・型定義
```

## APIエンドポイント
- `GET /api/spots` - スポット一覧
- `GET /api/spots?trending=true` - トレンドスポット
- `GET /api/spots?new=true` - 新着スポット
- `GET /api/spots?aesthetics=korean,minimal` - 美的フィルター
- `GET /api/ranking/menus` - メニューランキング
- `POST /api/analyze-photo` - 写真解析
- `POST /api/chat` - AIチャット

## 美的カテゴリ
- `korean` - 韓国風
- `moody` - ムーディー
- `bright` - 明るい
- `minimal` - ミニマル
- `botanical` - ボタニカル
- `industrial` - インダストリアル
- `vintage` - ヴィンテージ
- `pastel` - パステル
- `zen` - 和風

## 開発コマンド
- `npm run dev` - 開発サーバー起動
- `npm run db:push` - DBスキーマ適用

## 環境変数
- `DATABASE_URL` - PostgreSQL接続URL
- `AI_INTEGRATIONS_OPENAI_BASE_URL` - OpenAI API URL
- `AI_INTEGRATIONS_OPENAI_API_KEY` - OpenAI APIキー

## 最近の変更
- 2025-11-28: サービス完成版をリリース
  - データベーススキーマとAPI実装
  - OpenAI Vision APIによる写真解析
  - AIチャット機能
  - 初期データ（6スポット、6メニュー）
  - 全ページをバックエンドAPIに接続
