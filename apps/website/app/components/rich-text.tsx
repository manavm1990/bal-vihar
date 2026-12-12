import { Em, H5, P, Strong, Table, Ul } from "@components/ui/typography";
import type { PolicyBody } from "@lib/sanity/policies";
import { PortableText } from "next-sanity";
import type { ComponentProps } from "react";
import SmartLink from "./smart-link";

interface PolicyTableValue {
  headers?: string[];
  rows?: { cells?: string[] }[];
  footer?: string;
}

interface RichTextProps {
  value: PolicyBody;
}

export default function RichText({ value }: RichTextProps) {
  return <PortableText value={value} components={richTextComponents} />;
}

interface PolicyTableProps {
  table: PolicyTableValue;
}

function PolicyTable({ table }: PolicyTableProps) {
  return (
    <Table
      headers={table.headers ?? []}
      rows={(table.rows ?? []).map((row) => row.cells ?? [])}
      footer={table.footer}
    />
  );
}

const richTextComponents: ComponentProps<typeof PortableText>["components"] = {
  block: {
    normal: ({ children }) => <P>{children}</P>,
    h5: ({ children }) => <H5>{children}</H5>,
  },
  list: {
    bullet: ({ children }) => <Ul>{children}</Ul>,
  },
  listItem: {
    bullet: ({ children }) => <li>{children}</li>,
  },
  marks: {
    strong: ({ children }) => <Strong>{children}</Strong>,
    em: ({ children }) => <Em>{children}</Em>,
    link: ({ children, value }) => (
      <SmartLink href={String(value?.href ?? "")}>{children}</SmartLink>
    ),
  },
  types: {
    /**
     *  The schema's `policyTable` object guarantees this shape; Portable Text types `value` as `any`.
     */
    policyTable: ({ value }) => <PolicyTable table={value as PolicyTableValue} />,
  },
} as const;
