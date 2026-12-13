export const ADMIN_OFFICE = {
  streetAddress: "1700 Countrytop Court",
  addressLocality: "Wildwood",
  addressRegion: "MO",
  postalCode: "63038-1446",
  addressCountry: "US",
  phoneDisplay: "(636) 458-9634",
  phoneHref: "+16364589634",
} as const;
export const BASE_TITLE = "Bal Vihar of St. Louis";
export const CLASS_GROUPS = [
  { value: "grade", heading: "Grade levels (K–7)" },
  { value: "youth", heading: "Youth" },
  { value: "enrichment", heading: "Enrichment" },
  { value: "other", heading: "Other" },
];
export const DESCRIPTION =
  "Center for Indian Cultural Education – Bal Vihar of St. Louis is a nonprofit organization that has served the Metro St. Louis Indian community since 1992 by teaching Indian cultural education, values, discipline, tolerance, and devotion to children ages 5–18.";
export const FEDERAL_TAX_ID = "20-2542002";
export const FOUNDING_YEAR = "1992";
export const OFFICIAL_DOCUMENTS = [
  {
    title: "Certificate of Incorporation",
    description:
      "Missouri Secretary of State certificate that the Center for Indian Cultural Education, Bal Vihar of St. Louis (charter N00647451) is a Missouri nonprofit corporation.",
    issued: "March 21, 2005",
    href: "/documents/certificate-of-incorporation.pdf",
  },
  {
    title: "IRS Determination Letter",
    description:
      "Internal Revenue Service letter recognizing the organization as exempt from federal income tax under section 501(c)(3), effective March 31, 2005 (EIN 20-2542002).",
    issued: "September 30, 2005",
    href: "/documents/irs-determination-letter.pdf",
  },
  {
    title: "CPA Review Letter",
    description:
      "Karuso LLC, Certified Public Accountants, review of the organization's tax returns and financial statements for 2005, 2006 and 2007.",
    issued: "Covers 2005–2007",
    href: "/documents/cpa-review-letter-2005-2007.pdf",
  },
] as const;
export const ORGANIZATION_LEGAL_NAME = "Center for Indian Cultural Education";
export const PAGE_DESCRIPTIONS = {
  history:
    "How Bal Vihar of St. Louis is run: an all-volunteer organization with 350+ students, over 70 volunteer teachers and assistants, by-laws and a board of advisors.",
  policies:
    "The admissions, education, school requirements, volunteer, grievance, expense reimbursement and administrative policies and procedures of Bal Vihar of St. Louis.",
  presidentsMessage:
    "A message from Bal Vihar's president on how the Center for Indian Cultural Education has taught Indian culture to children ages 5 to 18 in St. Louis since 1992.",
  privacy:
    "How Bal Vihar of St. Louis collects and uses information about visits to its website: anonymous, aggregate data used only to measure site activity and improve the site.",
  terms:
    "The terms of use for the Bal Vihar of St. Louis website: the materials are for informational use only, and downloading anything means you agree to the terms.",
} as const;
export const REGISTRATION_URL = "https://registration.balviharstlouis.org/";
export const SCHOOL_LOCATION = {
  name: "Hindu Temple Community Center",
  streetAddress: "725 Weidman Road",
  addressLocality: "Ballwin",
  addressRegion: "MO",
  postalCode: "63011",
  addressCountry: "US",
} as const;
export const SITE_URL = "https://balvihar-stlouis.com";
export const SUNDAY_STEPS = [
  {
    time: "9:45 a.m.",
    title: "Doors open",
    detail: "Drop off at the side entrance of the Hindu Temple Community Center.",
  },
  {
    time: "10:00 a.m.",
    title: "Assembly",
    detail:
      "Groups K–3 start with Aarti in their classrooms. Groups 4–7 gather for assembly in the hall and stage areas.",
  },
  {
    time: "About an hour",
    title: "Classroom instruction",
    detail: "Culture, religion, history and geography, with art projects that follow the lessons.",
  },
  {
    time: "About an hour",
    title: "Yoga and bhajan",
    detail:
      "Half an hour of each. Groups K–3 have class first, then yoga and bhajan. Groups 4–7 do it the other way around.",
  },
  {
    time: "12:20 or 12:30 p.m.",
    title: "Dismissal",
    detail: "Groups K–3 finish at 12:20 p.m. and groups 4–7 at 12:30 p.m.",
  },
] as const;
export const SUNDAY_BRING_ITEMS = [
  "A composition book and a pencil or pen",
  "A labeled bag or backpack",
  "A labeled yoga mat",
  "Colored markers or crayons",
  "Scissors and glue",
  "The Bal Vihar Bhajan Book. New families buy one.",
] as const;

export const organizationName = `${ORGANIZATION_LEGAL_NAME} – ${BASE_TITLE}`;
