"use client";

import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { AUDIO_FORMATS } from "@/lib/constants";
import { useSettings, settingsActions } from "@/lib/store";

export function FormatToggle() {
  const format = useSettings((s) => s.format);

  return (
    <div className="space-y-2">
      <Label>フォーマット</Label>
      <ToggleGroup
        type="single"
        value={format}
        onValueChange={(v) => v && settingsActions.setFormat(v)}
        className="justify-start"
      >
        {AUDIO_FORMATS.map((f) => (
          <ToggleGroupItem key={f.value} value={f.value} size="sm">
            {f.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
