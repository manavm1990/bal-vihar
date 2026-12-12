import type { DirectoryEntry } from "@lib/sanity/directory";
import { useState } from "react";

export default function useDirectorySearch(entries: DirectoryEntry[]) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const shown = needle
    ? entries.filter((entry) => entry.name.toLowerCase().includes(needle))
    : entries;

  return { query, setQuery, shown };
}
