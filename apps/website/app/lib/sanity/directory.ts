import { stegaClean } from "@sanity/client/stega";

export interface DirectoryEntry extends DirectoryPerson {
  roles: string[];
}

export interface DirectoryPerson {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
}

export const cleanText = (value: string | null | undefined) =>
  value ? stegaClean(value).trim() : "";

export const compareNames = (a: string, b: string) =>
  getLastName(a).localeCompare(getLastName(b)) || a.localeCompare(b);

export function getContactLinks(
  email: string | null | undefined,
  phone: string | null | undefined,
) {
  const cleanEmail = cleanText(email);
  const cleanPhone = cleanText(phone);

  return {
    email: /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(cleanEmail) ? cleanEmail : null,
    phone: /^\+?[\d ()-]*\d[\d ()-]*$/.test(cleanPhone) ? cleanPhone : null,
  } as const;
}

const getLastName = (name: string) => name.split(" ").at(-1)?.toLowerCase() ?? "";

export const sortDirectory = (entries: DirectoryEntry[]) =>
  [...entries].sort((a, b) => compareNames(a.name, b.name));
