import type { SearchHit } from "@lib/search/find-results";
import useSWR from "swr";

export default function useLiveSearch(query: string) {
  const { data, error, isLoading } = useSWR(
    query ? `/api/search?q=${encodeURIComponent(query)}` : null,
    fetchHits,
    { keepPreviousData: true, revalidateOnFocus: false },
  );

  return {
    hits: !query ? null : error ? [] : (data ?? null),
    hasFailed: Boolean(query && error),
    isLoading,
  } as const;
}

async function fetchHits(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Search responded with ${response.status}`);

  // Our own /api/search route returns this shape.
  const { hits } = (await response.json()) as { hits: SearchHit[] };
  return hits;
}
