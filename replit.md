# Snaptrip - AI搭載写真ベース旅行・カフェ発見アプリ

## 概要
SnaptripはZ世代向けのAI搭載旅行・カフェ発見アプリです。写真をアップロードするだけで、AIがユーザーの美的好みを分析し、インスタ映えするカフェや旅行スポットをおすすめします。

## 主な機能

### ユーザー向け機能
- **写真解析**: OpenAI Vision APIで写真から美的好みを検出
- **AIチャット**: 自然言語でカフェ・スポットを検索・おすすめ
- **映えランキング**: 人気スポット・メニューのランキング表示
- **美的カテゴリ**: 韓国風、ムーディー、ボタニカル、和風など9種類
- **スポット検索**: フィルターと検索で好みのスポットを発見
- **保存・訪問履歴**: お気に入りスポットの管理

### 店舗オーナー向け機能（B2B - フリーミアムモデル）

#### 無料プラン（Free）
- **店舗管理**: 店舗情報の登録・編集（下書きとして保存）
- **メニュー管理**: メニューの登録・編集（写真付き・下書きとして保存）
- **無制限の下書き作成**

#### プロプラン（¥10,000/月）
- 無料プランの全機能に加えて:
- **店舗・メニューの公開**: 一般ユーザーに公開
- **映えランキングへの掲載**
- **インサイトダッシュボード**: 店舗・メニューの閲覧数、お気に入り数、訪問数を分析
- **契約管理**: Stripeカスタマーポータルで請求管理
- **特集コレクション応募**: 特集コレクションへの応募が可能
- **イベント投稿**: イベントの作成・公開が可能

### 追加マネタイズストリーム
- **特集コレクション掲載**: ¥20,000（2-4週間）- 管理者が作成した特集への掲載
- **イベント投稿**: ¥30,000/件 - イベント情報の公開

## 技術スタック
- **フロントエンド**: React, TypeScript, Tailwind CSS, shadcn/ui
- **バックエンド**: Express.js, Node.js
- **データベース**: PostgreSQL (Drizzle ORM)
- **AI**: OpenAI GPT-4o (Replit AI Integrations経由)
- **決済**: Stripe (Replit AI Integrations経由)
- **認証**: bcrypt + JWT（店舗オーナー認証）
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

### ユーザー向けAPI
- `GET /api/spots` - スポット一覧
- `GET /api/spots?trending=true` - トレンドスポット
- `GET /api/spots?new=true` - 新着スポット
- `GET /api/spots?search=query` - スポット検索
- `GET /api/spots?aesthetics=korean,minimal` - 美的フィルター
- `GET /api/menus` - メニュー一覧
- `GET /api/menus?new=true` - 新着メニュー
- `GET /api/menus?search=query` - メニュー検索
- `GET /api/ranking/spots` - スポットランキング（週間お気に入り数順）
- `GET /api/ranking/menus` - メニューランキング
- `POST /api/analyze-photo` - 写真解析
- `POST /api/chat` - AIチャット

### 一般ユーザー認証API
- `POST /api/user/register` - ユーザー登録
- `POST /api/user/login` - ユーザーログイン
- `GET /api/user/me` - ログイン中ユーザー情報取得（要認証）

### 店舗オーナー向けAPI

#### 無料（認証のみ必要）
- `POST /api/owner/register` - オーナー登録
- `POST /api/owner/login` - オーナーログイン
- `POST /api/owner/checkout` - サブスクリプション開始（要認証）
- `POST /api/owner/portal` - Stripeカスタマーポータル（要認証）
- `GET /api/owner/spots` - 自店舗一覧（要認証）
- `POST /api/owner/spots` - 店舗登録（要認証、下書きとして作成）
- `PUT /api/owner/spots/:id` - 店舗更新（要認証）
- `DELETE /api/owner/spots/:id` - 店舗削除（要認証）
- `GET /api/owner/menus` - 自メニュー一覧（要認証）
- `POST /api/owner/menus` - メニュー登録（要認証、下書きとして作成）
- `PUT /api/owner/menus/:id` - メニュー更新（要認証）
- `DELETE /api/owner/menus/:id` - メニュー削除（要認証）

