"use client";

import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { MODEL_SIZES } from "@/lib/constants";
import { useSettings, settingsActions } from "@/lib/store";

export function ModelToggle() {
  const modelSize = useSettings((s) => s.modelSize);

  return (
    <div className="space-y-2">
      <Label>モデル</Label>
      <ToggleGroup
        type="single"
        value={modelSize}
        onValueChange={(v) => v && settingsActions.setModelSize(v)}
        className="justify-start"
      >
        {MODEL_SIZES.map((m) => (
          <ToggleGroupItem key={m.value} value={m.value} size="sm">
            {m.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
