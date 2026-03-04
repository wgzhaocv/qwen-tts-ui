# Qwen TTS Frontend

qwen-tts (localhost:8002) の音声合成フロントエンド。

## 技術スタック

Next.js 16 + shadcn/ui (new-york) + Tailwind CSS v4 + Bun。デプロイ: Docker, ポート 4000。

## 構造

```
src/
  app/           — ページ (tts, clone, design, voices, status)
  app/api/       — Next.js API ルート (録音ファイル保存)
  components/    — カスタムコンポーネント + ui/ (shadcn)
  hooks/         — useStreamingAudio, useGenerateAudio, useVoices, useAudioRecorder
  lib/           — api.ts (fetch), constants.ts, audio-utils.ts (PCM/WAV)
```

## API プロキシ

`next.config.ts` の rewrites で `/api/tts/*` → `TTS_API_URL/*` にプロキシ。CORS 回避。
Docker ビルド時に `ARG TTS_API_URL=http://host.docker.internal:8002` で焼き込み。

## 流式音声再生

SSE で base64 PCM16 チャンクを受信 → Web Audio API `AudioContext(sampleRate: 24000)` でリアルタイム再生。
各チャンクを `AudioBufferSourceNode` で `start(nextTime)` スケジューリングしてシームレス再生。
全サンプルを保持し、終了後 WAV エンコードしてダウンロード可能にする。

## コアフロー: 録音 → クローン

1. `/clone` ページで `useAudioRecorder` フックでブラウザ録音 (MediaRecorder, WebM)
2. 録音データを qwen-tts `/voices` API に登録（名前付き保存）
3. `voice_id` を指定して `/clone/generate` で TTS 生成
4. 音声を再生・ダウンロード

## コマンド

```bash
bun dev                    # 開発 (localhost:3000)
bun run build              # ビルド
docker compose up -d       # デプロイ (localhost:4000)
docker compose down        # 停止
docker compose build       # リビルド
```
