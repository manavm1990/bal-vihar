import { deepStrictEqual, ok } from "node:assert/strict";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { headerMenus, reservedSlugs } from "@bv/schemas/route-config";
import nextConfig from "../../next.config";
import { navigation } from "../components/header/navs/constants";

const appDir = fileURLToPath(new URL("../", import.meta.url));
const imageRouteFile = /^(.+-image)\.(?:tsx?|js)$/;
const routeFile = /^(?:page|route)\.(?:tsx?|js)$/;

test("reserved slugs match the top-level routes and redirects of the site", async () => {
  deepStrictEqual([...reservedSlugs].sort(), [...(await getTopLevelSegments())].sort());
});

test("every header menu an editor can pick is a real navigation menu", () => {
  const names = navigation.map(({ name }) => name);

  for (const menu of headerMenus) ok(names.includes(menu), `${menu} is not in navigation`);
});

const hasRoute = (dir: string): boolean =>
  readdirSync(dir, { withFileTypes: true }).some((entry) =>
    entry.isFile() ? routeFile.test(entry.name) : hasRoute(join(dir, entry.name)),
  );

async function getTopLevelSegments() {
  const entries = readdirSync(appDir, { withFileTypes: true });
  const folders = entries
    .filter(
      (entry) =>
        entry.isDirectory() && /^[a-z0-9]/.test(entry.name) && hasRoute(join(appDir, entry.name)),
    )
    .map((entry) => entry.name);
  const imageRoutes = entries.flatMap((entry) => {
    const stem = entry.isFile() ? imageRouteFile.exec(entry.name)?.[1] : undefined;

    return stem ? [stem] : [];
  });

  const redirects = await nextConfig.redirects?.();
  const redirectSegments = (redirects ?? []).flatMap(({ source }) => {
    const segment = source.split("/")[1];

    return segment && !segment.startsWith(":") ? [segment] : [];
  });

  return [...new Set([...folders, ...imageRoutes, ...redirectSegments])];
}
