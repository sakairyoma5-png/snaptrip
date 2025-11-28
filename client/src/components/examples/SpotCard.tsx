import { SpotCard } from "../SpotCard";
import koreanCafe from "@assets/generated_images/korean_minimalist_café_interior.png";

export default function SpotCardExample() {
  // todo: remove mock functionality
  const mockSpot = {
    id: "1",
    name: "カフェ・ブラン",
    nameEn: "Café Blanc",
    image: koreanCafe,
    location: "渋谷区神宮前",
    aesthetics: ["korean" as const, "minimal" as const, "bright" as const],
    rating: 4.7,
    instagramScore: 92,
    isNew: true,
  };

  return (
    <div className="max-w-sm">
      <SpotCard spot={mockSpot} rank={1} onClick={() => console.log("Spot clicked")} />
    </div>
  );
}
