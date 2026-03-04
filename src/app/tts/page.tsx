"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { AiTextarea } from "@/components/AiTextarea";
import { VoiceSelector } from "@/components/VoiceSelector";
import { AudioPlayer } from "@/components/AudioPlayer";
import { StreamPlayer, GeneratingIndicator } from "@/components/StreamPlayer";
import { LanguageToggle } from "@/components/settings/LanguageToggle";
import { ModelToggle } from "@/components/settings/ModelToggle";
import { FormatToggle } from "@/components/settings/FormatToggle";
import { StreamingSwitch } from "@/components/settings/StreamingSwitch";
import { useGenerateAudio } from "@/hooks/useGenerateAudio";
import { useStreamingAudio } from "@/hooks/useStreamingAudio";
import { generateTTS, streamTTS } from "@/lib/api";
import { BUILTIN_VOICES } from "@/lib/constants";
import { settingsActions, useSettings } from "@/lib/store";
import { Mic, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function TTSPage() {
  const [text, setText] = useState("");
  const [voice, setVoice] = useState("Chelsie");

  const gen = useGenerateAudio();
  const stream = useStreamingAudio();

  const handleGenerate = async () => {
    if (!text.trim()) {
      toast.error("テキストを入力してください");
      return;
    }
    const { language, modelSize, format, streaming } =
      settingsActions.getSnapshot();

    if (streaming) {
      const { url, init } = streamTTS({
        text,
        voice,
        language,
        model_size: modelSize,
      });
      stream.stream(url, init);
    } else {
      gen.generate(() =>
        generateTTS({ text, voice, language, format, model_size: modelSize }),
      );
    }
  };

  const busy = gen.isGenerating || stream.isStreaming;
  const format = useSettings((s) => s.format);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">音声合成</h2>
        <p className="text-muted-foreground">テキストから音声を生成します</p>
      </div>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <AiTextarea
            id="text"
            label="テキスト"
            placeholder="音声に変換したいテキストを入力..."
            value={text}
            onChange={setText}
            rows={4}
            aiType="tts"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>ボイス</Label>
              <VoiceSelector value={voice} onValueChange={setVoice} />
            </div>

            <LanguageToggle
              onLanguageChange={(v) => {
                const voicesInLanguage = BUILTIN_VOICES.filter(
                  (vi) => vi.language === v,
                );
                if (
                  voicesInLanguage.length > 0 &&
                  !voicesInLanguage.some((vi) => vi.name === voice)
                ) {
                  setVoice(voicesInLanguage[0].name);
                }
              }}
            />

            <ModelToggle />
            <FormatToggle />
          </div>

          <StreamingSwitch />

          <Button
            onClick={handleGenerate}
            disabled={busy || !text.trim()}
            className="w-full gap-2"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
            {busy ? "生成中..." : "音声を生成"}
          </Button>

          {gen.isGenerating && <GeneratingIndicator />}
          {gen.error && <p className="text-sm text-destructive">{gen.error}</p>}
          {gen.audioURL && (
            <AudioPlayer src={gen.audioURL} filename={`tts.${format}`} />
          )}

          <StreamPlayer
            isStreaming={stream.isStreaming}
            isPlaying={stream.isPlaying}
            downloadURL={stream.downloadURL}
            onStop={stream.stop}
            filename="tts_stream.wav"
          />
          {stream.error && (
            <p className="text-sm text-destructive">{stream.error}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
