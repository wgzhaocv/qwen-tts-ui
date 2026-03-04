"use client";

import { Card, CardContent } from "@/components/ui/card";
import { AiTextarea } from "@/components/AiTextarea";
import { LanguageToggle } from "@/components/settings/LanguageToggle";
import { ModelToggle } from "@/components/settings/ModelToggle";
import { FormatToggle } from "@/components/settings/FormatToggle";
import { StreamingSwitch } from "@/components/settings/StreamingSwitch";
import { StepBadge } from "./StepBadge";

interface GenerationSettingsStepProps {
  text: string;
  onTextChange: (text: string) => void;
  description: string;
  onDescriptionChange: (desc: string) => void;
}

export function GenerationSettingsStep({
  text,
  onTextChange,
  description,
  onDescriptionChange,
}: GenerationSettingsStepProps) {
  return (
    <Card>
      <CardContent className="space-y-4 pt-6">
        <StepBadge step={2} label="テキストを入力" />

        <AiTextarea
          id="clone-text"
          label="生成するテキスト"
          placeholder="クローンした声で読み上げるテキスト..."
          value={text}
          onChange={onTextChange}
          rows={3}
          aiType="clone"
        />

        <div className="space-y-1">
          <AiTextarea
            id="clone-design"
            label="ボイスの説明（任意）"
            placeholder="例: 落ち着いた低音の男性ボイス、プロフェッショナルなトーン"
            value={description}
            onChange={onDescriptionChange}
            rows={2}
            aiType="design"
          />
          <p className="text-xs text-muted-foreground">
            音声ソースがない場合、この説明からボイスをデザインします（1.7B
            モデル専用）
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <LanguageToggle />
          <ModelToggle />
          <FormatToggle />
        </div>

        <StreamingSwitch />
      </CardContent>
    </Card>
  );
}