#### プロプラン必須（認証+サブスクリプション必要）
- `POST /api/owner/spots/:id/publish` - 店舗公開（要サブスクリプション）
- `POST /api/owner/spots/:id/unpublish` - 店舗非公開（要サブスクリプション）
- `POST /api/owner/menus/:id/publish` - メニュー公開（要サブスクリプション）
- `POST /api/owner/menus/:id/unpublish` - メニュー非公開（要サブスクリプション）
- `GET /api/owner/insights` - インサイトデータ取得（要サブスクリプション）

### アナリティクスAPI（公開）
- `POST /api/analytics/spot-view` - スポット閲覧イベント記録
- `POST /api/analytics/menu-view` - メニュー閲覧イベント記録

### 管理者向けAPI
- `POST /api/admin/login` - 管理者ログイン
- `GET /api/admin/pending-owners` - 承認待ちオーナー一覧（要管理者認証）
- `POST /api/admin/approve-owner/:id` - オーナー承認（要管理者認証）
- `POST /api/admin/reject-owner/:id` - オーナー却下（要管理者認証）
- `GET /api/admin/spots` - 全スポット一覧（要管理者認証）
- `GET /api/admin/menus` - 全メニュー一覧（要管理者認証）
- `POST /api/admin/hide-spot/:id` - スポット非表示（要管理者認証）
- `POST /api/admin/unhide-spot/:id` - スポット表示（要管理者認証）
- `POST /api/admin/hide-menu/:id` - メニュー非表示（要管理者認証）
- `POST /api/admin/unhide-menu/:id` - メニュー表示（要管理者認証）
- `GET /api/admin/stats` - プラットフォーム統計（要管理者認証）

### 特集コレクションAPI
- `GET /api/features` - 公開中の特集一覧
- `GET /api/features/:id` - 特集詳細（掲載スポット含む）
- `POST /api/admin/features` - 特集作成（要管理者認証）
- `PUT /api/admin/features/:id` - 特集更新（要管理者認証）
- `DELETE /api/admin/features/:id` - 特集削除（要管理者認証）
- `GET /api/admin/features/:id/applications` - 特集への応募一覧（要管理者認証）
- `POST /api/admin/feature-applications/:id/approve` - 応募承認（要管理者認証）
- `POST /api/admin/feature-applications/:id/reject` - 応募却下（要管理者認証）
- `GET /api/owner/features` - 応募可能な特集一覧（要オーナー認証）
- `GET /api/owner/feature-applications` - 自分の応募一覧（要オーナー認証）
- `POST /api/owner/feature-applications` - 特集に応募（要プロプラン）
- `POST /api/owner/feature-applications/:id/pay` - 承認済み応募の支払い（要プロプラン）

### イベントAPI
- `GET /api/events` - 公開中のイベント一覧
- `GET /api/owner/events` - 自分のイベント一覧（要オーナー認証）
- `POST /api/owner/events` - イベント作成（要プロプラン）
- `PUT /api/owner/events/:id` - イベント更新（要プロプラン）
- `DELETE /api/owner/events/:id` - イベント削除（要プロプラン）
- `POST /api/owner/events/:id/pay` - イベント公開のための支払い（要プロプラン）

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

### ユーザーお気に入り・訪問履歴API
- `GET /api/users/:userId/saved` - 保存済みスポット一覧
- `POST /api/users/:userId/saved` - スポット保存
- `GET /api/users/:userId/saved/:spotId` - 保存状態確認
- `DELETE /api/users/:userId/saved/:spotId` - スポット保存解除
- `GET /api/users/:userId/visited` - 訪問済みスポット一覧
- `POST /api/users/:userId/visited` - 訪問履歴追加
- `PUT /api/users/:userId/aesthetics` - 好みスタイル更新

## 最近の変更
- 2025-12-17: 特集コレクション・イベント投稿のマネタイズ機能を追加
  - features, feature_applications, feature_spots, eventsテーブルを追加
  - 管理者向け特集管理機能（作成・編集・削除・応募管理）
  - applicationFee（応募料）とfeatureFee（掲載料）の設定機能
  - オーナー向け特集応募・支払い機能（Stripe連携）
  - オーナー向けイベント作成・支払い機能（¥30,000/件）
  - ホームページに特集セクション・イベントセクションを追加
  - 特集詳細ページ（/features/:id）を追加
  - 応募フロー: pending → approved → paid (Stripe checkout)

