import { cn } from "@lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import Link from "next/link";
import { type ComponentPropsWithoutRef, isValidElement, type ReactNode } from "react";

type EyebrowVariant = NonNullable<VariantProps<typeof eyebrowVariants>["variant"]>;
type H2Size = NonNullable<VariantProps<typeof h2Variants>["size"]>;
type H2Variant = NonNullable<VariantProps<typeof h2Variants>["variant"]>;
type H3Size = NonNullable<VariantProps<typeof h3Variants>["size"]>;
type OlVariant = NonNullable<VariantProps<typeof olVariants>["variant"]>;
type TextLinkVariant = NonNullable<VariantProps<typeof textLinkVariants>["variant"]>;
type UlVariant = NonNullable<VariantProps<typeof ulVariants>["variant"]>;

interface EyebrowProps extends ComponentPropsWithoutRef<"p"> {
  variant?: EyebrowVariant;
}

interface H2Props extends ComponentPropsWithoutRef<"h2"> {
  size?: H2Size;
  variant?: H2Variant;
}

interface H3Props extends ComponentPropsWithoutRef<"h3"> {
  size?: H3Size;
}

interface OlProps extends ComponentPropsWithoutRef<"ol"> {
  variant?: OlVariant;
}

interface TableProps {
  headers: ReactNode[];
  rows: ReactNode[][];
  footer?: ReactNode;
}

interface TextLinkProps extends ComponentPropsWithoutRef<typeof Link> {
  variant?: TextLinkVariant;
}

interface UlProps extends ComponentPropsWithoutRef<"ul"> {
  variant?: UlVariant;
}

/**
 * Bq — Pull quote on a soft saffron tint.
 *
 * @example
 * <Bq>Where there is light, there is learning.</Bq>
 */
export function Bq({ className, ...props }: ComponentPropsWithoutRef<"blockquote">) {
  return (
    <blockquote
      className={cn("bg-primary-50 mt-4 rounded-md px-4 py-3 italic", className)}
      {...props}
    />
  );
}

/**
 * Em — Semantic stress emphasis, rendered in italics.
 *
 * @example
 * <P>Please review the policies <Em>before</Em> registering.</P>
 */
export function Em({ className, ...props }: ComponentPropsWithoutRef<"em">) {
  return <em className={cn("italic", className)} {...props} />;
}

/**
 * Eyebrow — Small uppercase label above a heading or list. `muted` (default), `primary` (saffron ink) or `secondary` (green).
 *
 * @example
 * <Eyebrow variant="primary">Youth assistants</Eyebrow>
 */
export function Eyebrow({ className, variant, ...props }: EyebrowProps) {
  return <p className={cn(eyebrowVariants({ variant }), className)} {...props} />;
}

/**
 * H1 — Page title. One per page.
 *
 * @example
 * <H1>Calendar</H1>
 */
export function H1({ className, ...props }: ComponentPropsWithoutRef<"h1">) {
  return (
    <h1
      className={cn("scroll-m-20 text-4xl leading-tight font-bold lg:text-5xl", className)}
      {...props}
    />
  );
}

/**
 * H2 — Section heading. `underlined` (default) adds a bottom rule; `plain` drops it. `size="sm"` is one step smaller.
 *
 * @example
 * <H2 variant="plain">Upcoming events</H2>
 */
export function H2({ className, size, variant, ...props }: H2Props) {
  return <h2 className={cn(h2Variants({ size, variant }), className)} {...props} />;
}

/**
 * H3 — Subsection heading. `size="sm"` is one step smaller, for cards and nested sections.
 *
 * @example
 * <H3 size="sm">History</H3>
 */
export function H3({ className, size, ...props }: H3Props) {
  return <h3 className={cn(h3Variants({ size }), className)} {...props} />;
}

/**
 * H4 — Minor heading.
 *
 * @example
 * <H4>Our teachers</H4>
 */
