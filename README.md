# Qwen TTS フロントエンド

Qwen3-TTS 音声合成サービス (localhost:8002) のフロントエンド UI。

## 機能

- **音声合成 (TTS)** — テキストから音声を生成（49種の内蔵ボイス）
- **ボイスクローン** — マイクで録音→参考音声として使用→その声でTTS生成
- **ボイスデザイン** — 自然言語で声の特徴を記述して新しい声を生成
- **ボイスライブラリ** — 参考音声の管理（保存・削除）
- **ステータス** — モデルのロード状態・サービスの稼働状態

## 技術スタック

- Next.js 16 (App Router, TypeScript, Tailwind CSS v4)
- shadcn/ui コンポーネント
- Bun ランタイム
- Docker (OrbStack)

## 開発

```bash
bun install
bun dev
# http://localhost:3000
```

バックエンド (qwen-tts) が localhost:8002 で起動している必要があります。

## デプロイ (Docker)

```bash
docker compose up -d
# http://localhost:3000
```

## 環境変数

| 変数 | デフォルト | 説明 |
|------|-----------|------|
| `TTS_API_URL` | `http://localhost:8002` | TTS バックエンドの URL |

## コアフロー: 録音→クローン

1. 「ボイスクローン」ページで録音ボタンを押す
2. 3〜5秒の音声を録音
3. （任意）名前を付けて保存
4. テキストを入力して「クローン音声を生成」
5. 生成された音声を再生・ダウンロード
