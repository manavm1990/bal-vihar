import Article from "@components/article";
import { MutedP, P, Ul } from "@components/ui/typography";
import { BASE_TITLE } from "@lib/constants";
import { OFFICIAL_DOCUMENTS } from "@lib/official-documents-content";
import type { Metadata } from "next";

const pageTitle = "Official Documents";

export const metadata: Metadata = {
  title: `${BASE_TITLE} | ${pageTitle}`,
  description:
    "The incorporation, tax-exempt status and financial review documents of Bal Vihar of St. Louis.",
};

export default function OfficialDocumentsPage() {
  return (
    <Article title={pageTitle} className="md:columns-1">
      <section className="space-y-4">
        <P>
          Bal Vihar of St. Louis is a Missouri nonprofit corporation and a 501(c)(3) tax-exempt
          organization. These are copies of the original documents.
        </P>
        <Ul variant="unstyled" className="divide-border divide-y">
          {OFFICIAL_DOCUMENTS.map((document) => (
            <li key={document.href} className="py-4 first:pt-0">
              <a
                href={document.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-lg font-semibold"
              >
                {document.title} (PDF)
              </a>
              <MutedP className="mt-1">{document.issued}</MutedP>
              <P className="mt-1">{document.description}</P>
            </li>
          ))}
        </Ul>
      </section>
    </Article>
  );
}
