import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const COLORS = {
  saffron: "#FF9933",
  navy: "#000080",
  gray: "#4B5563",
} as const;

const logo = await readFile(join(process.cwd(), "public", "logo.svg"), "base64");
export const logoSrc = `data:image/svg+xml;base64,${logo}`;
