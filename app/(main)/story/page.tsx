// app/story/page.tsx
import BagScene from "@/components/3d/BagScene";

export default function StoryPage() {
  return (
    <main>
      {/* Toàn bộ trang này là 1 Canvas 3D */}
      <BagScene />
    </main>
  );
}
