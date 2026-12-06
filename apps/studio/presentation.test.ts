import { deepStrictEqual } from "node:assert/strict";
import { globSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { resolve } from "./presentation";

const catchAllPage = "[slug]/page.tsx";
const sampleDoc = { date: "2026-01-01", schoolYear: "2026-27", slug: "sample", title: "Sample" };
const websiteApp = join(import.meta.dirname, "../website/app");

test("every Presentation location points to a real website route", () => {
  const catchAllRoute = createRoutePattern(catchAllPage);
  const fixedRoutes = globSync("**/page.tsx", { cwd: websiteApp })
    .filter((path) => path !== catchAllPage)
    .map(createRoutePattern);

  const missing = Object.entries(resolve.locations).flatMap(([type, location]) => {
    const routes = type === "page" ? [catchAllRoute] : fixedRoutes;
    const state = "resolve" in location ? location.resolve(sampleDoc) : location;

    return (state?.locations ?? [])
      .filter(({ href }) => !routes.some((route) => route.test(href)))
      .map(({ href }) => `${type}: ${href}`);
  });

  deepStrictEqual(missing, []);
});

const createRoutePattern = (pagePath: string) =>
  new RegExp(
    `^/${pagePath
      .split("/")
      .slice(0, -1)
      .filter((segment) => !/^\(.+\)$/.test(segment))
      .map((segment) => (/^\[.+\]$/.test(segment) ? "[^/]+" : segment))
      .join("/")}$`,
  );
