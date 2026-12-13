import { cn } from "@lib/utils";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { MinusIcon, PlusIcon } from "./icons";

type AccordionProps = React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Root>;

type AccordionContentProps = React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>;
type AccordionItemProps = React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>;
type AccordionTriggerProps = React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger>;

/**
 * Accordion — List of questions or sections that expand in place. `type="single"` with `collapsible` keeps at most one open.
 *
 * @example
 * <Accordion type="single" collapsible>
 *   <AccordionItem value="parking">
 *     <AccordionTrigger>Where do we park?</AccordionTrigger>
 *     <AccordionContent>Use the main lot.</AccordionContent>
 *   </AccordionItem>
 * </Accordion>
 */
function Accordion(props: AccordionProps) {
  return <AccordionPrimitive.Root {...props} />;
}

/**
 * AccordionContent — Body shown while its item is open.
 *
 * @example
 * <AccordionContent className="space-y-3">Use the main lot.</AccordionContent>
 */
function AccordionContent({ className, children, ...props }: AccordionContentProps) {
  return (
    <AccordionPrimitive.Content
      className={cn(
        "text-muted-foreground motion-safe:data-[state=closed]:animate-slide-up motion-safe:data-[state=open]:animate-slide-down mt-2 overflow-hidden pr-12 [&_p]:max-w-none",
        className,
      )}
      {...props}
    >
      <div className="text-base leading-7">{children}</div>
    </AccordionPrimitive.Content>
  );
}
AccordionContent.displayName = "AccordionContent";

/**
 * AccordionItem — One trigger and its content. `value` must be unique within the accordion.
 *
 * @example
 * <AccordionItem value={faq.key}>
 *   <AccordionTrigger>{faq.question}</AccordionTrigger>
 *   <AccordionContent>
 *     <RichText value={faq.answer} />
 *   </AccordionContent>
 * </AccordionItem>
 */
function AccordionItem({ className, ...props }: AccordionItemProps) {
  return (
    <AccordionPrimitive.Item className={cn("py-3 first:pt-0 last:pb-0", className)} {...props} />
  );
}
AccordionItem.displayName = "AccordionItem";

/**
 * AccordionTrigger — Heading button that opens and closes its item, with a plus or minus icon.
 *
 * @example
 * <AccordionTrigger>Where do we park?</AccordionTrigger>
 */
function AccordionTrigger({ className, children, ...props }: AccordionTriggerProps) {
  return (
    <AccordionPrimitive.Header>
      <AccordionPrimitive.Trigger
        className={cn(
          "group text-foreground flex w-full items-start justify-between text-left",
          className,
        )}
        {...props}
      >
        <span className="text-base leading-7 font-semibold">{children}</span>
        <span className="ml-4 flex h-7 items-center">
          <PlusIcon className="text-primary-700 size-6 group-data-[state=open]:hidden" />
          <MinusIcon className="text-primary-700 hidden size-6 group-data-[state=open]:block" />
        </span>
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}
AccordionTrigger.displayName = "AccordionTrigger";

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger };
