import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Camera, Upload, X, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface PhotoUploadProps {
  onUpload?: (files: File[]) => void;
  analyzing?: boolean;
  compact?: boolean;
}

export function PhotoUpload({ onUpload, analyzing = false, compact = false }: PhotoUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [previews, setPreviews] = useState<string[]>([]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const files = Array.from(e.dataTransfer.files).filter((f) =>
      f.type.startsWith("image/")
    );
    if (files.length > 0) {
      const urls = files.map((f) => URL.createObjectURL(f));
      setPreviews((prev) => [...prev, ...urls]);
      onUpload?.(files);
    }
  }, [onUpload]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      const urls = files.map((f) => URL.createObjectURL(f));
      setPreviews((prev) => [...prev, ...urls]);
      onUpload?.(files);
    }
  }, [onUpload]);

  const removePreview = (index: number) => {
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  if (compact) {
    return (
      <label
        className="flex items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground cursor-pointer hover-elevate"
        data-testid="button-upload-photo-compact"
      >
        <Camera className="h-5 w-5" />
        <input
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileInput}
        />
      </label>
    );
  }

  return (
    <div className="space-y-4">
      <Card
        className={cn(
          "relative border-2 border-dashed transition-colors p-8",
          dragActive ? "border-primary bg-primary/5" : "border-border",
          analyzing && "pointer-events-none opacity-70"
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        data-testid="dropzone-photo"
      >
        <div className="flex flex-col items-center justify-center gap-4 text-center">
          {analyzing ? (
            <>
              <div className="relative">
                <Sparkles className="h-12 w-12 text-primary animate-pulse" />
              </div>
              <div>
                <p className="text-lg font-medium">写真を解析中...</p>
                <p className="text-sm text-muted-foreground">
                  あなたの好みを読み取っています
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="p-4 rounded-full bg-primary/10">
                <Upload className="h-8 w-8 text-primary" />
              </div>
              <div>
                <p className="text-lg font-medium">写真をアップロード</p>
                <p className="text-sm text-muted-foreground">
                  ドラッグ＆ドロップ または クリックして選択
                </p>
              </div>
              <label>
                <Button variant="default" className="cursor-pointer" asChild>
                  <span>
                    <Camera className="h-4 w-4 mr-2" />
                    写真を選ぶ
                  </span>
                </Button>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleFileInput}
                  data-testid="input-photo-file"
                />
              </label>
            </>
          )}
        </div>
      </Card>

      {previews.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {previews.map((url, i) => (
            <div key={i} className="relative aspect-square rounded-lg overflow-hidden">
              <img src={url} alt="" className="w-full h-full object-cover" />
              <button
                className="absolute top-1 right-1 p-1 rounded-full bg-black/50 text-white"
                onClick={() => removePreview(i)}
                data-testid={`button-remove-preview-${i}`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
