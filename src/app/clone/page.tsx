"use client";

import { useState, useCallback } from "react";
import { useGenerateAudio } from "@/hooks/useGenerateAudio";
import { useStreamingAudio } from "@/hooks/useStreamingAudio";
import {
  generateClone,
  streamClone,
  generateDesign,
  streamDesign,
} from "@/lib/api";
import { settingsActions } from "@/lib/store";
import { toast } from "sonner";
import { AudioSourceStep } from "@/components/clone/AudioSourceStep";
import { GenerationSettingsStep } from "@/components/clone/GenerationSettingsStep";
import { GenerateStep } from "@/components/clone/GenerateStep";

type SourceType = "record" | "upload" | "saved";

export default function ClonePage() {
  const [sourceType, setSourceType] = useState<SourceType>("record");
  const [text, setText] = useState("");
  const [description, setDescription] = useState("");
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [audioText, setAudioText] = useState("");
  const [selectedVoiceId, setSelectedVoiceId] = useState("");

  const gen = useGenerateAudio();
  const stream = useStreamingAudio();

  const getReferenceAudioFile = useCallback(() => {
    if (!recordedBlob) return null;
    return new File([recordedBlob], "recording.wav", { type: "audio/wav" });
  }, [recordedBlob]);

  const handleGenerate = async () => {
    if (!text.trim()) {
      toast.error("テキストを入力してください");
      return;
    }

    if (
      (sourceType === "record" || sourceType === "upload") &&
      recordedBlob &&
      !audioText.trim()
    ) {
      toast.error(
        "参考音声のテキスト内容を入力してください（クローンに必要です）",
      );
      return;
    }

    const referenceAudioFile = getReferenceAudioFile();
    const { language, modelSize, format, streaming } =
      settingsActions.getSnapshot();

    // Determine if we should use clone or design API
    const useDesign = !hasSource && description.trim();

    if (useDesign) {
      // No audio source → use design API with voice description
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
      return;
    }

    if (streaming) {
      if (sourceType === "saved") {
        if (!selectedVoiceId) {
          toast.error("保存済みボイスを選択してください");
          return;
        }
        const { url, init } = streamClone({
          text,
          language,
          model_size: modelSize,
          voice_id: selectedVoiceId,
        });
        stream.stream(url, init);
      } else if (referenceAudioFile) {
        const { url, init } = streamClone({
          text,
          language,
          model_size: modelSize,
          audio: referenceAudioFile,
          audio_text: audioText || undefined,
        });
        stream.stream(url, init);
      } else {
        toast.error("録音するか、ボイスの説明を入力してください");
      }
    } else {
      gen.generate(() => {
        if (selectedVoiceId && sourceType === "saved") {
          return generateClone({
            text,
            language,
            format,
            model_size: modelSize,
            voice_id: selectedVoiceId,
          });
        } else if (referenceAudioFile) {
          return generateClone({
            text,
            language,
            format,
            model_size: modelSize,
            audio: referenceAudioFile,
            audio_text: audioText || undefined,
          });
        }
        throw new Error("録音するか、ボイスの説明を入力してください");
      });
    }
  };

  const busy = gen.isGenerating || stream.isStreaming;
  const hasSource =
    (sourceType === "saved" && !!selectedVoiceId) ||
    ((sourceType === "record" || sourceType === "upload") && !!recordedBlob);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">ボイスクローン</h2>
        <p className="text-muted-foreground">
          参考音声を録音またはアップロードして、その声を再現します
        </p>
      </div>

      <AudioSourceStep
        sourceType={sourceType}
        onSourceTypeChange={setSourceType}
        recordedBlob={recordedBlob}
        onRecordedBlobChange={setRecordedBlob}
        audioText={audioText}
        onAudioTextChange={setAudioText}
        selectedVoiceId={selectedVoiceId}
        onSelectedVoiceIdChange={setSelectedVoiceId}
      />

      <GenerationSettingsStep
        text={text}
        onTextChange={setText}
        description={description}
        onDescriptionChange={setDescription}
      />

      <GenerateStep
        busy={busy}
        disabled={busy || !text.trim() || (!hasSource && !description.trim())}
        onGenerate={handleGenerate}
        gen={gen}
        stream={stream}
      />
    </div>
  );
}
