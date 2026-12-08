import { Button } from "@components/ui/button";
import { TextLink } from "@components/ui/typography";
import { getCachedNow } from "@lib/clock";
import { BASE_TITLE, ORGANIZATION_LEGAL_NAME, REGISTRATION_URL } from "@lib/constants";
import { fetchSanityOrNull } from "@lib/sanity/fetch";
import {
  chicagoToday,
  formatCalendarDate,
  getUpcomingCalendarEvents,
  mapCalendarEvents,
} from "@lib/sanity/map-calendar-events";
import { type HomeNotice, mapHomePage } from "@lib/sanity/map-home-page";
import { getMenuPages } from "@lib/sanity/pages";
import { CALENDAR_EVENTS_QUERY, HOME_PAGE_QUERY, PAGES_QUERY } from "@lib/sanity/queries";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { DesktopNav, MobileNav } from "./navs";
import SearchMenu from "./search-menu.client";

const CALENDAR_LINK_LABEL = "View calendar";
const FALLBACK_NOTICE_TEXT = "Classes meet on Sundays";
const NEXT_EVENT_PREFIX = "Next up:";
const NOTICE_DEFAULT_MS = 24 * 60 * 60 * 1000;

export default function Header() {
  return (
    <header className="border-b-border relative border-b shadow-sm">
      <Suspense fallback={null}>
        <Announcement />
      </Suspense>
      <div className="bg-navy-900 text-white">
        <div className="container flex flex-col gap-2 px-4 py-2 text-xs font-medium tracking-wide uppercase sm:flex-row sm:items-center sm:justify-between">
          <Suspense fallback={<div className="min-h-8 sm:min-h-4" />}>
            <Notice />
          </Suspense>

          <div className="flex items-center justify-center gap-4 sm:ml-auto sm:justify-end">
            <TextLink href="/calendar" variant="inverse">
              Calendar
            </TextLink>
            <TextLink href="/donate" variant="inverse">
              Donate
            </TextLink>
          </div>
        </div>
      </div>

      <div className="container relative flex items-center gap-x-3 px-4 py-3">
        <Link href="/" className="flex min-w-0 items-center gap-3 pr-24 sm:gap-4 xl:pr-0">
          <Image
            src="/logo.svg"
            alt=""
            width={180}
            height={173}
            priority
            className="size-20 shrink-0 sm:size-24 md:size-28"
          />
          <span className="font-display text-navy min-w-0 text-sm leading-snug font-semibold sm:text-base md:text-lg">
            <span className="sr-only">{BASE_TITLE} – </span>
            {ORGANIZATION_LEGAL_NAME}
          </span>
        </Link>

        <Suspense
          fallback={
            <>
              <MobileNav />
              <DesktopNav />
            </>
          }
        >
          <Navs />
        </Suspense>

        <div className="ml-auto flex items-center gap-3 xl:ml-0">
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href={REGISTRATION_URL}>Enroll</Link>
          </Button>
          <SearchMenu />
        </div>
      </div>
    </header>
  );
}

async function Announcement() {
  const notice = await getNotice();

  return !notice.isSpecial ? null : (
    <div className="bg-primary text-primary-foreground">
      <div className="container flex flex-col items-center justify-center gap-x-4 gap-y-1 px-4 py-3 text-center text-base font-semibold sm:flex-row md:text-lg">
        <p>{notice.text}</p>
        {notice.href && notice.label ? (
          <Link
            href={notice.href}
            className="bg-navy-900 rounded-full px-4 py-1 text-sm font-semibold text-white hover:underline"
          >
            {notice.label}
          </Link>
        ) : null}
      </div>
    </div>
  );
}

async function Navs() {
  const [result, now] = await Promise.all([
    fetchSanityOrNull(PAGES_QUERY, "the editor pages"),
    getCachedNow(),
  ]);
  const extraItems = getMenuPages(result?.data, now);

  return (
    <>
      <MobileNav extraItems={extraItems} />
      <DesktopNav extraItems={extraItems} />
    </>
  );
}

async function Notice() {
  const notice = await getNotice();

  return notice.isSpecial ? null : (
    <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
      <span className="text-navy-200">{notice.text}</span>
      {notice.href && notice.label ? (
        <TextLink href={notice.href} variant="inverse" className="underline">
          {notice.label}
        </TextLink>
      ) : null}
    </div>
  );
}

/**
 * Fetches the header's one-line notice, picking the first that applies:
 *
 * 1. the committee's home page notice until it expires (shown as the special banner),
 * 2. the next calendar event,
 * 3. the standing fallback text.
 */
async function getNotice() {
  const [home, calendar, now] = await Promise.all([
    fetchSanityOrNull(HOME_PAGE_QUERY, "the home page notice"),
    fetchSanityOrNull(CALENDAR_EVENTS_QUERY, "the calendar"),
    getCachedNow(),
  ]);
  const homeNotice = mapHomePage(home?.data);
  const [nextEvent] = getUpcomingCalendarEvents(mapCalendarEvents(calendar?.data), {
    limit: 1,
    now,
  });

  if (homeNotice?.noticeText && !isNoticeExpired(homeNotice, chicagoToday(now), now))
    return {
      text: homeNotice.noticeText,
      href: homeNotice.noticeHref,
      label: homeNotice.noticeLabel,
      isSpecial: true,
    } as const;

  if (nextEvent)
    return {
      text: `${NEXT_EVENT_PREFIX} ${nextEvent.title} · ${formatCalendarDate(nextEvent.date)}`,
      href: "/calendar",
      label: CALENDAR_LINK_LABEL,
    } as const;

  return { text: FALLBACK_NOTICE_TEXT } as const;
}

const isNoticeExpired = (home: HomeNotice, today: string, now: Date) =>
  home.noticeUntil
    ? home.noticeUntil < today
    : now.getTime() > new Date(home.noticeUpdatedAt).getTime() + NOTICE_DEFAULT_MS;
