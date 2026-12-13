"use client";

import { Ul } from "@components/ui/typography";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/official-documents", label: "Official Documents" },
  { href: "/calendar", label: "Calendar" },
  { href: "/disclaimer", label: "Disclaimer Form" },
  { href: "/expense-reimbursement", label: "Submit an Expense" },
  { href: "/grievance", label: "File a Grievance" },
  { href: "/photos", label: "Photos" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/questions", label: "FAQs & Contact" },
  { href: "/terms", label: "Terms of Use" },
];

export default function Links() {
  const pathname = usePathname();

  return (
    <Ul
      variant="unstyled"
      className="[&_a]:text-navy-200 hover:[&_a]:text-primary flex flex-wrap gap-x-5 text-sm [&_a]:inline-block [&_a]:py-2"
    >
      {filterLinks(pathname).map((link) => (
        <li key={link.href}>
          <Link href={link.href}>{link.label}</Link>
        </li>
      ))}
    </Ul>
  );
}

const filterLinks = (currentPath: string) => LINKS.filter((link) => link.href !== currentPath);
