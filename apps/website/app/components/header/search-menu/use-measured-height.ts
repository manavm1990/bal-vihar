import { useCallback, useState } from "react";

export default function useMeasuredHeight<T extends HTMLElement>() {
  const [height, setHeight] = useState<number | "auto">("auto");

  // Stable so React attaches the observer once per element, not on every render.
  const ref = useCallback((element: T) => {
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setHeight(entry.contentRect.height);
    });
    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, []);

  return { ref, height } as const;
}