export function H4({ className, ...props }: ComponentPropsWithoutRef<"h4">) {
  return <h4 className={cn("scroll-m-20 text-xl font-semibold", className)} {...props} />;
}

/**
 * H5 — Smallest heading.
 *
 * @example
 * <H5>Classroom</H5>
 */
export function H5({ className, ...props }: ComponentPropsWithoutRef<"h5">) {
  return <h5 className={cn("scroll-m-20 text-lg font-semibold", className)} {...props} />;
}

/**
 * LeadP — Intro paragraph under a page title.
 *
 * @example
 * <LeadP>Teaching Indian culture and values to children.</LeadP>
 */
export function LeadP({ className, ...props }: ComponentPropsWithoutRef<"p">) {
  return <p className={cn("text-muted-foreground text-lg sm:text-xl", className)} {...props} />;
}

/**
 * MutedP — Caption or description text.
 *
 * @example
 * <MutedP>Updated each term.</MutedP>
 */
export function MutedP({ className, ...props }: ComponentPropsWithoutRef<"p">) {
  return <p className={cn("text-muted-foreground text-sm", className)} {...props} />;
}

/**
 * Ol — Ordered list with prose numbering by default, or an unstyled layout.
 *
 * @example
 * <Ol><li>Review volunteer opportunities.</li><li>Contact Bal Vihar.</li></Ol>
 */
export function Ol({ className, variant, ...props }: OlProps) {
  return (
    <ol
      // `list-style: none` makes Safari/VoiceOver drop list semantics, so restore them there.
      role={variant === "unstyled" ? "list" : undefined}
      className={cn(olVariants({ variant }), className)}
      {...props}
    />
  );
}

/**
 * P — Body paragraph, capped at a readable line length.
 *
 * @example
 * <P>Classes meet on Saturdays.</P>
 */
export function P({ className, ...props }: ComponentPropsWithoutRef<"p">) {
  return <p className={cn("max-w-prose leading-6", className)} {...props} />;
}

/**
 * Small — Short label text.
 *
 * @example
 * <Small>Featured</Small>
 */
export function Small({ className, ...props }: ComponentPropsWithoutRef<"small">) {
  return <small className={cn("text-sm leading-tight font-medium", className)} {...props} />;
}

/**
 * Strong — Inline emphasis.
 *
 * @example
 * <P>Bal Vihar is a <Strong>non-profit</Strong> corporation.</P>
 */
export function Strong({ className, ...props }: ComponentPropsWithoutRef<"strong">) {
  return <strong className={cn("font-semibold", className)} {...props} />;
}

/**
 * Table — Bordered data table with zebra rows and an optional footer.
 *
 * @example
 * <Table headers={["Grade", "Fee"]} rows={[["K", "$200"]]} />
 */
export function Table({ headers, rows, footer }: TableProps) {
  return (
    <div className="my-4 w-full overflow-y-auto">
      <table className="w-full">
        <Thead headers={headers} />
        <Tbody rows={rows} />
      </table>
      {footer && <div className="mt-4">{footer}</div>}
    </div>
  );
}

/**
 * TextLink — Link for internal paths, `mailto:`, `tel:` and external URLs. `default` keeps the global navy link style; `inverse` is saffron for navy bands and the footer.
 *
 * @example
 * <TextLink href="/questions" variant="inverse">Contact</TextLink>
 */
export function TextLink({ className, variant, ...props }: TextLinkProps) {
  return <Link className={cn(textLinkVariants({ variant }), className)} {...props} />;
}

/**
 * Ul — Unordered list with prose bullets by default, or an unstyled layout.
 *
 * @example
 * <Ul><li>Education / Teaching</li><li>Events</li><li>Administration</li></Ul>
 */
export function Ul({ className, variant, ...props }: UlProps) {
  return (
    <ul
      // `list-style: none` makes Safari/VoiceOver drop list semantics, so restore them there.
      role={variant === "unstyled" ? "list" : undefined}
      className={cn(ulVariants({ variant }), className)}
      {...props}
    />
  );
}

