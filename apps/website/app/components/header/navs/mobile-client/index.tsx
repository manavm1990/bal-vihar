"use client";

import Button from "@components/ui/button";
import { Eyebrow } from "@components/ui/typography";
import { FADE } from "@lib/animations";
import { REGISTRATION_URL } from "@lib/constants";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronDownIcon, Cross1Icon as CrossIcon, HamburgerMenuIcon } from "@radix-ui/react-icons";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { groupItems, type MenuNavigationItem, mergeNavigation } from "../constants";
import useMobile from "./use-mobile";

const ITEM_VARIANTS = {
  open: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 30,
      staggerChildren: 0.07,
      delayChildren: 0.2,
    },
  },
  closed: {
    opacity: 0,
    y: 20,
    transition: {
      duration: 0.2,
    },
  },
} as const;

const MENU_VARIANTS = {
  open: {
    x: 0,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 30,
    },
  },
  closed: {
    x: "100%",
    transition: {
      duration: 0.2,
      ease: "easeIn",
    },
  },
} as const;

const SUB_ITEM_VARIANTS = {
  open: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 30,
    },
  },
  closed: {
    opacity: 0,
    y: 20,
    transition: {
      duration: 0.2,
    },
  },
} as const;

interface MobileNavProps {
  extraItems?: readonly MenuNavigationItem[];
}

export default function MobileNav({ extraItems = [] }: MobileNavProps) {
  const { isOpen, setIsOpen, activeSection, setActiveSection, close } = useMobile();

  return (
    <MotionConfig reducedMotion="user">
      <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
        <Dialog.Trigger
          aria-label="Open menu"
          className="text-navy-600 hover:text-primary-ink absolute top-2 right-2 p-2 xl:hidden"
        >
          <HamburgerMenuIcon aria-hidden="true" className="h-6 w-6" />
        </Dialog.Trigger>

        <AnimatePresence>
          {isOpen && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild forceMount>
                <motion.div {...FADE} className="fixed inset-0 z-20 bg-black/20" />
              </Dialog.Overlay>
              <Dialog.Content asChild forceMount aria-describedby={undefined}>
                <motion.div
                  initial="closed"
                  animate="open"
                  exit="closed"
                  variants={MENU_VARIANTS}
                  className="fixed top-0 right-0 bottom-0 z-20 w-full max-w-xs overflow-y-auto overscroll-contain bg-white shadow-lg"
                >
                  <Dialog.Title className="sr-only">Menu</Dialog.Title>
                  <div className="flex justify-end border-b p-4">
                    <Dialog.Close
                      aria-label="Close menu"
                      className="text-navy-600 hover:text-primary-ink p-2"
                    >
                      <CrossIcon aria-hidden="true" className="h-6 w-6" />
                    </Dialog.Close>
                  </div>

                  <nav className="p-4" aria-label="Primary">
                    <motion.ul className="space-y-2" variants={ITEM_VARIANTS}>
                      {mergeNavigation(extraItems).map((section) => (
                        <motion.li key={section.name} variants={ITEM_VARIANTS}>
                          {!section.items ? (
                            <Link
                              href={section.link}
                              onClick={close}
                              className="text-navy-700 hover:text-primary-ink block p-2 font-medium"
                            >
                              {section.name}
                            </Link>
                          ) : (
                            <button
                              type="button"
                              aria-expanded={activeSection === section.name}
                              onClick={() => {
                                setActiveSection(
                                  activeSection === section.name ? null : section.name,
                                );
                              }}
                              className={`flex w-full items-center justify-between p-2 text-left font-medium ${
                                activeSection === section.name
                                  ? "text-primary-ink bg-primary-50"
                                  : "text-navy-700 hover:text-primary-ink"
                              }`}
                            >
                              <span>{section.name}</span>
                              <ChevronDownIcon
                                className={`text-navy-400 h-4 w-4 transition-transform ${
                                  activeSection === section.name
                                    ? "text-primary-700 rotate-180"
                                    : "group-hover:text-primary-700"
                                }`}
                              />
                            </button>
                          )}

                          <AnimatePresence>
                            {section.items && activeSection === section.name && (
                              <motion.ul
                                initial="closed"
                                animate="open"
                                exit="closed"
                                variants={ITEM_VARIANTS}
                                className="ml-4 overflow-hidden"
                              >
                                {groupItems(section.items).flatMap((group) => [
                                  ...(group.heading
                                    ? [
                                        <motion.li
                                          key={`heading-${group.heading}`}
                                          variants={SUB_ITEM_VARIANTS}
                                        >
                                          <Eyebrow className="px-2 pt-3 pb-1">
                                            {group.heading}
                                          </Eyebrow>
                                        </motion.li>,
                                      ]
                                    : []),
                                  ...group.items.map((item) => (
                                    <motion.li key={item.link} variants={SUB_ITEM_VARIANTS}>
                                      <Link
                                        href={item.link}
                                        onClick={close}
                                        className="text-navy-600 hover:text-primary-ink block p-2 text-sm"
                                      >
                                        {item.name}
                                      </Link>
                                    </motion.li>
                                  )),
                                ])}
                              </motion.ul>
                            )}
                          </AnimatePresence>
                        </motion.li>
                      ))}
                    </motion.ul>
                    <Button asChild className="mt-4 w-full">
                      <Link href={REGISTRATION_URL} onClick={close}>
                        Enroll
                      </Link>
                    </Button>
                  </nav>
                </motion.div>
              </Dialog.Content>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>
    </MotionConfig>
  );
}
