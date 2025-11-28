import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Camera, Sparkles, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { AestheticTagList, type AestheticType } from "./AestheticTag";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  image?: string;
  recommendations?: {
    name: string;
    location: string;
    aesthetics: AestheticType[];
  }[];
  analysisResult?: {
    aesthetics: AestheticType[];
    mood: string;
    style: string;
  };
}

interface ChatInterfaceProps {
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  onUploadPhoto?: (file: File) => void;
  isTyping?: boolean;
}

export function ChatInterface({
  messages,
  onSendMessage,
  onUploadPhoto,
  isTyping = false,
}: ChatInterfaceProps) {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSend = () => {
    if (input.trim()) {
      onSendMessage(input.trim());
      setInput("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onUploadPhoto) {
      onUploadPhoto(file);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                "flex",
                message.role === "user" ? "justify-end" : "justify-start"
              )}
            >
              <div
                className={cn(
                  "max-w-[80%] space-y-2",
                  message.role === "user" ? "items-end" : "items-start"
                )}
              >
                {message.role === "assistant" && (
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center">
                      <Sparkles className="h-4 w-4 text-primary-foreground" />
                    </div>
                    <span className="text-sm font-medium">Snaptrip AI</span>
                  </div>
                )}
                
                {message.image && (
                  <div className="rounded-xl overflow-hidden max-w-[200px]">
                    <img src={message.image} alt="" className="w-full h-auto" />
                  </div>
                )}
                
                <Card
                  className={cn(
                    "px-4 py-3",
                    message.role === "user"
                      ? "bg-primary text-primary-foreground rounded-2xl rounded-br-md"
                      : "bg-card rounded-2xl rounded-bl-md"
                  )}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                </Card>

                {message.analysisResult && (
                  <Card className="p-3 space-y-2 bg-accent/50">
                    <p className="text-xs text-muted-foreground">解析結果</p>
                    <AestheticTagList tags={message.analysisResult.aesthetics} size="sm" />
                    <div className="text-sm space-y-1">
                      <p><span className="text-muted-foreground">ムード:</span> {message.analysisResult.mood}</p>
                      <p><span className="text-muted-foreground">スタイル:</span> {message.analysisResult.style}</p>
                    </div>
                  </Card>
                )}

                {message.recommendations && message.recommendations.length > 0 && (
                  <div className="space-y-2">
                    {message.recommendations.map((rec, i) => (
                      <Card
                        key={i}
                        className="p-3 hover-elevate cursor-pointer"
                        data-testid={`card-recommendation-${i}`}
                      >
                        <p className="font-medium text-sm">{rec.name}</p>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                          <MapPin className="h-3 w-3" />
                          {rec.location}
                        </div>
                        <div className="mt-2">
                          <AestheticTagList tags={rec.aesthetics} size="sm" />
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="flex justify-start">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center">
                  <Sparkles className="h-4 w-4 text-primary-foreground" />
                </div>
                <Card className="px-4 py-3 bg-card rounded-2xl rounded-bl-md">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </Card>
              </div>
            </div>
          )}
          
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      <div className="p-4 border-t bg-background">
        <div className="flex items-center gap-2">
          <label className="cursor-pointer">
            <div className="p-2 rounded-full hover:bg-accent transition-colors">
              <Camera className="h-5 w-5 text-muted-foreground" />
            </div>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoUpload}
              data-testid="input-chat-photo"
            />
          </label>
          
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="メッセージを入力..."
            className="flex-1 px-4 py-2 rounded-full bg-muted border-0 focus:outline-none focus:ring-2 focus:ring-primary text-sm"
            data-testid="input-chat-message"
          />
          
          <Button
            size="icon"
            onClick={handleSend}
            disabled={!input.trim()}
            data-testid="button-send-message"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
