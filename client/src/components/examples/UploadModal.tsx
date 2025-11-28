import { useState } from "react";
import { UploadModal } from "../UploadModal";
import { Button } from "@/components/ui/button";

export default function UploadModalExample() {
  const [open, setOpen] = useState(true);

  return (
    <div className="p-4">
      <Button onClick={() => setOpen(true)}>アップロード</Button>
      <UploadModal
        open={open}
        onClose={() => setOpen(false)}
        onAnalysisComplete={(result) => console.log("Analysis:", result)}
      />
    </div>
  );
}
