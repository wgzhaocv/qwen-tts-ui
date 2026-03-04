"use client";

import { useAudioRecorder } from "@/hooks/useAudioRecorder";
import { Button } from "@/components/ui/button";
import { Mic, Square, RotateCcw } from "lucide-react";
import { AudioPlayer } from "./AudioPlayer";
import { WaveformVisualizer } from "./WaveformVisualizer";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useEffect, useMemo } from "react";

interface AudioRecorderProps {
  onRecorded: (blob: Blob) => void;
}

export function AudioRecorder({ onRecorded }: AudioRecorderProps) {
  const {
    isRecording,
    duration,
    blob,
    error,
    start,
    stop,
    reset,
    devices,
    selectedDeviceId,
    selectDevice,
    analyserNode,
  } = useAudioRecorder();
  const previewURL = useMemo(() => {
    if (!blob) return null;
    return URL.createObjectURL(blob);
  }, [blob]);

  useEffect(() => {
    if (!blob) return;
    onRecorded(blob);
  }, [blob, onRecorded]);

  useEffect(() => {
    if (!previewURL) return;
    return () => URL.revokeObjectURL(previewURL);
  }, [previewURL]);

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
          <Mic className="h-3.5 w-3.5" />
          マイク
        </Label>
        <Select
          value={selectedDeviceId || "_default"}
          onValueChange={(v) => selectDevice(v === "_default" ? "" : v)}
        >
          <SelectTrigger className="h-8 text-xs">
            <SelectValue placeholder="デフォルト" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="_default">デフォルト</SelectItem>
            {devices
              .filter((d) => d.deviceId)
              .map((d) => (
                <SelectItem key={d.deviceId} value={d.deviceId}>
                  {d.label}
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
      </div>

      <WaveformVisualizer analyser={analyserNode} isRecording={isRecording} />

      <div className="flex items-center gap-3">
        {!isRecording && !blob && (
          <Button onClick={start} variant="default" className="gap-2">
            <Mic className="h-4 w-4" />
            録音開始
          </Button>
        )}
        {isRecording && (
          <>
            <Button onClick={stop} variant="destructive" className="gap-2">
              <Square className="h-3 w-3" />
              停止
            </Button>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-sm font-mono tabular-nums">
                {duration.toFixed(1)}秒
              </span>
            </div>
          </>
        )}
        {blob && !isRecording && (
          <Button onClick={reset} variant="outline" className="gap-2">
            <RotateCcw className="h-4 w-4" />
            録り直し
          </Button>
        )}
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <p className="text-xs text-muted-foreground">
        3〜5秒の音声を録音してください（参考音声として使用されます）
      </p>

      {previewURL && <AudioPlayer src={previewURL} filename="recording.webm" />}
    </div>
  );
}
