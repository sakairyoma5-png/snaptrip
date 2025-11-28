import { useState } from "react";
import { BottomNav } from "../BottomNav";

export default function BottomNavExample() {
  const [active, setActive] = useState<"home" | "discover" | "chat" | "profile">("home");

  return (
    <div className="relative h-20">
      <BottomNav active={active} onNavigate={setActive} />
    </div>
  );
}
