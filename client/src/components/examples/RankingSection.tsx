import { RankingSection } from "../RankingSection";
import koreanCafe from "@assets/generated_images/korean_minimalist_café_interior.png";
import moodyCafe from "@assets/generated_images/moody_dark_café_interior.png";
import botanicalCafe from "@assets/generated_images/botanical_bright_café_interior.png";

export default function RankingSectionExample() {
  // todo: remove mock functionality
  const mockItems = [
    { id: "1", name: "カフェ・ブラン", image: koreanCafe, location: "渋谷区神宮前", score: 98, aesthetics: ["korean" as const, "minimal" as const] },
    { id: "2", name: "ダークルーム", image: moodyCafe, location: "中目黒", score: 95, aesthetics: ["moody" as const, "vintage" as const] },
    { id: "3", name: "グリーンハウス", image: botanicalCafe, location: "表参道", score: 92, aesthetics: ["botanical" as const, "bright" as const] },
  ];

  return (
    <RankingSection
      title="今週の映えランキング"
      icon="trending"
      items={mockItems}
      onItemClick={(item) => console.log("Clicked:", item.name)}
    />
  );
}
