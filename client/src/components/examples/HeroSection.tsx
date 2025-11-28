import { HeroSection } from "../HeroSection";
import koreanCafe from "@assets/generated_images/korean_minimalist_café_interior.png";

export default function HeroSectionExample() {
  return (
    <HeroSection
      backgroundImage={koreanCafe}
      onUploadClick={() => console.log("Upload clicked")}
      onExploreClick={() => console.log("Explore clicked")}
    />
  );
}
