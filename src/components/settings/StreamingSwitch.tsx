"use client";

import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useSettings, settingsActions } from "@/lib/store";

export function StreamingSwitch() {
  const streaming = useSettings((s) => s.streaming);

  return (
    <div className="flex items-center gap-3">
      <Switch
        checked={streaming}
        onCheckedChange={settingsActions.setStreaming}
      />
      <Label>ストリーミングモード</Label>
    </div>
  );
}
