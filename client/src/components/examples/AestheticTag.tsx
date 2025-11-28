import { AestheticTag, AestheticTagList } from "../AestheticTag";

export default function AestheticTagExample() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <AestheticTag type="korean" />
        <AestheticTag type="moody" />
        <AestheticTag type="bright" />
        <AestheticTag type="minimal" />
      </div>
      <AestheticTagList tags={["botanical", "industrial", "vintage", "pastel", "zen"]} size="sm" />
    </div>
  );
}
