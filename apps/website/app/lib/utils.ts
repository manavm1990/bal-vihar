import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  adminOffice,
  baseTitle,
  federalTaxId,
  foundingYear,
  organizationLegalName,
  organizationName,
  schoolLocation,
  siteDescription,
} from "./constants";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export const isReducedMotionPreferred = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function createJsonLd(name: string, description = siteDescription) {
  const jsonLdDisplayName =
    name === organizationLegalName ? organizationName : `${organizationName} - ${name}`;

  return {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: jsonLdDisplayName,
    legalName: organizationLegalName,
    alternateName: baseTitle,
    url: "/",
    logo: "/logo.svg",
    image: "/logo.svg",
    description,
    foundingDate: foundingYear,
    taxId: federalTaxId,
    address: {
      "@type": "PostalAddress",
      streetAddress: adminOffice.streetAddress,
      addressLocality: adminOffice.addressLocality,
      addressRegion: adminOffice.addressRegion,
      postalCode: adminOffice.postalCode,
      addressCountry: adminOffice.addressCountry,
    },
    location: {
      "@type": "Place",
      name: schoolLocation.name,
      address: {
        "@type": "PostalAddress",
        streetAddress: schoolLocation.streetAddress,
        addressLocality: schoolLocation.addressLocality,
        addressRegion: schoolLocation.addressRegion,
        postalCode: schoolLocation.postalCode,
        addressCountry: schoolLocation.addressCountry,
      },
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "administrative office",
      telephone: adminOffice.phoneHref,
      areaServed: "Metro St. Louis",
      availableLanguage: "English",
    },
  } as const;
}
