import type { StaticPageContent } from "@lib/static-page-content";
import type { ComponentProps } from "react";
import Article from "./article";
import MarkdownContent from "./markdown-content";

interface StaticContentPageProps {
  page: StaticPageContent;
  photoPath?: string;
  intro?: React.ReactNode;
  outro?: React.ReactNode;
  children?: React.ReactNode;
  variant?: ComponentProps<typeof Article>["variant"];
}

export default function StaticContentPage({
  page,
  photoPath,
  intro,
  outro,
  children,
  variant,
}: StaticContentPageProps) {
  return (
    <Article
      title={page.title}
      subtitle={page.subtitle}
      photoPath={photoPath}
      intro={intro}
      outro={outro}
      variant={variant}
    >
      <MarkdownContent content={page.content} images={page.images} />
      {children}
    </Article>
  );
}
