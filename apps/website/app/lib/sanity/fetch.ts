import type { QueryParams } from "next-sanity";
import {
  type DynamicFetchOptions,
  getDynamicFetchOptions,
  sanityContentTag,
  sanityFetch,
} from "./live";

interface FetchOptions {
  stega?: boolean;
}

const publishedOptions: DynamicFetchOptions = { perspective: "published", stega: false };

async function fetchCachedSanity<const QueryString extends string>(
  query: QueryString,
  params: QueryParams,
  options: DynamicFetchOptions,
) {
  "use cache";

  const { data } = await sanityFetch({ query, params, tags: [sanityContentTag], ...options });

  return { data } as const;
}

export const fetchSanityOrNull = <const QueryString extends string>(
  query: QueryString,
  label: string,
  params: QueryParams = {},
  options: FetchOptions = {},
) =>
  fetchSanityResult(query, params, options).catch((error: unknown) => {
    console.error(`Could not load ${label}`, error);
    return null;
  });

async function fetchSanityResult<const QueryString extends string>(
  query: QueryString,
  params: QueryParams = {},
  { stega = true }: FetchOptions = {},
) {
  const dynamic = await getDynamicFetchOptions();

  return fetchCachedSanity(query, params, { ...dynamic, stega: dynamic.stega && stega });
}

export const sanityFetchStaticParams = <const QueryString extends string>({
  query,
  params = {},
}: {
  query: QueryString;
  params?: QueryParams;
}) => fetchCachedSanity(query, params, publishedOptions);
