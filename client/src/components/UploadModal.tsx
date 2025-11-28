import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PhotoUpload } from "./PhotoUpload";
import { AestheticTagList, type AestheticType } from "./AestheticTag";
import { Card } from "@/components/ui/card";
import { Sparkles, ArrowRight } from "lucide-react";
import { api } from "@/lib/api";

interface AnalysisResult {
  aesthetics: AestheticType[];
  mood: string;
  style: string;
  colorPalette: string[];
}

interface UploadModalProps {
  open: boolean;
  onClose: () => void;
  onAnalysisComplete?: (result: AnalysisResult) => void;
}

export function UploadModal({ open, onClose, onAnalysisComplete }: UploadModalProps) {
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (files: File[]) => {
    if (files.length === 0) return;
    
    setAnalyzing(true);
    setError(null);
    
    try {
      const file = files[0];
      const reader = new FileReader();
      
      reader.onload = async () => {
        try {
          const base64 = reader.result as string;
          const response = await api.ai.analyzePhoto(base64);
          
          const analysisResult: AnalysisResult = {
            aesthetics: response.analysis.aesthetics as AestheticType[],
            mood: response.analysis.mood,
            style: response.analysis.style,
            colorPalette: response.analysis.colorPalette,
          };
          
          setResult(analysisResult);
        } catch (err) {
          console.error("Analysis error:", err);
          setError("写真の解析に失敗しました。もう一度お試しください。");
        } finally {
          setAnalyzing(false);
        }
      };
      
      reader.readAsDataURL(file);
    } catch (err) {
      console.error("Upload error:", err);
      setError("アップロードに失敗しました。");
      setAnalyzing(false);
    }
  };

  const handleContinue = () => {
    if (result) {
      onAnalysisComplete?.(result);
    }
    onClose();
  };

  const handleClose = () => {
    setResult(null);
    setAnalyzing(false);
    setError(null);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            {result ? "解析結果" : "写真で好みを発見"}
          </DialogTitle>
        </DialogHeader>

        {error && (
          <Card className="p-4 bg-destructive/10 border-destructive/20">
            <p className="text-sm text-destructive">{error}</p>
          </Card>
        )}

        {!result ? (
          <PhotoUpload onUpload={handleUpload} analyzing={analyzing} />
        ) : (
          <div className="space-y-4">
            <Card className="p-4 bg-accent/30">
              <p className="text-sm text-muted-foreground mb-3">
                あなたの写真から以下の好みを検出しました
              </p>
              
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-2">美的スタイル</p>
                  <AestheticTagList tags={result.aesthetics} />
                </div>
                
                <div>
                  <p className="text-xs text-muted-foreground mb-1">ムード</p>
                  <p className="text-sm font-medium">{result.mood}</p>
                </div>
                
                <div>
                  <p className="text-xs text-muted-foreground mb-1">スタイル</p>
                  <p className="text-sm font-medium">{result.style}</p>
                </div>
                
                <div>
                  <p className="text-xs text-muted-foreground mb-2">カラーパレット</p>
                  <div className="flex gap-2">
                    {result.colorPalette.map((color, i) => (
                      <div
                        key={i}
                        className="w-8 h-8 rounded-md border"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </Card>

            <Button onClick={handleContinue} className="w-full" data-testid="button-find-spots">
              おすすめスポットを見る
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
