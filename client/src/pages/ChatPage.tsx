import { useState } from "react";
import { ChatInterface } from "@/components/ChatInterface";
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

// todo: remove mock functionality
const initialMessages: ChatMessage[] = [
  {
    id: "1",
    role: "assistant",
    content: "こんにちは！Snaptrip AIです。\n\n写真をアップロードするか、どんなカフェ・スポットを探しているか教えてください。あなたの好みにぴったりの場所を見つけます！",
  },
];

export function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [isTyping, setIsTyping] = useState(false);

  const handleSendMessage = async (content: string) => {
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content,
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);

    // todo: remove mock functionality - simulate AI response
    await new Promise((r) => setTimeout(r, 1500));

    let aiResponse: ChatMessage;

    if (content.includes("韓国") || content.includes("ホワイト") || content.includes("白")) {
      aiResponse = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "韓国風のカフェですね！白を基調としたミニマルなデザインが特徴的な、インスタ映えするカフェをいくつかご紹介します。",
        recommendations: [
          { name: "カフェ・ブラン", location: "渋谷区神宮前", aesthetics: ["korean", "minimal"] },
          { name: "ホワイトルーム", location: "目黒区中目黒", aesthetics: ["korean", "bright"] },
          { name: "ミルクカフェ", location: "港区表参道", aesthetics: ["korean", "minimal"] },
        ],
      };
    } else if (content.includes("ムーディ") || content.includes("暗") || content.includes("夜")) {
      aiResponse = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "ムーディーな雰囲気のカフェをお探しですね。落ち着いた照明と温かみのある空間が特徴的なスポットをご紹介します。",
        recommendations: [
          { name: "ダークルーム", location: "目黒区中目黒", aesthetics: ["moody", "vintage"] },
          { name: "ミッドナイト", location: "新宿区新宿", aesthetics: ["moody", "industrial"] },
        ],
      };
    } else if (content.includes("自然") || content.includes("植物") || content.includes("グリーン")) {
      aiResponse = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "自然を感じられるボタニカルなカフェですね！緑に囲まれた癒しの空間をご紹介します。",
        recommendations: [
          { name: "グリーンハウス", location: "港区表参道", aesthetics: ["botanical", "bright"] },
          { name: "フォレストカフェ", location: "世田谷区三軒茶屋", aesthetics: ["botanical", "zen"] },
        ],
      };
    } else {
      aiResponse = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "なるほど！もう少し詳しく教えていただけますか？\n\n例えば：\n• どんな雰囲気が好きですか？（明るい/落ち着いた）\n• 好きなインテリアスタイルは？（韓国風/和風/インダストリアル）\n• 写真をアップロードして、好みを教えてもらうこともできます！",
      };
    }

    setMessages((prev) => [...prev, aiResponse]);
    setIsTyping(false);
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

    // todo: remove mock functionality - simulate AI analysis
    await new Promise((r) => setTimeout(r, 2000));

    const aiResponse: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content: "写真を解析しました！あなたの好みがよくわかりました。",
      analysisResult: {
        aesthetics: ["korean", "minimal", "bright"],
        mood: "穏やかでリラックスした雰囲気",
        style: "ナチュラルモダン",
      },
    };
    setMessages((prev) => [...prev, aiResponse]);

    await new Promise((r) => setTimeout(r, 1000));

    const recommendMessage: ChatMessage = {
      id: (Date.now() + 2).toString(),
      role: "assistant",
      content: "この雰囲気にぴったりのスポットを見つけました！",
      recommendations: [
        { name: "カフェ・ブラン", location: "渋谷区神宮前", aesthetics: ["korean", "minimal"] },
        { name: "グリーンハウス", location: "港区表参道", aesthetics: ["botanical", "bright"] },
        { name: "禅カフェ", location: "文京区本郷", aesthetics: ["zen", "minimal"] },
      ],
    };
    setMessages((prev) => [...prev, recommendMessage]);
    setIsTyping(false);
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
