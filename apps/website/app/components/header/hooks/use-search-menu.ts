import { useReducedMotion } from "motion/react";
import { useRouter } from "next/navigation";
import { type SubmitEvent, useRef, useState } from "react";
import useLiveSearch from "./use-live-search";

const DEBOUNCE_MS = 150;

export default function useSearchMenu() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [searchedQuery, setSearchedQuery] = useState("");
  const debounceTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const shouldReduceMotion = useReducedMotion();
  const { hits, hasFailed, isLoading } = useLiveSearch(searchedQuery);
  const trimmed = query.trim();

  const changeQuery = (next: string) => {
    setQuery(next);
    clearTimeout(debounceTimer.current);
    const nextTrimmed = next.trim();
    if (!nextTrimmed) return setSearchedQuery("");

    debounceTimer.current = setTimeout(() => setSearchedQuery(nextTrimmed), DEBOUNCE_MS);
  };

  const close = () => {
    setIsOpen(false);
  };

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!trimmed) return;

    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    close();
  };

  return {
    isOpen,
    setIsOpen,
    query,
    changeQuery,
    close,
    submit,
    hits,
    hasFailed,
    isPending: trimmed !== "" && (trimmed !== searchedQuery || isLoading),
    shouldReduceMotion,
  } as const;
}
