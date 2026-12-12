import { FADE } from "@lib/animations";
import { useReducedMotion } from "motion/react";
import { useState } from "react";

export interface Option {
  key: string;
  name: string;
}

export default function useSelectedOption<T extends Option>(options: T[]) {
  const [selectedKey, setSelectedKey] = useState<string | undefined>(options[0]?.key);
  const selected = options.find((option) => option.key === selectedKey) ?? options[0];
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

  return { selected, select, fadeIn };
}
