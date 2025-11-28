import { useState } from "react";
import { ChatInterface } from "../ChatInterface";

export default function ChatInterfaceExample() {
  // todo: remove mock functionality
  const [messages, setMessages] = useState([
    {
      id: "1",
      role: "assistant" as const,
      content: "こんにちは！Snaptrip AIです。写真をアップロードするか、どんなカフェを探しているか教えてください。",
    },
    {
      id: "2",
      role: "user" as const,
      content: "韓国風のおしゃれなカフェを探しています",
    },
    {
      id: "3",
      role: "assistant" as const,
      content: "韓国風カフェですね！白を基調としたミニマルなデザインが特徴的な、インスタ映えするカフェをいくつかご紹介します。",
      recommendations: [
        { name: "カフェ・ブラン", location: "渋谷区神宮前", aesthetics: ["korean" as const, "minimal" as const] },
        { name: "ホワイトルーム", location: "目黒区中目黒", aesthetics: ["korean" as const, "bright" as const] },
      ],
    },
  ]);

  const handleSend = (message: string) => {
    setMessages((prev) => [
      ...prev,
      { id: Date.now().toString(), role: "user" as const, content: message },
    ]);
  };

  return (
    <div className="h-[500px] border rounded-lg overflow-hidden">
      <ChatInterface
        messages={messages}
        onSendMessage={handleSend}
        onUploadPhoto={(file) => console.log("Photo uploaded:", file.name)}
      />
    </div>
  );
}
