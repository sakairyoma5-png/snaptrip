import { useState, useEffect } from "react";
import { ChatInterface } from "@/components/ChatInterface";
import { api } from "@/lib/api";
import type { AestheticType } from "@/components/AestheticTag";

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

function generateSessionId() {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "1",
      role: "assistant",
      content: "こんにちは！Snaptrip AIです。\n\n写真をアップロードするか、どんなカフェ・スポットを探しているか教えてください。あなたの好みにぴったりの場所を見つけます！",
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId] = useState(() => generateSessionId());

  const handleSendMessage = async (content: string) => {
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content,
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);

    try {
      const history = messages
        .filter((m) => m.id !== "1")
        .map((m) => ({ role: m.role, content: m.content }));

      const result = await api.ai.chat(content, sessionId, history);

      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: result.response,
        recommendations: result.recommendations.length > 0 
          ? result.recommendations.map(r => ({
              ...r,
              aesthetics: r.aesthetics as AestheticType[],
            }))
          : undefined,
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error("Chat error:", error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "申し訳ありません、エラーが発生しました。もう一度お試しください。",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleUploadPhoto = async (file: File) => {
    const imageUrl = URL.createObjectURL(file);
    
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: "この写真の雰囲気が好きです",
      image: imageUrl,
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      
      reader.onload = async () => {
        const base64 = reader.result as string;
        
        try {
          const result = await api.ai.analyzePhoto(base64);

          const analysisMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: "写真を解析しました！あなたの好みがよくわかりました。",
            analysisResult: {
              aesthetics: result.analysis.aesthetics as AestheticType[],
              mood: result.analysis.mood,
              style: result.analysis.style,
            },
          };
          setMessages((prev) => [...prev, analysisMessage]);

          if (result.recommendations.length > 0) {
            setTimeout(() => {
              const recommendMessage: ChatMessage = {
                id: (Date.now() + 2).toString(),
                role: "assistant",
                content: "この雰囲気にぴったりのスポットを見つけました！",
                recommendations: result.recommendations.map(r => ({
                  name: r.name,
                  location: r.location,
                  aesthetics: ["korean", "minimal"] as AestheticType[],
                })),
              };
              setMessages((prev) => [...prev, recommendMessage]);
            }, 500);
          }
        } catch (error) {
          console.error("Photo analysis error:", error);
          const errorMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: "写真の解析中にエラーが発生しました。もう一度お試しください。",
          };
          setMessages((prev) => [...prev, errorMessage]);
        } finally {
          setIsTyping(false);
        }
      };
    } catch (error) {
      console.error("Upload error:", error);
      setIsTyping(false);
    }
  };

  return (
    <div className="h-[calc(100vh-7.5rem)]">
      <ChatInterface
        messages={messages}
        onSendMessage={handleSendMessage}
        onUploadPhoto={handleUploadPhoto}
        isTyping={isTyping}
      />
    </div>
  );
}
