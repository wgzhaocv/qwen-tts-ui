"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getHealth, getModels, type ModelStatus } from "@/lib/api";
import { Server, RefreshCw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const MODEL_LABELS: Record<string, { name: string; desc: string }> = {
  "0.6b_base": { name: "0.6B Base", desc: "基本 TTS + ボイスクローン" },
  "1.7b_base": { name: "1.7B Base", desc: "高品質 TTS + ボイスクローン" },
  "1.7b_voice_design": {
    name: "1.7B VoiceDesign",
    desc: "自然言語ボイスデザイン",
  },
};

export default function StatusPage() {
  const [healthy, setHealthy] = useState<boolean | null>(null);
  const [models, setModels] = useState<ModelStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const inFlightRef = useRef(false);

  const refresh = useCallback(async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setLoading(true);
    try {
      const [h, m] = await Promise.all([getHealth(), getModels()]);
      setHealthy(h.status === "ok");
      setModels(m);
    } catch {
      setHealthy(false);
      setModels(null);
    } finally {
      setLoading(false);
      inFlightRef.current = false;
    }
  }, []);

  useEffect(() => {
    void refresh();
    const interval = window.setInterval(() => {
      void refresh();
    }, 10000);
    return () => clearInterval(interval);
  }, [refresh]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">ステータス</h2>
          <p className="text-muted-foreground">サービスとモデルの状態</p>
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={refresh}
          disabled={loading}
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Server className="h-4 w-4" />
            サービス状態
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2">
            <span
              className={`h-3 w-3 rounded-full ${
                healthy === null
                  ? "bg-muted"
                  : healthy
                    ? "bg-green-500"
                    : "bg-red-500"
              }`}
            />
            <span className="text-sm">
              {healthy === null
                ? "確認中..."
                : healthy
                  ? "正常稼働中"
                  : "接続エラー"}
            </span>
            <span className="text-xs text-muted-foreground ml-auto">
              10秒ごとに自動更新
            </span>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {models &&
          Object.entries(models).map(([key, info]) => {
            const meta = MODEL_LABELS[key] || { name: key, desc: "" };
            return (
              <Card key={key}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center justify-between">
                    {meta.name}
                    <Badge variant={info.loaded ? "default" : "secondary"}>
                      {info.loaded ? "ロード済み" : "未ロード"}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground space-y-1">
                  <p>{meta.desc}</p>
                  <p className="text-xs font-mono truncate">{info.model_id}</p>
                </CardContent>
              </Card>
            );
          })}
      </div>

      {!models && !loading && (
        <p className="text-sm text-muted-foreground">
          モデル情報を取得できません。サービスが起動しているか確認してください。
        </p>
      )}
    </div>
  );
}
