import { PhotoUpload } from "../PhotoUpload";

export default function PhotoUploadExample() {
  return (
    <div className="max-w-md space-y-6">
      <PhotoUpload onUpload={(files) => console.log("Files uploaded:", files)} />
      <div className="flex justify-center">
        <PhotoUpload compact />
      </div>
    </div>
  );
}
