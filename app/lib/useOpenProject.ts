import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { canExpand, currentFrame, expand } from "./openProject";

export function useOpenProject() {
  const router = useRouter();

  return useCallback(
    (e: React.MouseEvent, slug: string, plate: Element | undefined) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !plate || !canExpand()) return;
      const frame = currentFrame(plate);
      const box = plate.querySelector("[data-screen]");
      if (!frame || !box) return;
      const { top, bottom } = box.getBoundingClientRect();
      if (bottom < 0 || top > window.innerHeight) return;
      e.preventDefault();
      expand(frame, box, () => router.push(`/work/${slug}`));
    },
    [router],
  );
}
