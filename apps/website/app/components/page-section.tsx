import type { ReactNode } from "react";
import { H2 } from "./ui/typography";

interface PageSectionProps {
  id: string;
  title: string;
  children: ReactNode;
}

export default function PageSection({ id, title, children }: PageSectionProps) {
  return (
    <section aria-labelledby={id} className="space-y-4">
      <H2 id={id} variant="plain" size="sm" className="scroll-mt-6">
        {title}
      </H2>
      {children}
    </section>
  );
}
