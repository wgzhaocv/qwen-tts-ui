"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Download, Play, Pause } from "lucide-react";
import { useState } from "react";

interface AudioPlayerProps {
  src: string | null;
  filename?: string;
}

export function AudioPlayer({ src, filename = "audio.wav" }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  if (!src) return null;

  const toggle = () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
    } else {
      el.play();
    }
  };

  return (
    <div className="flex items-center gap-2 mt-3 p-3 rounded-lg bg-muted/50">
      <audio
        ref={audioRef}
        src={src}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
      <Button
        variant="outline"
        size="icon"
        onClick={toggle}
        className="shrink-0"
      >
        {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
      </Button>
      <div className="flex-1 text-sm text-muted-foreground truncate">
        {filename}
      </div>
      <Button variant="ghost" size="icon" asChild className="shrink-0">
        <a href={src} download={filename}>
          <Download className="h-4 w-4" />
        </a>
      </Button>
    </div>
  );
}
