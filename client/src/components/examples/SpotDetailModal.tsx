import { useState } from "react";
import { SpotDetailModal } from "../SpotDetailModal";
import { Button } from "@/components/ui/button";
import koreanCafe from "@assets/generated_images/korean_minimalist_café_interior.png";
import botanicalCafe from "@assets/generated_images/botanical_bright_café_interior.png";

export default function SpotDetailModalExample() {
  const [open, setOpen] = useState(true);

  // todo: remove mock functionality
  const mockSpot = {
    id: "1",
    name: "カフェ・ブラン",
    nameEn: "Café Blanc",
    images: [koreanCafe, botanicalCafe],
    location: "渋谷区神宮前",
    address: "東京都渋谷区神宮前3-21-5",
    aesthetics: ["korean" as const, "minimal" as const, "bright" as const],
    rating: 4.7,
    instagramScore: 92,
    description: "韓国ソウルのカフェをイメージした、白を基調としたミニマルなデザインのカフェ。自然光が差し込む開放的な空間で、フォトジェニックなラテアートと季節のスイーツが人気です。",
    hours: "10:00 - 20:00（月曜定休）",
    features: ["Wi-Fi", "電源席", "テラス", "ペット可", "予約可"],
  };

  return (
    <div className="p-4">
      <Button onClick={() => setOpen(true)}>詳細を開く</Button>
      <SpotDetailModal spot={mockSpot} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
