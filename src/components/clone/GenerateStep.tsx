"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AudioPlayer } from "@/components/AudioPlayer";
import { StreamPlayer, GeneratingIndicator } from "@/components/StreamPlayer";
import { useSettings } from "@/lib/store";
import { Loader2, Copy } from "lucide-react";
import { StepBadge } from "./StepBadge";

interface GenerateStepProps {
  busy: boolean;
  disabled: boolean;
  onGenerate: () => void;
  gen: {
    isGenerating: boolean;
    error: string | null;
    audioURL: string | null;
  };
  stream: {
    isStreaming: boolean;
    isPlaying: boolean;
    downloadURL: string | null;
    error: string | null;
    stop: () => void;
  };
}

export function GenerateStep({
  busy,
  disabled,
  onGenerate,
  gen,
  stream,
}: GenerateStepProps) {
  const format = useSettings((s) => s.format);

  return (
    <Card>
      <CardContent className="space-y-4 pt-6">
        <StepBadge step={3} label="生成" />

        <Button
          onClick={onGenerate}
          disabled={disabled}
          className="w-full gap-2"
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
          {busy ? "生成中..." : "クローン音声を生成"}
        </Button>

        {gen.isGenerating && <GeneratingIndicator />}
        {gen.error && <p className="text-sm text-destructive">{gen.error}</p>}
        {gen.audioURL && (
          <AudioPlayer src={gen.audioURL} filename={`clone.${format}`} />
        )}

        <StreamPlayer
          isStreaming={stream.isStreaming}
          isPlaying={stream.isPlaying}
          downloadURL={stream.downloadURL}
          onStop={stream.stop}
          filename="clone_stream.wav"
        />
        {stream.error && (
          <p className="text-sm text-destructive">{stream.error}</p>
        )}
      </CardContent>
    </Card>
  );
}
