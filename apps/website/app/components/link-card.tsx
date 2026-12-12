import { cn } from "@lib/utils";
import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";

export default function LinkCard({ className, ...props }: ComponentPropsWithoutRef<typeof Link>) {
  return (
    <Link
      className={cn(
        "bg-background hover:bg-primary-50 focus-visible:ring-ring block rounded-lg border p-4 shadow-sm transition-colors hover:no-underline focus-visible:ring-2 focus-visible:outline-none",
        className,
      )}
      {...props}
    />
  );
}
