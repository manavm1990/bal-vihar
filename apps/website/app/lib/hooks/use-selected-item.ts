import { FADE } from "@lib/animations";
import { useReducedMotion } from "motion/react";
import { useState } from "react";

export default function useSelectedItem<T extends { key: string }>(items: readonly T[]) {
  const [selectedKey, setSelectedKey] = useState(items[0]?.key);
  const selected = items.find((item) => item.key === selectedKey) ?? items[0];
  const [hasPicked, setHasPicked] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const fadeIn =
    shouldReduceMotion || !hasPicked
      ? {}
      : { initial: FADE.initial, animate: FADE.animate, transition: FADE.transition };

  const select = (key: string) => {
    setSelectedKey(key);
    setHasPicked(true);
  };

  return { selected, select, fadeIn } as const;
}
