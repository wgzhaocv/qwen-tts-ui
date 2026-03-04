"use client";

import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { LANGUAGES } from "@/lib/constants";
import { useSettings, settingsActions } from "@/lib/store";

interface LanguageToggleProps {
  onLanguageChange?: (language: string) => void;
}

export function LanguageToggle({ onLanguageChange }: LanguageToggleProps = {}) {
  const language = useSettings((s) => s.language);

  return (
    <div className="space-y-2">
      <Label>言語</Label>
      <ToggleGroup
        type="single"
        value={language}
        onValueChange={(v) => {
          if (!v) return;
          settingsActions.setLanguage(v);
          onLanguageChange?.(v);
        }}
        className="justify-start"
      >
        {LANGUAGES.map((l) => (
          <ToggleGroupItem key={l.code} value={l.code} size="sm">
            {l.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
