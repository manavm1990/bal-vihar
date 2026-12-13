import { ADMIN_OFFICE, organizationName, REGISTRATION_URL, SCHOOL_LOCATION } from "@lib/constants";
import { cacheLife } from "next/cache";
import { H2, MutedP, Small, TextLink, Ul } from "../ui/typography";
import Links from "./links.client";

const QUICK_LINKS = [
  { href: "/new-families", label: "New families" },
  { href: "/about-us", label: "About us" },
  { href: "/education", label: "Education" },
  { href: "/volunteering", label: "Volunteer" },
  { href: "/questions", label: "Contact" },
  { href: REGISTRATION_URL, label: "Enroll" },
] as const;

export default async function Footer() {
  "use cache";
  cacheLife("days");

  return (
    <footer className="bg-navy-900 mt-8 border-t-8 border-t-secondary p-6 text-white md:p-8">
      <div className="container grid gap-8 lg:grid-cols-[1.3fr_1fr_0.9fr]">
        <div className="space-y-3">
          <H2 variant="plain" className="text-primary text-2xl leading-none font-normal">
            Bal Vihar of St. Louis
          </H2>
          <address className="not-italic text-sm text-navy-200">
            {SCHOOL_LOCATION.name}
            <br />
            {SCHOOL_LOCATION.streetAddress}
            <br />
            {SCHOOL_LOCATION.addressLocality}, {SCHOOL_LOCATION.addressRegion}{" "}
            {SCHOOL_LOCATION.postalCode}
            <br />
            <TextLink
              href="https://maps.google.com/?q=Hindu+Temple+Community+Center+725+Weidman+Road+Ballwin+MO+63011"
              variant="inverse"
            >
              View map
            </TextLink>
          </address>
          <MutedP className="text-navy-200">Select Sundays, Aug–May, 10:00–12:30</MutedP>
        </div>

        <div className="space-y-3">
          <H2 variant="plain" className="text-xl font-normal text-white">
            Contact
          </H2>
          <MutedP className="text-navy-200">
            <TextLink href="mailto:webmaster@balvihar-stlouis.com" variant="inverse">
              webmaster@balvihar-stlouis.com
            </TextLink>
          </MutedP>
          <MutedP className="text-navy-200">
            <TextLink href={`tel:${ADMIN_OFFICE.phoneHref}`} variant="inverse">
              {ADMIN_OFFICE.phoneDisplay}
            </TextLink>
          </MutedP>
        </div>

        <div className="space-y-3">
          <H2 variant="plain" className="text-xl font-normal text-white">
            Quick links
          </H2>
          <Ul variant="unstyled" className="text-sm [&_a]:inline-block [&_a]:py-2">
            {QUICK_LINKS.map((link) => (
              <li key={link.href}>
                <TextLink href={link.href} variant="inverse">
                  {link.label}
                </TextLink>
              </li>
            ))}
          </Ul>
        </div>
      </div>

      <div className="container mt-8 flex flex-col gap-4 border-t border-white/10 pt-6 text-sm text-navy-200">
        <Links />

        <div className="space-y-4">
          <div className="space-y-1">
            <p>{organizationName} is a 501(c)(3) nonprofit organization.</p>
            <p>
              © {new Date().getFullYear()} {organizationName}. All rights reserved.
            </p>
          </div>

          <Small className="text-navy-300">
            Website creation & hosting provided voluntarily by:{" "}
            <TextLink href="https://github.com/manavm1990" variant="inverse">
              @manavm1990
            </TextLink>
          </Small>
        </div>
      </div>
    </footer>
  );
}
