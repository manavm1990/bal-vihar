import { cn } from "@lib/utils";
import type { HTMLAttributes } from "react";
import { MutedP } from "./typography";

interface Props extends HTMLAttributes<HTMLDivElement> {
  className?: string;
}

/**
 * Card — Bordered, rounded surface that groups related content.
 *
 * @example
 * <Card>
 *   <CardHeader>
 *     <CardTitle>Contact Us</CardTitle>
 *   </CardHeader>
 *   <CardContent>
 *     <ContactForm reasons={reasons} />
 *   </CardContent>
 * </Card>
 */
function Card({ className, ...props }: Props) {
  return (
    <div
      className={cn("bg-background text-foreground rounded-lg border shadow-sm", className)}
      {...props}
    />
  );
}

/**
 * CardContent — Main body of a card. Has no top padding, so add it when there is no `CardHeader` above.
 *
 * @example
 * <CardContent className="p-5">{children}</CardContent>
 */
function CardContent({ className, ...props }: Props) {
  return <div className={cn("p-4 pt-0", className)} {...props} />;
}

/**
 * CardDescription — Muted summary under a `CardTitle`.
 *
 * @example
 * <CardDescription>Highlights from Bal Vihar events and service projects.</CardDescription>
 */
function CardDescription(props: HTMLAttributes<HTMLParagraphElement>) {
  return <MutedP {...props} />;
}

/**
 * CardFooter — Bottom row above a rule, pushed to the end of a flex-column card.
 *
 * @example
 * <CardFooter>
 *   <Button>Register</Button>
 * </CardFooter>
 */
function CardFooter({ className, ...props }: Props) {
  return (
    <div className={cn("flex items-center p-4 pt-0", "mt-auto border-t", className)} {...props} />
  );
}

/**
 * CardHeader — Stacks the title and description at the top of a card.
 *
 * @example
 * <CardHeader>
 *   <CardTitle>Community photos</CardTitle>
 *   <CardDescription>Highlights from Bal Vihar events and service projects.</CardDescription>
 * </CardHeader>
 */
function CardHeader({ className, ...props }: Props) {
  return <div className={cn("flex flex-col space-y-1.5 p-4", className)} {...props} />;
}

/**
 * CardTitle — Card heading, rendered as an `h3`.
 *
 * @example
 * <CardTitle id="contact">Contact Us</CardTitle>
 */
function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn(
        "text-foreground text-2xl leading-none font-semibold tracking-tight",
        className,
      )}
      {...props}
    />
  );
}

export { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle };
