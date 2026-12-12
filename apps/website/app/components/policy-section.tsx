import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@components/ui/accordion";
import { Button } from "@components/ui/button";
import { Card, CardContent } from "@components/ui/card";
import type { PolicySectionView } from "@lib/sanity/policies";
import Link from "next/link";
import RichText from "./rich-text";

interface PolicySectionProps {
  number: number;
  section: PolicySectionView;
}

export default function PolicySection({ number, section }: PolicySectionProps) {
  const { callToAction } = section;

  return (
    <div className="space-y-4">
      <RichText value={section.intro} />

      <Accordion
        type="single"
        collapsible
        className="bg-background divide-y rounded-lg border px-5 py-2 shadow-sm"
      >
        {section.items.map((item, index) => (
          <AccordionItem key={item.key} value={item.key}>
            <AccordionTrigger>{`${number}.${index + 1} ${item.title}`}</AccordionTrigger>
            <AccordionContent className="space-y-3 pr-4 sm:pr-12">
              <RichText value={item.body} />
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      {callToAction && (
        <Card>
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            {callToAction.text && (
              <p className="text-foreground font-medium">{callToAction.text}</p>
            )}
            <Button asChild>
              <Link href={callToAction.href}>{callToAction.label}</Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
