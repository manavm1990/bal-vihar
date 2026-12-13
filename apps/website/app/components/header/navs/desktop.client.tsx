"use client";

import { Eyebrow, Ul } from "@components/ui/typography";
import { cn } from "@lib/utils";
import { ChevronDownIcon } from "@radix-ui/react-icons";
import * as NavigationMenu from "@radix-ui/react-navigation-menu";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import {
  groupItems,
  type MenuNavigationItem,
  mergeNavigation,
  type NavigationSubItem,
} from "./constants";

interface DesktopNavProps {
  extraItems?: readonly MenuNavigationItem[];
}

export default function DesktopNav({ extraItems = [] }: DesktopNavProps) {
  return (
    <nav className="ml-auto hidden xl:block xl:pr-2">
      <NavigationMenu.Root className="relative">
        <NavigationMenu.List className="flex items-center">
          {mergeNavigation(extraItems).map((item) => (
            <NavigationMenu.Item key={item.name} className="relative">
              {!item.items ? (
                <NavigationMenu.Link asChild>
                  <NextLink
                    href={item.link}
                    className="text-navy-700 hover:text-primary-ink flex items-center px-4 py-4 text-base font-medium whitespace-nowrap hover:no-underline 2xl:text-lg"
                  >
                    {item.name}
                  </NextLink>
                </NavigationMenu.Link>
              ) : (
                <>
                  <NavigationMenu.Trigger className="group text-navy-700 hover:text-primary-ink data-[state=open]:text-primary-ink flex items-center gap-1.5 px-4 py-4 text-base font-medium whitespace-nowrap 2xl:text-lg">
                    {item.name}
                    <ChevronDownIcon className="h-4 w-4 motion-safe:transition-transform group-data-[state=open]:rotate-180" />
                  </NavigationMenu.Trigger>

                  <NavigationMenu.Content
                    className={cn(
                      "motion-safe:data-[motion=from-start]:animate-enter-from-left motion-safe:data-[motion=from-end]:animate-enter-from-right motion-safe:data-[motion=to-start]:animate-exit-to-left motion-safe:data-[motion=to-end]:animate-exit-to-right absolute top-full z-10 rounded-lg bg-white",
                      item.align === "right" ? "right-0" : "left-1/2 -translate-x-1/2",
                    )}
                  >
                    <SubMenu items={item.items} />
                  </NavigationMenu.Content>
                </>
              )}
            </NavigationMenu.Item>
          ))}
        </NavigationMenu.List>
      </NavigationMenu.Root>
    </nav>
  );
}

interface LinkProps {
  href: string;
  children: string;
}

function Link({ href, children }: LinkProps) {
  const pathname = usePathname();
  const isActive = href === pathname;

  return (
    <NavigationMenu.Link asChild active={isActive}>
      <NextLink
        href={href}
        className={`hover:bg-accent block rounded-lg px-3 py-2 text-base transition-colors ${
          isActive ? "text-primary-ink font-medium" : "text-navy-600 hover:text-primary-ink"
        }`}
      >
        {children}
      </NextLink>
    </NavigationMenu.Link>
  );
}

interface SubMenuProps {
  items: readonly NavigationSubItem[];
}

function SubMenu({ items }: SubMenuProps) {
  return (
    <div className="flex min-w-max gap-x-8 rounded-lg p-4 shadow">
      {groupItems(items).map((group) => (
        <div key={group.heading ?? "links"} className="min-w-48">
          {group.heading && <Eyebrow className="px-3 pt-2 pb-1">{group.heading}</Eyebrow>}
          <Ul variant="unstyled" className="space-y-0.5">
            {group.items.map((item) => (
              <li key={item.link}>
                <Link href={item.link}>{item.name}</Link>
              </li>
            ))}
          </Ul>
        </div>
      ))}
    </div>
  );
}
