import { cn } from "@lib/utils";
import PagePhoto from "./page-photo";
import { H1, LeadP } from "./ui/typography";

interface ArticleProps {
  title: string;
  subtitle?: string;
  photoPath?: string;
  intro?: React.ReactNode;
  outro?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export default function Article({
  title,
  subtitle,
  photoPath,
  intro,
  outro,
  children,
  className,
}: ArticleProps) {
  return (
    <article className="space-y-4">
      <H1>{title}</H1>
      {subtitle && <LeadP>{subtitle}</LeadP>}
      <PagePhoto path={photoPath} />
      {intro}
      <div
        className={cn(
          "columns-1 space-y-6 py-4 md:columns-2 md:gap-x-12 [&_p]:text-pretty [&_section]:break-inside-avoid-column",
          className,
        )}
      >
        {children}
      </div>
      {outro}
    </article>
  );
}
