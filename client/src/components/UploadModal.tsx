import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PhotoUpload } from "./PhotoUpload";
import { AestheticTagList, type AestheticType } from "./AestheticTag";
import { Card } from "@/components/ui/card";
import { Sparkles, ArrowRight } from "lucide-react";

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

  const handleUpload = async (files: File[]) => {
    setAnalyzing(true);
    
    // todo: remove mock functionality - simulate AI analysis
    await new Promise((r) => setTimeout(r, 2000));
    
    const mockResult: AnalysisResult = {
      aesthetics: ["korean", "minimal", "bright"],
      mood: "穏やかでリラックスした雰囲気",
      style: "ナチュラルモダン",
      colorPalette: ["#FFFFFF", "#F5F0EB", "#C4B5A4", "#8B7355"],
    };
    
    setResult(mockResult);
    setAnalyzing(false);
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
                  <AestheticTagList tags={result.aesthetics as AestheticType[]} />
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
