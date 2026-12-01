# NCDC フロントエンド課題

課題の仕様に沿って作成したフロントエンドです。
サイドバーでページを一覧・作成・削除し、メインエリアでタイトルと本文を編集・保存できます。

- **ソースコード**: [frontend/](./frontend)
- **使用技術**: Next.js 16（App Router）/ TypeScript / Tailwind CSS v4 / Vitest / Playwright
- **データ**: 課題で提供されたバックエンド API（リポジトリ直下）をそのまま利用しています

| サイドバー編集モード | タイトル編集 |
| --- | --- |
| ![サイドバー編集モード](./frontend/docs/images/desktop-sidebar-edit.png) | ![タイトル編集](./frontend/docs/images/desktop-title-edit.png) |
| **本文のバリデーション** | **削除確認ダイアログ** |
| ![本文のバリデーション](./frontend/docs/images/desktop-body-validation.png) | ![削除確認](./frontend/docs/images/desktop-delete-dialog.png) |

<img src="./frontend/docs/images/mobile.png" alt="モバイル表示" width="280" />

## 目次

1. [実行環境構築](#1-実行環境構築)
2. [設計・実装のために作成した中間文書](#2-設計実装のために作成した中間文書)
3. [その他の説明](#3-その他の説明)

---

## 1. 実行環境構築

### 動作環境

| ツール | バージョン |
| --- | --- |
| Node.js | 22 以上（動作確認: 24.12.0） |
| npm | 10 以上 |

### 起動手順

フロントエンドは、課題で提供されたバックエンド API からデータを取得します。
バックエンド（ポート `3000`）とフロントエンド（ポート `3001`）を、**別々のターミナル**で起動してください。

```bash
# ターミナル 1: バックエンド API（課題で提供されたもの。リポジトリ直下で実行）
npm install
npm run migration:run
npm run build
npm run start
```

```bash
# ターミナル 2: フロントエンド（今回作成したもの）
cd frontend
npm install
npm run dev
```

ブラウザで http://localhost:3001 を開くと、先頭のページが表示されます。

- 画面に「データの取得に失敗しました」と表示される場合は、バックエンドが起動しているか確認してください。
- `npm run dev` は `frontend` ディレクトリで実行してください（リポジトリ直下の `package.json` はバックエンド用です）。
- データを初期状態に戻す場合は、リポジトリ直下で `cp ./data/bk-dev.sqlite ./data/dev.sqlite` を実行してください。

### 環境変数（任意）

フロントエンドが接続するバックエンドの URL は、既定で `http://localhost:3000` です。
変更する場合は `frontend/.env.example` を `frontend/.env.local` にコピーし、`API_BASE_URL` を編集してください。

### フロントエンドのコマンド（`frontend` ディレクトリで実行）

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 開発サーバーを起動（:3001） |
| `npm run build` / `npm run start` | 本番ビルド / 本番サーバーを起動（:3001） |
| `npm test` | ユニット / コンポーネントテストを実行（Vitest） |
| `npm run lint` | ESLint |
| `npm run typecheck` | 型チェック |
| `npm run test:e2e` | E2E テストを実行（Playwright）。初回のみ `npx playwright install chromium` が必要 |

> **Windows の注意**: Git Bash などでカレントディレクトリのドライブ文字が小文字（`/d/...`）だと、Vitest がモジュールを二重に読み込み
> `failed to find the current suite` で失敗することがあります。PowerShell / コマンドプロンプト（`D:\...`）から実行してください。

---

## 2. 設計・実装のために作成した中間文書

### 2-1. 要件と実装の対応

| 課題の要件 | 実装 |
| --- | --- |
| サイドバーに全ページを表示 | 表示中のページはハイライト（`aria-current="page"`） |
| サイドバーでページを作成（「+」） | サイドバー下部の `Edit` → `New page`。作成後そのページへ遷移 |
| 「-」でページを削除 | `Edit` で各ページにゴミ箱アイコンを表示 → 確認ダイアログ → 削除 |
| タイトル・本文の編集・保存 | それぞれの `Edit` → `Cancel` / `Save` |
| タイトル 1〜50 文字 / 本文 10〜2000 文字 | 入力中にエラーと文字数を表示し、不正な間は `Save` を無効化。Server Action 側でも再検証 |
| テストコード 1 つ以上 | ユニット / コンポーネントテスト 30 ケース、E2E テスト 14 ケース（[3-3. テスト](#3-3-テスト)） |

### 2-2. ディレクトリ構成

```
frontend/src/
├── app/                      # ルーティング（App Router）と Server Actions
│   ├── layout.tsx            # 全体レイアウト。サイドバーを Suspense でストリーミング
│   ├── page.tsx              # / → 先頭ページへリダイレクト
│   ├── contents/[id]/        # ページ詳細（page / loading）
│   ├── actions.ts            # Server Actions（作成・削除・タイトル更新・本文更新）
│   ├── globals.css           # Tailwind の読み込みとデザイントークン（@theme）
│   └── loading / error / not-found
├── components/               # ドメインに依存しない汎用コンポーネント
│   ├── ui/                   # Button, IconButton, Icon, ConfirmDialog
│   └── layout/               # AppShell, Logo, Footer, Panel
├── features/                 # 機能単位のコンポーネント
│   ├── sidebar/              # SidebarContainer(Server) → Sidebar(Client) → SidebarItem（+ styles.ts）
│   └── content/              # ContentView → EditableTitle / EditableBody（+ useInlineEdit, styles.ts）
├── lib/                      # UI 以外のロジック
│   ├── api/                  # バックエンド API クライアント（server-only）
│   ├── validation.ts         # バリデーション（クライアント・サーバー共通）
│   └── types / routes / constants / cx
└── test/setup.ts
```

- `components/` は「どの画面でも使える部品」、`features/` は「ページ（コンテンツ）というドメインを知っている部品」と責務で分けています。
- 依存の向きは `app → features → components / lib` の一方向です。

### 2-3. データの流れ

```
[Server Component]  layout.tsx / contents/[id]/page.tsx
      │  lib/api（fetch, server-only）でバックエンドから取得
      ▼
[Client Component]  Sidebar / EditableTitle / EditableBody
      │  ユーザー操作 → Props で受け取った Server Action を呼ぶ
      ▼
[Server Action]     app/actions.ts
      │  バリデーション → API 呼び出し → refresh()
      ▼
  サイドバー・メインエリアの Server Component が再描画され、最新データが反映される
```

- **API 呼び出しはサーバー側に限定**（`server-only`）しています。ブラウザからバックエンドへ直接通信しないため、CORS や API の URL をクライアントに意識させずに済みます。
- **Server Action は Props で注入**しています（例: `updateTitleAction.bind(null, id)` を `saveAction` として渡す）。Client Component は「保存関数を受け取って呼ぶ」だけになり、ID を意識せず、テストでもモック関数を渡すだけで検証できます。
- **Server Action は例外ではなく `ActionResult`（`{ ok, data } | { ok, error }`）を返します**。UI 側で失敗時のメッセージ表示を素直に書けるようにするためです。
- **Cache Components（`cacheComponents: true`）を有効化**しています。データは常に最新を表示したいためキャッシュせず、`<Suspense>` / `loading.tsx` で静的なシェルを先に返しつつ、データ部分をストリーミングしています。

### 2-4. 共通化・コンポーネント化

- **`Button`**: デザインガイドライン [A03] の 3 種（primary / secondary / normal）× 状態（hover / pressed / disabled）× サイズ（wide 90px / compact 40px）を 1 コンポーネントで表現
- **`Icon`**: 支給 SVG（`Design/img/icon` を `frontend/public/icons` に配置）を CSS `mask` で描画し、色を `currentColor` で制御。1 つの SVG をボタンの種類（塗りの青・枠線の青・グレー）に合わせた色でそのまま使い回せる
- **`useInlineEdit`**: 「表示 ⇄ 編集」「検証」「保存中」「失敗時のエラー」の状態遷移をタイトル・本文で共通化。各コンポーネントは入力 UI（input / textarea）の違いだけに集中できる
- **`EditableField` / `EditActions` / `FieldHint`**: 「左に内容・右に操作ボタン」のレイアウト、Edit ⇄ Cancel / Save の切り替え、エラー・文字数表示を部品化
- **`Panel`**: メインエリアの角丸パネルを、ページ表示・ローディング・404・エラーで共通利用
- **`ConfirmDialog`**: ブラウザ標準の `<dialog>` を使った確認ダイアログ。文言は呼び出し側から渡す
- **`validation.ts`**: クライアント（即時フィードバック）とサーバー（最終防衛線）で同じルールを使用。文字数はサロゲートペア（絵文字）を 1 文字として数える
- **スタイルの共有**: 複数コンポーネントで使う Tailwind のクラスは `features/*/styles.ts` に定数としてまとめています。Tailwind は同じプロパティのクラスが重なると `className` の順序では上書きできないため、値が異なるもの（余白・枠線色など）は共有クラスに含めず、各要素・各バリアントで 1 つだけ指定しています

### 2-5. デザイン仕様との対応

デザイン仕様（`Design/DesignSpec/index.html`）に含まれる各レイヤーの座標と、実装した画面の各要素の位置・サイズを、同じ 1440 × 1024px で計測して照合しました。

- **対象画面**: 通常 / メニュー編集 / タイトル編集 / 本文編集 の 4 画面
- **結果**: サイドバー・メニュー項目・右ペイン・タイトル・本文・各ボタンなど、計測した主要要素（26 か所）は位置・サイズとも仕様と一致（差 0px）
- **フッターの文字**: 仕様のテキスト枠は文字の実際の幅より大きく設定されているため、デザイン仕様の画像と実装のスクリーンショットで文字の画素の位置を比べ、縦・横とも一致することを確認しています
- **色・文字**: ガイドライン（[A01] カラー / [A02] テキスト）の値を `frontend/src/app/globals.css` の `@theme` にトークンとして定義しています（例: `bg-brand` / `text-black80` / `text-title`）。ガイドラインに載っていないサイドバーの区切り線の色（#F6F8FA）も、仕様のレイヤーから値を取得しています
- **計測していない範囲**: 計測したのは主要な要素のみで、ボタン内のアイコン位置などは対象外です。また、デザイン仕様が 1440 × 1024px のみのため、それ以外の画面幅は目視で確認しています

| 仕様と異なる点 | 理由 |
| --- | --- |
| サイドバーの Done ボタンの色 | 画面デザイン（02_menu_edit）では塗りの青ですが、ボタンのガイドライン（[A03]）では枠線の青（白地）になっており、両者が一致していませんでした。採用担当者に確認し、**ガイドラインを正とする**とのご回答をいただいたため、枠線の青で実装しています |
| ロゴ「ServiceName」のフォント | 仕様ではロゴの文字だけ Gotham Bold が指定されていますが、課題文には「フォントはすべて Noto Sans JP」とあります。採用担当者に確認し、**課題文を正とする**とのご回答をいただいたため、Noto Sans JP で実装しています。要素のサイズは仕様どおり 161 × 24px ですが、フォントが異なるため文字そのものの幅は約 5px 短くなります |
| 入力中のエラー・文字数表示 | 仕様にない追加要素です。レイアウトがずれないよう、入力欄の下の余白に重ねて表示しています |

---

## 3. その他の説明

### 3-1. 技術選定

| 技術 | 選定理由 |
| --- | --- |
| **Next.js 16（App Router）** | 指定。Server Components でデータ取得、Server Actions で更新処理を書けるため、クライアントに API 呼び出しやデータ取得ライブラリを持ち込まずに済む |
| **TypeScript** | API のモデルやコンポーネントの Props を型で表現し、変更に強くするため |
| **Tailwind CSS v4** | クラスでスタイルを完結でき、コンポーネントとスタイルを 1 ファイルで読める。デザインガイドラインの値をトークンとして定義し、ガイドライン外の値が紛れ込みにくくしている |
| **next/font（Noto Sans JP）** | 指定フォント。セルフホストされ、レイアウトシフトを抑えられる |
| **Vitest + Testing Library** | Next.js 公式ドキュメントで案内されている構成。Jest より設定が少なく高速。ユーザー視点（ロール・ラベル）でテストを書ける |

状態管理ライブラリやデータ取得ライブラリ（SWR / TanStack Query 等）は、Server Components + Server Actions + `refresh()` で要件を満たせるため導入していません。

### 3-2. 仕様にない部分で追加した機能

- **削除前の確認ダイアログ**: 誤操作による削除を防ぐため（Esc で閉じられる）
- **文字数カウンター**: 入力中に `n / 上限` を表示
- **キーボード操作**: タイトルは `Enter` で保存、本文は `Ctrl(⌘) + Enter` で保存、どちらも `Esc` でキャンセル
- **変更なしの保存は API を呼ばない**: そのまま表示モードに戻る
- **トップページ（`/`）は先頭ページへリダイレクト**: ページが 0 件の場合は作成方法を案内
- **表示中のページを削除した場合**は先頭ページへ移動
- **ローディング / 404 / エラー表示**: スケルトン表示、存在しない ID は「ページが見つかりません」、API 停止時は再試行ボタン付きのエラー表示
- **レスポンシブ対応**: 767px 以下ではサイドバーをハンバーガーメニューのドロワーにし、本文の編集ボタンを本文の上に配置
- **アクセシビリティ**: アイコンボタンへの `aria-label`、入力エラーの `role="alert"` / `aria-invalid`、フォーカスリング
- **タイトル未設定のページ**（API の `title` が null）は「無題のページ」と表示
- **新規ページ**はタイトル「新しいページ」・本文なしで作成し、本文欄に入力を促す案内を表示

### 3-3. テスト

テストは 2 種類あります。

| 種類 | ツール | 対象 | 件数 |
| --- | --- | --- | --- |
| ユニット / コンポーネントテスト | Vitest + Testing Library | バリデーションのルールと、各コンポーネントの振る舞い | 4 ファイル・30 ケース |
| E2E テスト | Playwright | 実際のバックエンドに接続し、画面操作からデータ保存までを通しで確認 | 2 ファイル・14 ケース |

#### ユニット / コンポーネントテスト

```bash
cd frontend
npm test
```

| ファイル（`frontend/src/` 配下） | 内容 |
| --- | --- |
| `lib/validation.test.ts` | 文字数の境界値（0 / 1 / 50 / 51、9 / 10 / 2000 / 2001）、空白のみ、絵文字のカウント |
| `features/content/EditableTitle.test.tsx` | 編集→保存、Enter で保存、バリデーションエラー時に保存不可、キャンセル、変更なし時に API を呼ばない、保存失敗時のエラー表示 |
| `features/content/EditableBody.test.tsx` | 空本文の案内、10 文字未満でエラー、Enter は改行 / Ctrl+Enter で保存、Esc でキャンセル |
| `features/sidebar/Sidebar.test.tsx` | 一覧表示とハイライト、編集モード切り替え、作成後の遷移、確認ダイアログ経由の削除、表示中ページ削除時の遷移、失敗時のエラー表示 |

ビジネスルール（バリデーション）と、ユーザー操作に対する振る舞い（コンポーネント）を中心にテストしています。
async な Server Component は Vitest が未対応のため対象外とし、Server Action は Props で注入することでモックに差し替えています。
この 2 つ（サーバー側のデータ取得と保存）は、次の E2E テストで確認しています。

#### E2E テスト

```bash
cd frontend
npx playwright install chromium   # 初回のみ（テスト用ブラウザのダウンロード）
npm run test:e2e
```

- バックエンド（:3000）とフロントエンド（:3001）が起動していればそれを使い、起動していなければ自動で起動します。
- 各テストは前提データを API で作成し、**テスト後に「テスト中に増えたページ」をすべて削除**します。成功・失敗にかかわらず、ページの内容はテスト前の状態に戻ります。
- DB を共有するため、テストは 1 件ずつ順番に実行します。

| ファイル（`frontend/e2e/` 配下） | 内容 |
| --- | --- |
| `pages.spec.ts`（1440 × 1024） | 一覧表示と先頭ページへの移動、ページ切り替えとハイライト、404 表示、New page での作成、タイトル・本文の編集と保存（再読み込み後も残ること）、バリデーションエラー時に保存不可、Cancel、Ctrl+Enter での保存、確認ダイアログ経由の削除（Cancel / 表示中のページ / 表示中でないページ） |
| `mobile.spec.ts`（スマートフォン幅） | ハンバーガーメニューでサイドバーを開き、ページを選ぶと閉じること |

> **注意**: テスト後にページの内容は元に戻りますが、SQLite の ID の採番状況が進むため、`data/dev.sqlite` は git 上で変更扱いになります。
> 完全に元へ戻す場合は `git checkout data/dev.sqlite`（またはリポジトリ直下で `cp ./data/bk-dev.sqlite ./data/dev.sqlite`）を実行してください。

### 3-4. 補足

- **バックエンドについて**: 課題で提供されたものをそのまま使っています。API の仕様は、バックエンドの起動後に http://localhost:3000/api（Swagger）で確認できます。
- **バックエンドの設定を 1 か所だけ変更**: `tsconfig.build.json` に `frontend` を除外設定として追加しています。`frontend/` をリポジトリ内に置いたことで、`nest build` が `frontend/` の TypeScript ファイルまでコンパイルしてしまうためです。バックエンドのロジックには手を入れていません。
- **`frontend/AGENTS.md`**: `create-next-app` / `next dev` が生成する AI エージェント向けのファイルです。
