import { cva, type VariantProps } from "class-variance-authority";
import PagePhoto from "./page-photo";
import { H1, LeadP } from "./ui/typography";

const articleVariants = cva("space-y-4", {
  variants: {
    variant: {
      single: "mx-auto w-full max-w-5xl [&_p]:max-w-none",
      columns: "",
    },
  },
  defaultVariants: { variant: "single" },
});

const bodyVariants = cva(
  "columns-1 space-y-6 py-4 [&_p]:text-pretty [&_section]:break-inside-avoid-column",
  {
    variants: {
      variant: {
        columns: "md:columns-2 md:gap-x-12",
        single: "",
      },
    },
    defaultVariants: { variant: "single" },
  },
);

interface ArticleProps extends VariantProps<typeof bodyVariants> {
  title: string;
  subtitle?: string;
  photoPath?: string;
  intro?: React.ReactNode;
  outro?: React.ReactNode;
  children: React.ReactNode;
}

export default function Article({
  title,
  subtitle,
  photoPath,
  intro,
  outro,
  children,
  variant,
}: ArticleProps) {
  return (
    <article className={articleVariants({ variant })}>
      <H1>{title}</H1>
      {subtitle && <LeadP>{subtitle}</LeadP>}
      <PagePhoto path={photoPath} />
      {intro}
      <div className={bodyVariants({ variant })}>{children}</div>
      {outro}
    </article>
  );
}
