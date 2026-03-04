"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { useVoices } from "@/hooks/useVoices";
import { AudioRecorder } from "@/components/AudioRecorder";
import { Plus, Trash2, Loader2, Library, Pencil } from "lucide-react";
import { toast } from "sonner";
import { useCallback } from "react";

export default function VoicesPage() {
  const { voices, loading, error, add, update, remove } = useVoices();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [audioText, setAudioText] = useState("");
  const [description, setDescription] = useState("");
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [editingVoice, setEditingVoice] = useState<{
    voice_id: string;
    name: string;
    description: string;
    audio_text: string;
  } | null>(null);
  const [editSaving, setEditSaving] = useState(false);

  const onRecorded = useCallback((blob: Blob) => {
    setRecordedBlob(blob);
  }, []);

  const handleSave = async () => {
    if (!name.trim() || !recordedBlob) {
      toast.error("名前と録音が必要です");
      return;
    }
    setSaving(true);
    try {
      const file = new File([recordedBlob], `${name}.webm`, {
        type: "audio/webm",
      });
      await add({
        name,
        audio: file,
        audio_text: audioText || undefined,
        description: description || undefined,
      });
      toast.success("ボイスを保存しました");
      setOpen(false);
      setName("");
      setAudioText("");
      setDescription("");
      setRecordedBlob(null);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (voiceId: string) => {
    setDeleting(voiceId);
    try {
      await remove(voiceId);
      toast.success("削除しました");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setDeleting(null);
    }
  };

  const handleEdit = async () => {
    if (!editingVoice) return;
    setEditSaving(true);
    try {
      await update(editingVoice.voice_id, {
        name: editingVoice.name,
        description: editingVoice.description || undefined,
        audio_text: editingVoice.audio_text || undefined,
      });
      toast.success("更新しました");
      setEditingVoice(null);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setEditSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            ボイスライブラリ
          </h2>
          <p className="text-muted-foreground">
            参考音声を管理し、クローンに使用します
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              追加
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>新しいボイスを追加</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>名前（ID）</Label>
                <Input
                  placeholder="my_voice"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <AudioRecorder onRecorded={onRecorded} />
              <div className="space-y-2">
                <Label>音声のテキスト内容（任意）</Label>
                <Input
                  placeholder="録音で話している内容..."
                  value={audioText}
                  onChange={(e) => setAudioText(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>説明（任意）</Label>
                <Textarea
                  placeholder="このボイスの説明..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                />
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">キャンセル</Button>
              </DialogClose>
              <Button
                onClick={handleSave}
                disabled={saving || !name.trim() || !recordedBlob}
                className="gap-2"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                保存
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          読み込み中...
        </div>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}

      {!loading && voices.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Library className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">
              ボイスがまだありません。「追加」ボタンから録音して保存してください。
            </p>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {voices.map((v) => (
          <Card key={v.voice_id}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{v.name}</CardTitle>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-foreground"
                    onClick={() =>
                      setEditingVoice({
                        voice_id: v.voice_id,
                        name: v.name,
                        description: v.description || "",
                        audio_text: v.audio_text || "",
                      })
                    }
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>削除の確認</DialogTitle>
                      </DialogHeader>
                      <p className="text-sm text-muted-foreground">
                        「{v.name}
                        」を削除してもよろしいですか？この操作は元に戻せません。
                      </p>
                      <DialogFooter>
                        <DialogClose asChild>
                          <Button variant="outline">キャンセル</Button>
                        </DialogClose>
                        <Button
                          variant="destructive"
                          onClick={() => handleDelete(v.voice_id)}
                          disabled={deleting === v.voice_id}
                          className="gap-2"
                        >
                          {deleting === v.voice_id && (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          )}
                          削除
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-1">
              {v.description && <p>{v.description}</p>}
              {v.audio_text && (
                <p className="text-xs">テキスト: {v.audio_text}</p>
              )}
              <p className="text-xs">
                作成日: {new Date(v.created_at).toLocaleString("ja-JP")}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog
        open={!!editingVoice}
        onOpenChange={(o) => !o && setEditingVoice(null)}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>ボイスを編集</DialogTitle>
          </DialogHeader>
          {editingVoice && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>名前</Label>
                <Input
                  value={editingVoice.name}
                  onChange={(e) =>
                    setEditingVoice({ ...editingVoice, name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>音声のテキスト内容</Label>
                <Input
                  value={editingVoice.audio_text}
                  onChange={(e) =>
                    setEditingVoice({
                      ...editingVoice,
                      audio_text: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>説明</Label>
                <Textarea
                  value={editingVoice.description}
                  onChange={(e) =>
                    setEditingVoice({
                      ...editingVoice,
                      description: e.target.value,
                    })
                  }
                  rows={2}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingVoice(null)}>
              キャンセル
            </Button>
            <Button
              onClick={handleEdit}
              disabled={editSaving || !editingVoice?.name.trim()}
              className="gap-2"
            >
              {editSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