- 2025-12-16: マップベースのスポット発見機能を追加
  - Leaflet（react-leaflet）による地図表示機能
  - spots テーブルに latitude/longitude フィールドを追加
  - 現在地取得機能（Geolocation API）
  - 現在地から近い順でスポットをソート
  - Google Maps ルート案内リンク（SpotDetailModal内）
  - マップページ（/map）をボトムナビに追加（5項目に）
  - 東京の実在座標で6つのスポットを更新

- 2025-12-16: フリーミアムモデルへ移行
  - spots/menusにisPublishedフィールドを追加
  - 無料プラン: 店舗・メニューの作成・編集・削除（下書きとして保存）
  - プロプラン: 公開機能・インサイト機能へのアクセス
  - 公開APIからisPublished=falseのコンテンツを自動フィルタリング
  - オーナーダッシュボードに公開/非公開ボタンを追加
  - サブスクリプションページを無料/プロプラン比較形式に更新
  - 無料ユーザー向けアップグレード促進バナーを追加

- 2025-12-04: 管理者機能を追加
  - adminsテーブルでプラットフォーム管理者を管理
  - 管理者ログイン・JWT認証（/admin/login）
  - 管理者ダッシュボード（/admin）に3つのタブ
    - 承認待ち: 新規オーナーの承認/却下
    - コンテンツ管理: スポット・メニューの非表示/表示
    - プラットフォーム分析: ユーザー数、オーナー数、スポット数、メニュー数
  - store_ownersにisApproved追加（承認フロー）
  - spots/menusにisHidden追加（ソフトデリート方式）
  - 公開APIから非表示コンテンツを自動フィルタリング
  - 初期管理者: admin@snaptrip.jp / admin123

- 2025-12-04: 店舗オーナー向けインサイトダッシュボードを追加
  - spot_views, menu_viewsテーブルでアナリティクスデータを収集
  - 店舗・メニューの閲覧数、お気に入り数、訪問数を表示
  - 日別トレンドチャート（recharts使用）
  - 人気の検索キーワード・美的フィルター分析
  - 流入元（ソース）の内訳
  - SpotDetailModalでの自動閲覧トラッキング

- 2025-12-04: ユーザー向け機能を追加
  - スポットのお気に入り保存/解除機能（SpotCard、SpotDetailModal）
  - 訪問履歴記録機能（SpotDetailModal）
  - 好みスタイル編集機能（ProfilePage）
  - プロフィールページで保存済み・訪問済みスポットを表示
  - React Queryを使用した状態管理とキャッシュ

- 2025-12-03: 一般ユーザー認証機能を追加
  - ユーザー登録・ログイン・ログアウト機能
  - ヘッダーにユーザーアバターメニュー（ログイン中）/ ログインボタン表示
  - JWT認証（7日間有効）
  - LocalStorageイベントでのステート同期
  - /loginページでタブ切り替え形式のUI

- 2025-12-03: ホームページに新着メニューとメニュー検索を追加
  - 新着メニューセクションを追加（isNew: trueのメニューを表示）
  - メニュー検索機能を追加（名前・説明・カテゴリで検索）
  - スポット検索結果とメニュー検索結果を同時に表示
  - 週間お気に入り数でのスポットランキング機能

- 2025-11-28: 店舗オーナー向けB2B機能を追加
  - store_ownersテーブルを追加（bcryptパスワードハッシュ、JWT認証）
  - Stripeサブスクリプション連携（月額¥10,000）
  - 店舗オーナーポータル（ログイン、登録、サブスクリプション、ダッシュボード）
  - スポット・メニューのオーナー管理機能
  - stripe-replit-syncによる自動データ同期
  
- 2025-11-28: サービス完成版をリリース
  - データベーススキーマとAPI実装
  - OpenAI Vision APIによる写真解析
  - AIチャット機能
  - 初期データ（6スポット、6メニュー）
  - 全ページをバックエンドAPIに接続
