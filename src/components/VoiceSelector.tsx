"use client";

import { useMemo } from "react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BUILTIN_VOICES } from "@/lib/constants";
import { useSettings } from "@/lib/store";

interface VoiceSelectorProps {
  value: string;
  onValueChange: (value: string) => void;
}

const LANGUAGE_LABELS: Record<string, string> = {
  en: "英語",
  zh: "中国語",
  ja: "日本語",
};

export function VoiceSelector({ value, onValueChange }: VoiceSelectorProps) {
  const language = useSettings((s) => s.language);

  const groupedVoices = useMemo(() => {
    const filteredByLanguage = BUILTIN_VOICES.filter(
      (voice) => voice.language === language,
    );
    const filtered =
      filteredByLanguage.length > 0 ? filteredByLanguage : BUILTIN_VOICES;
    const byLang = new Map<string, (typeof BUILTIN_VOICES)[number][]>();
    for (const voice of filtered) {
      const voices = byLang.get(voice.language);
      if (voices) {
        voices.push(voice);
      } else {
        byLang.set(voice.language, [voice]);
      }
    }
    return Array.from(byLang.entries());
  }, [language]);

  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger>
        <SelectValue placeholder="ボイスを選択" />
      </SelectTrigger>
      <SelectContent>
        {groupedVoices.map(([lang, voices]) => (
          <SelectGroup key={lang}>
            <SelectLabel>{LANGUAGE_LABELS[lang] || lang}</SelectLabel>
            {voices.map((v) => (
              <SelectItem key={v.name} value={v.name}>
                {v.name} ({v.gender === "female" ? "女性" : "男性"})
              </SelectItem>
            ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  );
}
