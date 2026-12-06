import { defineArrayMember, defineField, type UrlRule, type ValidationContext } from "sanity";
import { apiVersion } from "../constants";
import { describeMissingSlash, getFirstSegment, parseSitePath } from "../field-rules";
import { reservedSlugs } from "../route-config";

const linkSchemes = ["http", "https", "mailto", "tel"];
const publicFolders = ["documents"];

export const createLinkRules = (rule: UrlRule) => [
  rule.uri({ allowRelative: true, scheme: linkSchemes }),
  rule.custom((href) => describeMissingSlash(href) ?? true),
  rule.custom(checkSitePage).warning(),
];

export const linkAnnotation = defineArrayMember({
  name: "link",
  title: "Link",
  type: "object",
  fields: [
    defineField({
      name: "href",
      title: "URL",
      type: "url",
      description: "Use /about-us/history for pages on this site, or a full https:// link.",
      validation: (rule) => [rule.required(), ...createLinkRules(rule)],
    }),
  ],
});

async function checkSitePage(href: string | undefined, context: ValidationContext) {
  const path = parseSitePath(href);
  if (!path) return true;
  if (!href?.startsWith("/"))
    return `Use ${path} instead of the full address, so the link also works in Preview.`;

  const segment = getFirstSegment(path);
  if (segment === "" || isKnownRoute(segment)) return true;

  const pages = await context
    .getClient({ apiVersion: apiVersion })
    .fetch<number>(`count(*[_type == "page" && slug.current == $slug])`, { slug: segment });

  return pages > 0
    ? true
    : `Nothing on this site lives at /${segment}. Check the spelling, or copy the address from the page itself.`;
}

const isKnownRoute = (segment: string) =>
  publicFolders.includes(segment) || reservedSlugs.some((route) => route === segment);
