"use client";

import { useCallback } from "react";
import { FileText } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { SAMPLE_TEXTS } from "@/lib/constants";
import { useSettings } from "@/lib/store";

interface AiTextareaProps {
  id?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  aiType?: "tts" | "clone" | "design";
  className?: string;
}

export function AiTextarea({
  id,
  label,
  value,
  onChange,
  placeholder,
  rows = 4,
  aiType = "tts",
  className,
}: AiTextareaProps) {
  const language = useSettings((s) => s.language);

  const handleFillSample = useCallback(() => {
    const text = SAMPLE_TEXTS[aiType]?.[language];
    if (text) {
      onChange(text);
    }
  }, [aiType, language, onChange]);

  return (
    <div className={`space-y-2 ${className || ""}`}>
      <div className="flex items-center justify-between">
        <Label htmlFor={id}>{label}</Label>
        <Button
          variant="outline"
          size="sm"
          onClick={handleFillSample}
          className="h-7 text-xs gap-1"
        >
          <FileText className="h-3 w-3" />
          サンプル
        </Button>
      </div>
      <Textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
      />
    </div>
  );
}
