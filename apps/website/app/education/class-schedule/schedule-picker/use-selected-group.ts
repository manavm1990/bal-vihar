import { FADE } from "@lib/animations";
import { useReducedMotion } from "motion/react";
import { useState } from "react";

export default function useSelectedGroup<T extends { id: string }>(
  groups: readonly T[],
  defaultGroup: T,
) {
  const [selectedId, setSelectedId] = useState(defaultGroup.id);
  const group = groups.find((item) => item.id === selectedId) ?? defaultGroup;
  const [hasPicked, setHasPicked] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const fadeIn =
    shouldReduceMotion || !hasPicked
      ? {}
      : { initial: FADE.initial, animate: FADE.animate, transition: FADE.transition };

  const select = (id: string) => {
    setSelectedId(id);
    setHasPicked(true);
  };

  return { group, select, fadeIn };
}
