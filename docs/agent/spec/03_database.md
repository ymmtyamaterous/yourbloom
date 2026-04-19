# データベース設計書

## 1. 概要

- **DB エンジン:** SQLite（ファイルベース）
- **ORM:** Drizzle ORM
- **マイグレーション:** Drizzle Kit
- **命名規則:** テーブル名・カラム名はすべて `snake_case`
- **ID:** すべてのテーブルで `text` 型の ULID / CUID2 を主キーとして使用
- **タイムスタンプ:** `created_at`, `updated_at` を `integer (timestamp_ms)` 型で持つ

---

## 2. ER 図

```
user ──┬── session (1:N)
       ├── account (1:N)
       ├── favorite (1:N) ──── plant (N:1)
       └── quiz_result (1:N)

plant ──┬── plant_category (N:M) ──── category
        ├── flower_language (1:N)
        └── quiz_question (1:N) ──── quiz_choice (1:N)

quiz_result ── quiz_result_answer (1:N) ──── quiz_question (N:1)
```

---

## 3. テーブル定義

### 3.1 認証系テーブル（better-auth 管理）

#### `user`

| カラム名 | 型 | NULL | デフォルト | 説明 |
|---------|-----|------|------------|------|
| `id` | text | NO | — | 主キー |
| `name` | text | NO | — | 表示名 |
| `email` | text | NO | — | メールアドレス（UNIQUE） |
| `email_verified` | integer (boolean) | NO | `false` | メール認証済みフラグ |
| `image` | text | YES | — | プロフィール画像 URL |
| `role` | text | NO | `'user'` | ユーザーロール（`user` / `admin`） |
| `created_at` | integer (timestamp_ms) | NO | `now` | 作成日時 |
| `updated_at` | integer (timestamp_ms) | NO | `now` | 更新日時 |

#### `session`

| カラム名 | 型 | NULL | 説明 |
|---------|-----|------|------|
| `id` | text | NO | 主キー |
| `expires_at` | integer (timestamp_ms) | NO | セッション有効期限 |
| `token` | text | NO | セッショントークン（UNIQUE） |
| `ip_address` | text | YES | アクセス元 IP |
| `user_agent` | text | YES | ユーザーエージェント |
| `user_id` | text | NO | `user.id` への外部キー（CASCADE DELETE） |
| `created_at` | integer (timestamp_ms) | NO | — |
| `updated_at` | integer (timestamp_ms) | NO | — |

#### `account`

| カラム名 | 型 | NULL | 説明 |
|---------|-----|------|------|
| `id` | text | NO | 主キー |
| `account_id` | text | NO | プロバイダーでのアカウント ID |
| `provider_id` | text | NO | プロバイダー名（`credential` 等） |
| `user_id` | text | NO | `user.id` への外部キー（CASCADE DELETE） |
| `password` | text | YES | ハッシュ化済みパスワード（credential 認証の場合） |
| `access_token` | text | YES | — |
| `refresh_token` | text | YES | — |
| `access_token_expires_at` | integer (timestamp_ms) | YES | — |
| `created_at` | integer (timestamp_ms) | NO | — |
| `updated_at` | integer (timestamp_ms) | NO | — |

#### `verification`

| カラム名 | 型 | NULL | 説明 |
|---------|-----|------|------|
| `id` | text | NO | 主キー |
| `identifier` | text | NO | 検証対象（メールアドレス等） |
| `value` | text | NO | 検証コード |
| `expires_at` | integer (timestamp_ms) | NO | 有効期限 |
| `created_at` | integer (timestamp_ms) | NO | — |
| `updated_at` | integer (timestamp_ms) | NO | — |

---

### 3.2 植物系テーブル

#### `plant`

| カラム名 | 型 | NULL | デフォルト | 説明 |
|---------|-----|------|------------|------|
| `id` | text | NO | — | 主キー |
| `name` | text | NO | — | 日本語名 |
| `name_en` | text | YES | — | 英名 |
| `name_scientific` | text | YES | — | 学名（*Italic* 表示用） |
| `description` | text | NO | — | 説明文 |
| `image_url` | text | YES | — | メイン画像 URL |
| `is_deleted` | integer (boolean) | NO | `false` | 論理削除フラグ |
| `created_at` | integer (timestamp_ms) | NO | `now` | 作成日時 |
| `updated_at` | integer (timestamp_ms) | NO | `now` | 更新日時 |

**インデックス:**
- `plant_name_idx` on `name`

---

#### `category`

| カラム名 | 型 | NULL | 説明 |
|---------|-----|------|------|
| `id` | text | NO | 主キー |
| `name` | text | NO | カテゴリ名 |
| `type` | text | NO | `'family'`（科名）または `'tag'`（タグ） |
| `created_at` | integer (timestamp_ms) | NO | — |
| `updated_at` | integer (timestamp_ms) | NO | — |

