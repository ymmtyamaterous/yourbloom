# API 設計書

## 1. 概要

本アプリケーションのバックエンド API は **oRPC** を用いて型安全な RPC スタイルで提供する。  
認証系エンドポイントは **better-auth** が `/api/auth/**` に自動生成する。  
oRPC ルーターは `/api/rpc` にマウントする。

---

## 2. 認証エンドポイント (better-auth)

better-auth が自動提供するエンドポイント群。フロントエンドは `auth-client` を経由して呼び出す。

| メソッド | パス | 概要 |
|---------|------|------|
| POST | `/api/auth/sign-up/email` | メール＋パスワードで新規登録 |
| POST | `/api/auth/sign-in/email` | メール＋パスワードでサインイン |
| POST | `/api/auth/sign-out` | サインアウト（セッション削除） |
| GET | `/api/auth/session` | 現在のセッション情報を取得 |
| POST | `/api/auth/change-password` | パスワード変更 |

---

## 3. oRPC エンドポイント

### 3.1 共通仕様

- **ベースパス:** `/api/rpc`
- **認証:** `protectedProcedure` を使用するエンドポイントは、有効なセッションが必要。  
  未認証の場合は `UNAUTHORIZED` エラーを返す。
- **管理者専用:** `adminProcedure` を使用するエンドポイントは、セッションの `role === 'admin'` が必要。

### 3.2 ヘルスチェック

```
healthCheck() → "OK"
```

---

### 3.3 植物 (plants)

#### `plants.list`
植物一覧を取得する。

- **権限:** Public
- **入力:**

```ts
{
  page?: number;        // デフォルト: 1
  limit?: number;       // デフォルト: 20, 最大: 50
  categoryId?: string;  // カテゴリ ID でフィルタ
  keyword?: string;     // 植物名・花言葉・説明でフルテキスト検索
}
```

- **出力:**

```ts
{
  items: Plant[];
  total: number;
  page: number;
  totalPages: number;
}
```

---

#### `plants.get`
植物詳細を取得する。

- **権限:** Public
- **入力:**

```ts
{ id: string }
```

- **出力:** `Plant`（カテゴリ・花言葉・画像URLを含む）

---

#### `plants.create`
植物を新規登録する。

- **権限:** Admin
- **入力:**

```ts
{
  name: string;           // 日本語名
  nameEn?: string;        // 英名
  nameScientific?: string;// 学名
  description: string;    // 説明文
  imageUrl?: string;      // メイン画像 URL
  categoryIds: string[];  // 紐付けるカテゴリ ID 配列
  flowerLanguages: {      // 花言葉（複数可）
    meaning: string;
    color?: string;       // 花の色に対応する花言葉の場合
  }[];
}
```

- **出力:** `Plant`

---

#### `plants.update`
植物情報を更新する。

- **権限:** Admin
- **入力:**

```ts
{
  id: string;
  // plants.create と同じフィールド（すべて optional）
}
```

- **出力:** `Plant`

---

#### `plants.delete`
植物を削除する（論理削除）。

- **権限:** Admin
- **入力:** `{ id: string }`
- **出力:** `{ success: true }`

---

### 3.4 カテゴリ (categories)

#### `categories.list`
カテゴリ一覧を取得する。

- **権限:** Public
- **出力:** `Category[]`

---

#### `categories.create`
カテゴリを作成する。

- **権限:** Admin
- **入力:** `{ name: string; type: "family" | "tag" }`
- **出力:** `Category`

---

#### `categories.update`
カテゴリを更新する。

- **権限:** Admin
- **入力:** `{ id: string; name?: string; type?: "family" | "tag" }`
- **出力:** `Category`

---

#### `categories.delete`
カテゴリを削除する。

- **権限:** Admin
- **入力:** `{ id: string }`
- **出力:** `{ success: true }`

---

### 3.5 クイズ (quiz)

#### `quiz.start`
クイズセッションを開始し、問題セットを生成する。

- **権限:** Public
- **入力:**

```ts
{
  mode: "flower_language" | "name" | "image"; // クイズの種類
  count?: number;                              // 出題数（デフォルト: 10, 最大: 20）
  categoryId?: string;                        // カテゴリ絞り込み
}
```

- **出力:**

```ts
{
  sessionId: string;   // クライアント側セッション管理用 ID
  questions: {
    id: string;        // 問題 ID
    questionText: string;
    imageUrl?: string;
    choices: {
      id: string;
      text: string;
    }[];
  }[];
}
```

---

#### `quiz.submit`
クイズの回答を送信し、採点結果を返す。ログイン済みの場合は履歴に保存する。

- **権限:** Public（保存は Protected）
- **入力:**

```ts
{
  sessionId: string;
  answers: {
    questionId: string;
    choiceId: string;
  }[];
}
```

- **出力:**

```ts
{
  score: number;      // 正解数
  total: number;      // 出題数
  details: {
    questionId: string;
    correct: boolean;
    correctChoiceId: string;
    plantId: string;
  }[];
}
```

---

#### `quiz.history`
ログインユーザーのクイズ履歴を取得する。

- **権限:** Protected (`user` 以上)
- **入力:** `{ page?: number; limit?: number }`
- **出力:**

```ts
{
  items: {
    id: string;
    mode: string;
    score: number;
    total: number;
    playedAt: string; // ISO 8601
  }[];
  total: number;
}
```

---

### 3.6 お気に入り (favorites)

#### `favorites.list`
ログインユーザーのお気に入り植物一覧を取得する。

- **権限:** Protected (`user` 以上)
- **出力:** `Plant[]`

---

#### `favorites.add`
植物をお気に入りに追加する。

- **権限:** Protected (`user` 以上)
- **入力:** `{ plantId: string }`
- **出力:** `{ success: true }`

---

#### `favorites.remove`
植物をお気に入りから削除する。

- **権限:** Protected (`user` 以上)
- **入力:** `{ plantId: string }`
- **出力:** `{ success: true }`

---

### 3.7 ユーザー管理 (users) ※管理者のみ

#### `users.list`
ユーザー一覧を取得する。

- **権限:** Admin
- **入力:** `{ page?: number; limit?: number }`
- **出力:**

```ts
{
  items: {
    id: string;
    name: string;
    email: string;
    role: "user" | "admin";
    createdAt: string;
  }[];
  total: number;
}
```

---

#### `users.updateRole`
ユーザーのロールを変更する。

- **権限:** Admin
- **入力:** `{ userId: string; role: "user" | "admin" }`
- **出力:** `{ success: true }`

---

## 4. 共通エラー仕様

| エラーコード | 説明 |
|-------------|------|
| `UNAUTHORIZED` | 認証が必要なエンドポイントに未認証でアクセス |
| `FORBIDDEN` | 権限不足（例: 一般ユーザーが admin 専用エンドポイントにアクセス） |
| `NOT_FOUND` | 指定した ID のリソースが存在しない |
| `BAD_REQUEST` | 入力バリデーションエラー（Zod によるバリデーション） |
| `INTERNAL_SERVER_ERROR` | サーバー内部エラー |

---

## 5. 型定義（共通）

```ts
type Plant = {
  id: string;
  name: string;
  nameEn?: string;
  nameScientific?: string;
  description: string;
  imageUrl?: string;
  categories: Category[];
  flowerLanguages: FlowerLanguage[];
  isFavorited?: boolean; // ログインユーザーの場合のみ
  createdAt: string;
  updatedAt: string;
};

type Category = {
  id: string;
  name: string;
  type: "family" | "tag";
};

type FlowerLanguage = {
  id: string;
  meaning: string;
  color?: string;
};
```
