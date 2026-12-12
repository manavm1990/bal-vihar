"use client";

import { FADE } from "@lib/animations";
import { motion, useReducedMotion } from "motion/react";
import Confetti from "react-confetti";
import { P } from "../typography";

interface FormSuccessProps {
  title: string;
  message: string;
}

export default function FormSuccess({ title, message }: FormSuccessProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      role="status"
      className="space-y-2"
      initial={FADE.initial}
      animate={FADE.animate}
      transition={FADE.transition}
    >
      {!shouldReduceMotion && <Confetti recycle={false} />}
      <P className="text-foreground text-2xl leading-8 font-semibold tracking-tight">{title}</P>
      <P>{message}</P>
    </motion.div>
  );
}
