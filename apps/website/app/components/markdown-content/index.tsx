import { cn } from "@lib/utils";
import kebabCase from "lodash.kebabcase";
import Image, { type StaticImageData } from "next/image";
import { Fragment } from "react";
import SmartLink from "../smart-link";
import { Bq, Em, H2, H3, H4, Ol, P, Strong, Table, Ul } from "../ui/typography";
import useMarkdownSections, { cleanInlineText, type MarkdownBlock } from "./use-markdown-sections";

interface MarkdownContentProps {
  content: string;
  images?: Record<string, StaticImageData>;
}

export default function MarkdownContent({ content, images = {} }: MarkdownContentProps) {
  return useMarkdownSections(content).map((section) => (
    <section key={section.key} className="space-y-3">
      {section.blocks.map((block, blockIndex) => renderBlock(block, blockIndex, images))}
    </section>
  ));
}

function normalizeHref(href: string) {
  const normalized = href.trim().replace(/\s+"[^"]*"$/, "");
  return /^(#|\/|https?:\/\/)/.test(normalized) ? normalized : undefined;
}

function renderBlock(
  block: MarkdownBlock,
  blockIndex: number,
  images: Record<string, StaticImageData>,
) {
  const blockKey = `block-${blockIndex}`;
  if (block.kind === "image") {
    const src = images[block.key];

    return !src ? null : (
      <figure key={blockKey}>
        <Image
          src={src}
          alt={block.alt}
          sizes="(min-width: 768px) 50vw, 100vw"
          className={cn(
            "mx-auto h-auto w-full rounded-lg border",
            src.height > src.width && "max-w-sm",
          )}
        />
      </figure>
    );
  }

  if (block.kind === "heading") {
    if (block.level <= 2)
      return (
        <H2 key={blockKey} id={kebabCase(block.text)} variant="plain" className="text-2xl">
          {renderInline(block.text)}
        </H2>
      );

    if (block.level === 3)
      return (
        <H3 key={blockKey} className="text-xl">
          {renderInline(block.text)}
        </H3>
      );

    return (
      <H4 key={blockKey} className="text-lg">
        {renderInline(block.text)}
      </H4>
    );
  }

  if (block.kind === "list" || block.kind === "ordered-list") {
    const items = block.items.map((item) => (
      <li key={`${blockKey}-item-${item}`}>{renderInline(item)}</li>
    ));

    return block.kind === "ordered-list" ? (
      <Ol key={blockKey} start={block.start}>
        {items}
      </Ol>
    ) : (
      <Ul key={blockKey}>{items}</Ul>
    );
  }

  if (block.kind === "quote")
    return (
      <Bq key={blockKey} className="text-center">
        {block.lines.map((line, lineIndex) => (
          <Fragment key={`${blockKey}-line-${line}`}>
            {lineIndex > 0 && <br />}
            {renderInline(line)}
          </Fragment>
        ))}
      </Bq>
    );

  if (block.kind === "table") {
    return (
      <Table
        key={blockKey}
        headers={block.headers.map((header) => renderInline(header))}
        rows={block.rows.map((row) => row.map((cell) => renderInline(cell)))}
      />
    );
  }
  return <P key={blockKey}>{renderInline(block.text)}</P>;
}

function renderInline(text: string): React.ReactNode {
  const nodes: React.ReactNode[] = [];
  const pattern = /\[([^\]]+)\]\(([^)]+)\)|\*\*\*([^*]+)\*\*\*|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let lastIndex = 0;
  let key = 0;

  for (const match of text.matchAll(pattern)) {
    const matchIndex = match.index ?? 0;
    if (matchIndex > lastIndex) nodes.push(text.slice(lastIndex, matchIndex));

    const label = match[1];
    const href = match[2];
    const strongEmphasisText = match[3];
    const strongText = match[4];
    const emphasisText = match[5];

    if (label && href) {
      const normalizedHref = normalizeHref(href);
      nodes.push(
        normalizedHref ? (
          <SmartLink key={key} href={normalizedHref}>
            {cleanInlineText(label)}
          </SmartLink>
        ) : (
          cleanInlineText(label)
        ),
      );
    } else if (strongEmphasisText) {
      nodes.push(
        <Strong key={key}>
          <Em>{renderInline(strongEmphasisText)}</Em>
        </Strong>,
      );
    } else if (strongText) {
      nodes.push(<Strong key={key}>{renderInline(strongText)}</Strong>);
    } else if (emphasisText) {
      nodes.push(<Em key={key}>{renderInline(emphasisText)}</Em>);
    }

    key += 1;
    lastIndex = matchIndex + match[0].length;
  }

  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));

  return nodes.length > 0 ? nodes : text;
}