---

#### `plant_category`（中間テーブル）

| カラム名 | 型 | NULL | 説明 |
|---------|-----|------|------|
| `plant_id` | text | NO | `plant.id` への外部キー（CASCADE DELETE） |
| `category_id` | text | NO | `category.id` への外部キー（CASCADE DELETE） |

**主キー:** (`plant_id`, `category_id`) の複合主キー

---

#### `flower_language`

| カラム名 | 型 | NULL | 説明 |
|---------|-----|------|------|
| `id` | text | NO | 主キー |
| `plant_id` | text | NO | `plant.id` への外部キー（CASCADE DELETE） |
| `meaning` | text | NO | 花言葉テキスト |
| `color` | text | YES | 対応する花の色（例: `'red'`, `'white'`） |
| `created_at` | integer (timestamp_ms) | NO | — |
| `updated_at` | integer (timestamp_ms) | NO | — |

---

### 3.3 クイズ系テーブル

#### `quiz_question`

| カラム名 | 型 | NULL | 説明 |
|---------|-----|------|------|
| `id` | text | NO | 主キー |
| `plant_id` | text | NO | 問題に対応する植物 `plant.id`（CASCADE DELETE） |
| `mode` | text | NO | クイズ種類: `'flower_language'` / `'name'` / `'image'` |
| `question_text` | text | NO | 問題文 |
| `image_url` | text | YES | 問題に使用する画像（`image` モード時） |
| `created_at` | integer (timestamp_ms) | NO | — |
| `updated_at` | integer (timestamp_ms) | NO | — |

---

#### `quiz_choice`

| カラム名 | 型 | NULL | 説明 |
|---------|-----|------|------|
| `id` | text | NO | 主キー |
| `question_id` | text | NO | `quiz_question.id` への外部キー（CASCADE DELETE） |
| `text` | text | NO | 選択肢テキスト |
| `is_correct` | integer (boolean) | NO | 正解フラグ |
| `created_at` | integer (timestamp_ms) | NO | — |

---

#### `quiz_result`

| カラム名 | 型 | NULL | 説明 |
|---------|-----|------|------|
| `id` | text | NO | 主キー |
| `user_id` | text | NO | `user.id` への外部キー（CASCADE DELETE） |
| `mode` | text | NO | クイズ種類 |
| `score` | integer | NO | 正解数 |
| `total` | integer | NO | 出題数 |
| `played_at` | integer (timestamp_ms) | NO | プレイ日時 |

---

#### `quiz_result_answer`（結果詳細）

| カラム名 | 型 | NULL | 説明 |
|---------|-----|------|------|
| `id` | text | NO | 主キー |
| `result_id` | text | NO | `quiz_result.id` への外部キー（CASCADE DELETE） |
| `question_id` | text | NO | `quiz_question.id` への外部キー |
| `choice_id` | text | NO | 選択した `quiz_choice.id` |
| `is_correct` | integer (boolean) | NO | 正解かどうか |

---

### 3.4 お気に入りテーブル

#### `favorite`

| カラム名 | 型 | NULL | 説明 |
|---------|-----|------|------|
| `user_id` | text | NO | `user.id` への外部キー（CASCADE DELETE） |
| `plant_id` | text | NO | `plant.id` への外部キー（CASCADE DELETE） |
| `created_at` | integer (timestamp_ms) | NO | お気に入り登録日時 |

**主キー:** (`user_id`, `plant_id`) の複合主キー

---

## 4. リレーション一覧

| 親テーブル | 子テーブル | カラム | 削除時動作 |
|-----------|-----------|--------|------------|
| `user` | `session` | `user_id` | CASCADE |
| `user` | `account` | `user_id` | CASCADE |
| `user` | `quiz_result` | `user_id` | CASCADE |
| `user` | `favorite` | `user_id` | CASCADE |
| `plant` | `flower_language` | `plant_id` | CASCADE |
| `plant` | `plant_category` | `plant_id` | CASCADE |
| `plant` | `quiz_question` | `plant_id` | CASCADE |
| `category` | `plant_category` | `category_id` | CASCADE |
| `quiz_question` | `quiz_choice` | `question_id` | CASCADE |
| `quiz_result` | `quiz_result_answer` | `result_id` | CASCADE |
| `plant` | `favorite` | `plant_id` | CASCADE |

---

## 5. シードデータ方針

- 開発・本番サーバー起動時にシードデータを自動投入する
- シードデータには代表的な花（桜・バラ・ひまわり等）を 10〜20 件程度登録する
- 各植物に花言葉・カテゴリ・クイズ問題を最低 1 件ずつ紐付ける
- 管理者アカウント（`admin@example.com`）を必ずシードで作成する
- シード投入は冪等に設計する（`INSERT OR IGNORE` または `upsert`）
