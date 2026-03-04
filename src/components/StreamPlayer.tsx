"use client";

import { Button } from "@/components/ui/button";
import { Download, Loader2, Square, Volume2 } from "lucide-react";

interface StreamPlayerProps {
  isStreaming: boolean;
  isPlaying: boolean;
  downloadURL: string | null;
  onStop: () => void;
  filename?: string;
}

export function StreamPlayer({
  isStreaming,
  isPlaying,
  downloadURL,
  onStop,
  filename = "stream.wav",
}: StreamPlayerProps) {
  if (!isStreaming && !isPlaying && !downloadURL) return null;

  return (
    <div className="flex items-center gap-2 mt-3 p-3 rounded-lg bg-muted/50">
      {(isStreaming || isPlaying) && (
        <>
          <Volume2 className="h-4 w-4 text-primary animate-pulse" />
          <span className="text-sm flex-1">
            {isStreaming ? "ストリーミング中..." : "再生中..."}
          </span>
          <Button variant="outline" size="icon" onClick={onStop}>
            <Square className="h-3 w-3" />
          </Button>
        </>
      )}
      {!isStreaming && !isPlaying && downloadURL && (
        <>
          <Volume2 className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm flex-1 text-muted-foreground">完了</span>
          <Button variant="ghost" size="icon" asChild>
            <a href={downloadURL} download={filename}>
              <Download className="h-4 w-4" />
            </a>
          </Button>
        </>
      )}
    </div>
  );
}

export function GeneratingIndicator() {
  return (
    <div className="flex items-center gap-2 mt-3 p-3 rounded-lg bg-muted/50">
      <Loader2 className="h-4 w-4 animate-spin" />
      <span className="text-sm">生成中...</span>
    </div>
  );
}
