import { SpotGrid } from "../SpotGrid";
import koreanCafe from "@assets/generated_images/korean_minimalist_café_interior.png";
import moodyCafe from "@assets/generated_images/moody_dark_café_interior.png";
import botanicalCafe from "@assets/generated_images/botanical_bright_café_interior.png";
import pastelCafe from "@assets/generated_images/pastel_pink_trendy_café.png";

export default function SpotGridExample() {
  // todo: remove mock functionality
  const mockSpots = [
    { id: "1", name: "カフェ・ブラン", image: koreanCafe, location: "渋谷区神宮前", aesthetics: ["korean" as const, "minimal" as const], rating: 4.7, instagramScore: 92, isNew: true },
    { id: "2", name: "ダークルーム", image: moodyCafe, location: "中目黒", aesthetics: ["moody" as const, "vintage" as const], rating: 4.5, instagramScore: 88 },
    { id: "3", name: "グリーンハウス", image: botanicalCafe, location: "表参道", aesthetics: ["botanical" as const, "bright" as const], rating: 4.8, instagramScore: 95 },
    { id: "4", name: "ピンクパレス", image: pastelCafe, location: "原宿", aesthetics: ["pastel" as const, "korean" as const], rating: 4.6, instagramScore: 90 },
  ];

  return (
    <SpotGrid
      spots={mockSpots}
      onSpotClick={(spot) => console.log("Spot clicked:", spot.name)}
    />
  );
}
