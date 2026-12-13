import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Hex copies of colors from `globals.css`, which ImageResponse cannot read.
export const COLORS = {
  saffron: "#FF9933",
  navy: "#2A3A6D",
  gray: "#626366",
} as const;

const logo = await readFile(join(process.cwd(), "public", "logo.svg"), "base64");
export const logoSrc = `data:image/svg+xml;base64,${logo}`;
