"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AudioRecorder } from "@/components/AudioRecorder";
import { useVoices } from "@/hooks/useVoices";
import { createVoice, transcribeAudio } from "@/lib/api";
import { VoiceInfo } from "@/lib/api";
import {
  Loader2,
  Upload,
  FileAudio,
  X,
  Mic,
  FolderOpen,
  Languages,
} from "lucide-react";
import { toast } from "sonner";
import { encodeWAV } from "@/lib/audio-utils";
import { useSettings } from "@/lib/store";
import { StepBadge } from "./StepBadge";

type SourceType = "record" | "upload" | "saved";

interface AudioSourceStepProps {
  sourceType: SourceType;
  onSourceTypeChange: (type: SourceType) => void;
  recordedBlob: Blob | null;
  onRecordedBlobChange: (blob: Blob | null) => void;
  audioText: string;
  onAudioTextChange: (text: string) => void;
  selectedVoiceId: string;
  onSelectedVoiceIdChange: (id: string) => void;
}

export function AudioSourceStep({
  sourceType,
  onSourceTypeChange,
  recordedBlob,
  onRecordedBlobChange,
  audioText,
  onAudioTextChange,
  selectedVoiceId,
  onSelectedVoiceIdChange,
}: AudioSourceStepProps) {
  const [saveName, setSaveName] = useState("");
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(
    null,
  );
  const uploadedPreviewUrlRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const language = useSettings((s) => s.language);
  const {
    voices,
    loading: voicesLoading,
    refresh: refreshVoices,
  } = useVoices({ enabled: sourceType === "saved" });

  const setPreviewUrl = useCallback((nextUrl: string | null) => {
    if (uploadedPreviewUrlRef.current) {
      URL.revokeObjectURL(uploadedPreviewUrlRef.current);
      uploadedPreviewUrlRef.current = null;
    }
    uploadedPreviewUrlRef.current = nextUrl;
    setUploadedPreviewUrl(nextUrl);
  }, []);

  useEffect(() => {
    return () => {
      if (!uploadedPreviewUrlRef.current) return;
      URL.revokeObjectURL(uploadedPreviewUrlRef.current);
      uploadedPreviewUrlRef.current = null;
    };
  }, []);

  const getReferenceAudioFile = useCallback(() => {
    if (uploadedFile) return uploadedFile;
    if (!recordedBlob) return null;
    return new File([recordedBlob], "recording.wav", { type: "audio/wav" });
  }, [uploadedFile, recordedBlob]);

  const handleTranscribe = async () => {
    const file = getReferenceAudioFile();
    if (!file) return;
    setIsTranscribing(true);
    try {
      const result = await transcribeAudio({ audio: file, language });
      onAudioTextChange(result.text);
      toast.success(`文字起こし完了（${result.language}）`);
    } catch (err) {
      toast.error(`文字起こし失敗: ${(err as Error).message}`);
    } finally {
      setIsTranscribing(false);
    }
  };

  const onRecorded = useCallback(
    (blob: Blob) => {
      onRecordedBlobChange(blob);
      setUploadedFile(null);
      setPreviewUrl(null);
    },
    [onRecordedBlobChange, setPreviewUrl],
  );

  const handleFileUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      e.target.value = "";
      setPreviewUrl(null);

      let blob: Blob = file;
      let wavFile: File = file;
      if (!file.type.includes("wav")) {
        let ctx: AudioContext | null = null;
        try {
          const arrayBuffer = await file.arrayBuffer();
          ctx = new AudioContext();
          const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
          const float32 = audioBuffer.getChannelData(0);
          blob = encodeWAV(float32, audioBuffer.sampleRate);
          wavFile = new File([blob], file.name.replace(/\.[^.]+$/, ".wav"), {
            type: "audio/wav",
          });
        } catch {
          toast.error("音声ファイルの変換に失敗しました");
          return;
        } finally {
          if (ctx) void ctx.close();
        }
      }

      onRecordedBlobChange(blob);
      setUploadedFile(wavFile);
      setPreviewUrl(URL.createObjectURL(blob));
    },
    [onRecordedBlobChange, setPreviewUrl],
  );

  const clearUploadedFile = useCallback(() => {
    setUploadedFile(null);
    onRecordedBlobChange(null);
    setPreviewUrl(null);
  }, [onRecordedBlobChange, setPreviewUrl]);

  const handleSaveVoice = async () => {
    const referenceAudioFile = getReferenceAudioFile();
    if (!referenceAudioFile || !saveName.trim()) {
      toast.error("録音と名前が必要です");
      return;
    }
    try {
      const savedVoice = await createVoice({
        name: saveName,
        audio: referenceAudioFile,
        audio_text: audioText || undefined,
        description: `録音から保存 (${new Date().toLocaleString("ja-JP")})`,
      });
      toast.success("ボイスを保存しました");
      await refreshVoices();
      onSelectedVoiceIdChange(savedVoice.voice_id);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  return (
    <Card>
      <CardContent className="pt-6 space-y-4">
        <StepBadge step={1} label="音声ソースを選択" />

        <ToggleGroup
          type="single"
          value={sourceType}
          onValueChange={(v) => v && onSourceTypeChange(v as SourceType)}
          className="justify-start"
        >
          <ToggleGroupItem value="record" className="gap-1.5">
            <Mic className="h-4 w-4" />
            マイクで録音
          </ToggleGroupItem>
          <ToggleGroupItem value="upload" className="gap-1.5">
            <Upload className="h-4 w-4" />
            ファイルアップロード
          </ToggleGroupItem>
          <ToggleGroupItem value="saved" className="gap-1.5">
            <FolderOpen className="h-4 w-4" />
            保存済みボイス
          </ToggleGroupItem>
        </ToggleGroup>

        {sourceType === "record" && <AudioRecorder onRecorded={onRecorded} />}

        {sourceType === "upload" && (
          <div className="space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={handleFileUpload}
            />
            {uploadedFile ? (
              <div className="flex items-center gap-3 rounded-md border p-3">
                <FileAudio className="h-5 w-5 text-muted-foreground shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {uploadedFile.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {(uploadedFile.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                {uploadedPreviewUrl && (
                  <audio
                    src={uploadedPreviewUrl}
                    controls
                    className="h-8 max-w-48"
                  />
                )}
                <Button variant="ghost" size="icon" onClick={clearUploadedFile}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                className="w-full gap-2"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-4 w-4" />
                音声ファイルを選択
              </Button>
            )}
          </div>
        )}

        {sourceType === "saved" && (
          <div className="space-y-2">
            {voicesLoading ? (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">読み込み中...</span>
              </div>
            ) : voices.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                保存済みボイスがありません。「マイクで録音」から録音して保存してください。
              </p>
            ) : (
              <Select
                value={selectedVoiceId}
                onValueChange={onSelectedVoiceIdChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="ボイスを選択" />
                </SelectTrigger>
                <SelectContent>
                  {voices
                    .filter((v: VoiceInfo) => v.voice_id)
                    .map((v: VoiceInfo) => (
                      <SelectItem key={v.voice_id} value={v.voice_id}>
                        {v.name}
                        {v.description ? ` — ${v.description}` : ""}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            )}
          </div>
        )}

        {(sourceType === "record" || sourceType === "upload") &&
          recordedBlob && (
            <div className="space-y-3 rounded-md border p-3">
              <div className="space-y-2">
                <Label>
                  参考音声のテキスト内容{" "}
                  <span className="text-destructive">*</span>
                </Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="参考音声で話している内容（クローンに必須）"
                    value={audioText}
                    onChange={(e) => onAudioTextChange(e.target.value)}
                    className="flex-1"
                  />
                  <Button
                    variant="outline"
                    onClick={handleTranscribe}
                    disabled={isTranscribing || !recordedBlob}
                    className="gap-1.5 shrink-0"
                  >
                    {isTranscribing ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Languages className="h-4 w-4" />
                    )}
                    {isTranscribing ? "認識中..." : "文字起こし"}
                  </Button>
                </div>
              </div>
              <div className="flex items-end gap-2">
                <div className="flex-1 space-y-2">
                  <Label>名前を付けて保存（任意）</Label>
                  <Input
                    placeholder="my_voice"
                    value={saveName}
                    onChange={(e) => setSaveName(e.target.value)}
                  />
                </div>
                <Button
                  variant="outline"
                  onClick={handleSaveVoice}
                  disabled={!saveName.trim()}
                  className="gap-2"
                >
                  <Upload className="h-4 w-4" />
                  保存
                </Button>
              </div>
            </div>
          )}
      </CardContent>
    </Card>
  );
}
