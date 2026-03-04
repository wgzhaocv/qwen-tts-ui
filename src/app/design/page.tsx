"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AiTextarea } from "@/components/AiTextarea";
import { Badge } from "@/components/ui/badge";
import { AudioPlayer } from "@/components/AudioPlayer";
import { StreamPlayer, GeneratingIndicator } from "@/components/StreamPlayer";
import { LanguageToggle } from "@/components/settings/LanguageToggle";
import { FormatToggle } from "@/components/settings/FormatToggle";
import { StreamingSwitch } from "@/components/settings/StreamingSwitch";
import { useGenerateAudio } from "@/hooks/useGenerateAudio";
import { useStreamingAudio } from "@/hooks/useStreamingAudio";
import { generateDesign, streamDesign } from "@/lib/api";
import { settingsActions, useSettings } from "@/lib/store";
import { Paintbrush, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function DesignPage() {
  const [text, setText] = useState("");
  const [description, setDescription] = useState("");

  const gen = useGenerateAudio();
  const stream = useStreamingAudio();

  const handleGenerate = async () => {
    if (!text.trim() || !description.trim()) {
      toast.error("テキストとボイスの説明を入力してください");
      return;
    }
    const { language, format, streaming } = settingsActions.getSnapshot();

    if (streaming) {
      const { url, init } = streamDesign({
        text,
        voice_description: description,
        language,
      });
      stream.stream(url, init);
    } else {
      gen.generate(() =>
        generateDesign({
          text,
          voice_description: description,
          language,
          format,
        }),
      );
    }
  };

  const busy = gen.isGenerating || stream.isStreaming;
  const format = useSettings((s) => s.format);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">ボイスデザイン</h2>
          <p className="text-muted-foreground">
            自然言語で声の特徴を説明し、新しい声を生成します
          </p>
        </div>
        <Badge variant="secondary" className="shrink-0">
          1.7B モデル専用
        </Badge>
      </div>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <AiTextarea
            id="design-text"
            label="テキスト"
            placeholder="生成した声で読み上げるテキスト..."
            value={text}
            onChange={setText}
            rows={3}
            aiType="tts"
          />

          <div className="space-y-1">
            <AiTextarea
              id="design-desc"
              label="ボイスの説明"
              placeholder={
                "例: A warm, gentle female voice with a slight British accent, medium pitch\n例: 落ち着いた低音の男性ボイス、プロフェッショナルなトーン"
              }
              value={description}
              onChange={setDescription}
              rows={3}
              aiType="design"
            />
            <p className="text-xs text-muted-foreground">
              英語での記述が推奨されます。声のピッチ、トーン、年齢、性別、アクセントなどを記述してください。
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <LanguageToggle />
            <FormatToggle />
          </div>

          <StreamingSwitch />

          <Button
            onClick={handleGenerate}
            disabled={busy || !text.trim() || !description.trim()}
            className="w-full gap-2"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Paintbrush className="h-4 w-4" />
            )}
            {busy ? "生成中..." : "ボイスをデザイン"}
          </Button>

          {gen.isGenerating && <GeneratingIndicator />}
          {gen.error && <p className="text-sm text-destructive">{gen.error}</p>}
          {gen.audioURL && (
            <AudioPlayer src={gen.audioURL} filename={`design.${format}`} />
          )}

          <StreamPlayer
            isStreaming={stream.isStreaming}
            isPlaying={stream.isPlaying}
            downloadURL={stream.downloadURL}
            onStop={stream.stop}
            filename="design_stream.wav"
          />
          {stream.error && (
            <p className="text-sm text-destructive">{stream.error}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
