import { PolicyText } from "@components/policy-section";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@components/ui/card";
import { BuildingOfficeIcon, PhoneIcon, SchoolIcon } from "@components/ui/icons";
import { H3, MutedP, P } from "@components/ui/typography";
import { ADMIN_OFFICE, BASE_TITLE, SCHOOL_LOCATION } from "@lib/constants";
import { type ContactReasonView, getContactReasons } from "@lib/sanity/contact-reasons";
import { type FaqItemView, getFaqs } from "@lib/sanity/faqs";
import { fetchSanityOrNull } from "@lib/sanity/fetch";
import { extractText } from "@lib/sanity/portable-text";
import { FAQS_QUERY } from "@lib/sanity/queries";
import { stegaClean } from "@sanity/client/stega";
import type { Metadata } from "next";
import Link from "next/link";
import type { FAQPage, WithContext } from "schema-dts";
import ContactForm from "./form/client";

const pageTitle = "Questions & Contact";

export const metadata: Metadata = {
  title: `${BASE_TITLE} | ${pageTitle}`,
  description:
    "Frequently asked questions about Bal Vihar of St. Louis, plus contact information and a message form.",
};

export default async function QuestionsPage() {
  const result = await fetchSanityOrNull(FAQS_QUERY, "the FAQs");

  return (
    <div className="space-y-8">
      <Faq faqs={getFaqs(result?.data)} />
      <Contact reasons={getContactReasons(result?.data)} />
    </div>
  );
}

function Contact({ reasons }: { reasons: ContactReasonView[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle id="contact">Contact Us</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-8 lg:flex-row">
          <div className="flex-1">
            <P>
              If you still have questions, please give us a call or reach out using the form. Being
              a volunteer organization, we may not respond to every inquiry immediately, and we
              appreciate your understanding. Thank you for your interest in Bal Vihar.
            </P>

            <dl className="text-muted-foreground mt-10 space-y-4 text-base/7">
              <address className="flex flex-col gap-x-4 not-italic">
                <dt className="flex gap-x-2">
                  <H3>Administrative Address</H3>
                  <BuildingOfficeIcon
                    aria-hidden="true"
                    className="text-muted-foreground h-7 w-6"
                  />
                </dt>
                <dd className="flex flex-col">
                  <span>{ADMIN_OFFICE.streetAddress}</span>
                  <span>
                    {ADMIN_OFFICE.addressLocality}, {ADMIN_OFFICE.addressRegion}{" "}
                    {ADMIN_OFFICE.postalCode}
                  </span>
                </dd>
              </address>

              <address className="flex flex-col gap-x-4 not-italic">
                <dt className="flex gap-x-2">
                  <H3>School Address</H3>
                  <SchoolIcon aria-hidden="true" className="text-muted-foreground h-7 w-6" />
                </dt>
                <dd className="flex flex-col">
                  <span>{SCHOOL_LOCATION.name}</span>
                  <span>{SCHOOL_LOCATION.streetAddress}</span>
                  <span>
                    {SCHOOL_LOCATION.addressLocality}, {SCHOOL_LOCATION.addressRegion}{" "}
                    {SCHOOL_LOCATION.postalCode}
                  </span>
                </dd>
              </address>

              <address className="flex gap-x-2 not-italic">
                <dt className="flex-none">
                  <span className="sr-only">Telephone</span>
                  <PhoneIcon aria-hidden="true" className="text-muted-foreground h-7 w-6" />
                </dt>
                <dd>
                  <a href={`tel:${ADMIN_OFFICE.phoneHref}`} className="hover:text-foreground">
                    {ADMIN_OFFICE.phoneDisplay}
                  </a>
                </dd>
              </address>
            </dl>
          </div>

          <div className="flex-1">
            <ContactForm reasons={reasons} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function Faq({ faqs }: { faqs: FaqItemView[] }) {
  const structuredData: WithContext<FAQPage> = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: stegaClean(faq.question),
      acceptedAnswer: { "@type": "Answer", text: stegaClean(extractText(faq.answer)) },
    })),
  };

  return (
    <Card id="faqs">
      {faqs.length > 0 ? (
        <script type="application/ld+json">
          {JSON.stringify(structuredData).replaceAll("<", "\\u003c")}
        </script>
      ) : null}
      <CardHeader>
        <CardTitle>Frequently Asked Questions</CardTitle>
        <CardDescription>
          The Center for Indian Cultural Education – Bal Vihar of St. Louis is a volunteer-based
          organization. Please check our FAQs for answers to many common questions before{" "}
          <Link href="#contact">contacting us</Link>.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {faqs.length === 0 ? (
          <MutedP>Questions and answers are being updated. Please check back soon.</MutedP>
        ) : (
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq) => (
              <AccordionItem key={faq.key} value={faq.key}>
                <AccordionTrigger>{faq.question}</AccordionTrigger>
                <AccordionContent>
                  <PolicyText value={faq.answer} />
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </CardContent>
    </Card>
  );
}