const eyebrowVariants = cva("text-xs font-semibold tracking-wide uppercase", {
  variants: {
    variant: {
      muted: "text-muted-foreground",
      primary: "text-primary-ink",
      secondary: "text-secondary",
    },
  },
  defaultVariants: {
    variant: "muted",
  },
});

/**
 * @returns A string that identifies the node, so repeated table cells get distinct React keys.
 */
function getNodeSignature(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return String(node);

  if (typeof node === "string" || typeof node === "number" || typeof node === "bigint")
    return String(node);

  if (Array.isArray(node)) return node.map(getNodeSignature).join("|");

  if (isValidElement(node) && node.key != null) return `react-key:${String(node.key)}`;

  return typeof node;
}

const h2Variants = cva("scroll-m-20 font-bold first:mt-0", {
  variants: {
    size: {
      default: "text-3xl",
      sm: "text-2xl",
    },
    variant: {
      underlined: "border-b pb-2",
      plain: "",
    },
  },
  defaultVariants: {
    size: "default",
    variant: "underlined",
  },
});

const h3Variants = cva("scroll-m-20 font-semibold", {
  variants: {
    size: {
      default: "text-2xl",
      sm: "text-xl",
    },
  },
  defaultVariants: {
    size: "default",
  },
});

const olVariants = cva("", {
  variants: {
    variant: {
      prose: "list-decimal space-y-2 pl-6",
      unstyled: "list-none p-0",
    },
  },
  defaultVariants: {
    variant: "prose",
  },
});

function Tbody({ rows }: Pick<TableProps, "rows">) {
  const rowKeyCounts = new Map<string, number>();

  return (
    <tbody>
      {rows.map((row) => {
        const rowSignature = row.map(getNodeSignature).join("||");
        const rowOccurrence = (rowKeyCounts.get(rowSignature) ?? 0) + 1;
        rowKeyCounts.set(rowSignature, rowOccurrence);

        const cellKeyCounts = new Map<string, number>();

        return (
          <tr
            key={`row-${rowSignature}-${rowOccurrence}`}
            className="even:bg-muted m-0 border-t p-0"
          >
            {row.map((cell) => {
              const cellSignature = getNodeSignature(cell);
              const cellOccurrence = (cellKeyCounts.get(cellSignature) ?? 0) + 1;
              cellKeyCounts.set(cellSignature, cellOccurrence);

              return (
                <td
                  key={`cell-${cellSignature}-${cellOccurrence}`}
                  className="border px-4 py-2 text-left [[align=center]]:text-center [[align=right]]:text-right"
                >
                  {cell}
                </td>
              );
            })}
          </tr>
        );
      })}
    </tbody>
  );
}

const textLinkVariants = cva("", {
  variants: {
    variant: {
      default: "",
      inverse: "text-primary underline-offset-4 hover:underline",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

function Thead({ headers }: Pick<TableProps, "headers">) {
  const headerKeyCounts = new Map<string, number>();

  return (
    <thead>
      <tr className="even:bg-muted m-0 border-t p-0">
        {headers.map((header) => {
          const headerSignature = getNodeSignature(header);
          const headerOccurrence = (headerKeyCounts.get(headerSignature) ?? 0) + 1;
          headerKeyCounts.set(headerSignature, headerOccurrence);

          return (
            <th
              key={`header-${headerSignature}-${headerOccurrence}`}
              className="border px-4 py-2 text-left font-bold [[align=center]]:text-center [[align=right]]:text-right"
            >
              {header}
            </th>
          );
        })}
      </tr>
    </thead>
  );
}

const ulVariants = cva("", {
  variants: {
    variant: {
      prose: "list-disc space-y-2 pl-6",
      unstyled: "list-none p-0",
    },
  },
  defaultVariants: {
    variant: "prose",
  },
});
