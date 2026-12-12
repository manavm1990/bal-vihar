import EventCard from "@components/event-card";
import { SanityImage } from "@components/sanity-image";
import TypicalSunday from "@components/typical-sunday";
import { Button } from "@components/ui/button";
import { Bq, Eyebrow, H1, H2, LeadP, MutedP, P, Ul } from "@components/ui/typography";
import { getCachedNow } from "@lib/clock";
import { REGISTRATION_URL } from "@lib/constants";
import { fetchSanityOrNull } from "@lib/sanity/fetch";
import {
  type CalendarEvent,
  getUpcomingCalendarEvents,
  mapCalendarEvents,
} from "@lib/sanity/map-calendar-events";
import { mapQuickLinks } from "@lib/sanity/map-home-page";
import { type GalleryPhoto, mapPhotoGallery } from "@lib/sanity/map-photo-gallery";
import {
  CALENDAR_EVENTS_QUERY,
  HOME_PAGE_QUERY,
  PHOTO_GALLERY_QUERY,
  QUICK_LINKS_QUERY,
} from "@lib/sanity/queries";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

const AUDIENCE_LINKS = [
  {
    title: "Parent / family",
    href: "/new-families",
    description: "Sunday logistics, what to bring, drop-off, and who to ask.",
  },
  {
    title: "Student",
    href: "/education/class-webpages",
    description: "Check classwork, lessons, and what your class covered.",
  },
  {
    title: "Visitor",
    href: "/about-us",
    description: "Curious about Bal Vihar? Learn who we are and what we do.",
  },
  {
    title: "Volunteer",
    href: "/volunteering",
    description: "Explore the ways families can help support Bal Vihar.",
  },
] as const;
const MISSION =
  "To throw the light of cultural knowledge on every child, to make every child an outstanding citizen and to spread the song of peace and harmony around the world.";
const PILLARS = [
  {
    title: "History & geography",
    body: "Students learn where India is, how its people and landscapes shaped the nation, and the stories that carry its identity forward.",
  },
  {
    title: "Culture & festivals",
    body: "From traditions and art to holidays and music, children discover the richness of Indian culture in everyday life and celebration.",
  },
  {
    title: "Values & stories",
    body: "The epics, sages, and moral teachings of India give students a framework for empathy, character, and thoughtful living.",
  },
  {
    title: "Yoga & meditation",
    body: "Mindful movement, breath, and focus help children build discipline, calm, and confidence.",
  },
  {
    title: "Bhajans",
    body: "Students practice devotional songs and rhythm, connecting joy, memory, and community through music.",
  },
  {
    title: "Community service",
    body: "Service projects and outreach teach children to care for others, serve the wider community, and live out shared values.",
  },
] as const;
const STATS = [
  { value: "1992", label: "Serving Metro St. Louis since" },
  { value: "350+", label: "Students" },
  { value: "70+", label: "Volunteer teachers and assistants" },
  { value: "501(c)(3)", label: "All-volunteer non-profit" },
] as const;
const WHO_WE_ARE =
  "Center for Indian Cultural Education – Bal Vihar of St. Louis is a non-profit organization that has served the Metro St. Louis Indian community since 1992. Our primary focus is Indian cultural education for students ages 5–18, and its application and integration with the global, multicultural society. Students also learn discipline, tolerance and devotion in their daily routine.";

export default async function HomePage() {
  const [calendar, gallery, quickLinks, homePage, now] = await Promise.all([
    fetchSanityOrNull(CALENDAR_EVENTS_QUERY, "the calendar"),
    fetchSanityOrNull(PHOTO_GALLERY_QUERY, "the photo gallery"),
    fetchSanityOrNull(QUICK_LINKS_QUERY, "the Find it fast cards"),
    fetchSanityOrNull(HOME_PAGE_QUERY, "the home page picture"),
    getCachedNow(),
  ]);

  const events = getUpcomingCalendarEvents(mapCalendarEvents(calendar?.data), { now });
  const photos = mapPhotoGallery(gallery?.data, { featuredOnly: true }).filter(
    (photo) => photo.image?.asset?._id || photo.image?.asset?.url,
  );

  const override = homePage?.data?.bannerImage;
  const bannerOverride = override?.asset?._id || override?.asset?.url ? override : null;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <Intro />
      <QuickLinks links={mapQuickLinks(quickLinks?.data)} />
      <Suspense fallback={<PhotoBannerPlaceholder />}>
        <PhotoBanner override={bannerOverride} photos={photos} />
      </Suspense>
      <aside className="lg:col-start-2 lg:row-span-5 lg:row-start-1">
        <UpcomingEvents events={events} />
      </aside>
      <Stats />
      <section className="space-y-4 lg:col-start-1">
        <h2 className="text-secondary text-3xl font-semibold tracking-tight">A typical Sunday</h2>
        <TypicalSunday />
      </section>
      <LearningPillars />
      <NewToBalVihar />
      <PhotoStrip photos={photos.slice(0, 8)} />
    </div>
  );
}

function Intro() {
  return (
    <section className="space-y-5 lg:col-start-1">
      <Eyebrow variant="secondary" className="tracking-[0.2em] sm:text-sm">
        Sunday School • Ages 5–18 • Since 1992
      </Eyebrow>
      <H1 className="text-4xl sm:text-5xl">Roots to grow on.</H1>
      <LeadP className="max-w-prose text-base whitespace-pre-line sm:text-xl">{WHO_WE_ARE}</LeadP>
      <P>
        Bal Vihar classes meet on select Sundays, usually every other week, from August through May
        at the Hindu Temple Community Center, 2nd floor. See the{" "}
        <Link href="/calendar">calendar</Link> for dates.
      </P>
      <div className="flex flex-wrap gap-3">
        <Button asChild size="lg">
          <a href={REGISTRATION_URL}>Enroll</a>
        </Button>
      </div>
      <div className="space-y-2">
        <p
          id="audience-links-title"
          className="text-secondary text-xs font-semibold tracking-[0.2em] uppercase sm:text-sm"
        >
          I am a...
        </p>
        <Ul
          variant="unstyled"
          aria-labelledby="audience-links-title"
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          {AUDIENCE_LINKS.map((audience) => (
            <li key={audience.title} className="list-none">
              <Link
                href={audience.href}
                className="bg-background hover:bg-primary-50 focus-visible:ring-ring flex h-full min-h-28 flex-col rounded-lg border p-4 shadow-sm transition-colors hover:no-underline focus-visible:ring-2 focus-visible:outline-none"
              >
                <span className="text-secondary text-base font-semibold">{audience.title}</span>
                <span className="text-foreground mt-2 text-sm">{audience.description}</span>
              </Link>
            </li>
          ))}
        </Ul>
      </div>
      <Bq>{MISSION}</Bq>
    </section>
  );
}

function LearningPillars() {
  return (
    <section className="space-y-4 lg:col-start-1">
      <H2 variant="plain">What children learn</H2>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {PILLARS.map((pillar) => (
          <div key={pillar.title} className="bg-background rounded-lg border p-4 shadow-sm">
            <h3 className="text-secondary text-lg font-semibold">{pillar.title}</h3>
            <P className="mt-2 text-sm leading-6">{pillar.body}</P>
          </div>
        ))}
      </div>
    </section>
  );
}

function NewToBalVihar() {
  return (
    <section className="bg-navy rounded-lg p-6 text-white lg:col-start-1">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <H2 variant="plain" className="text-white">
            New to Bal Vihar?
          </H2>
          <P className="text-sm text-white/80">
            Learn how families get started, what a Sunday looks like, and how to join the next
            session.
          </P>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <a href={REGISTRATION_URL}>Enroll</a>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/new-families">New families</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

interface PhotoBannerProps {
  override: GalleryPhoto["image"] | null;
  photos: GalleryPhoto[];
}

async function PhotoBanner({ override, photos }: PhotoBannerProps) {
  if (!override) await connection();

  const photo = override ? undefined : photos[Math.floor(Math.random() * photos.length)];
  const image = override ?? photo?.image;

  return !image ? null : (
    <figure className="relative aspect-16/7 overflow-hidden rounded-lg border lg:col-start-1">
      <SanityImage
        value={image}
        fallbackAlt={photo?.title}
        fill
        width={1200}
        height={525}
        sizes="(max-width: 1024px) 100vw, 66vw"
        className="object-cover"
        priority
      />
    </figure>
  );
}

function PhotoBannerPlaceholder() {
  return <div className="bg-muted aspect-16/7 rounded-lg border lg:col-start-1" />;
}

interface PhotoStripProps {
  photos: GalleryPhoto[];
}

function PhotoStrip({ photos }: PhotoStripProps) {
  return photos.length === 0 ? null : (
    <section className="space-y-4 lg:col-start-1">
      <H2 variant="plain">Around Bal Vihar</H2>
      <Ul variant="unstyled" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {photos.map((photo) => (
          <li key={photo._key}>
            <Link
              href="/photos"
              className="group relative block aspect-4/3 overflow-hidden rounded-lg border"
              aria-label={photo.title ? `View photos: ${photo.title}` : "View photos"}
            >
              {photo.image ? (
                <SanityImage
                  value={photo.image}
                  fallbackAlt={photo.title}
                  fill
                  width={480}
                  height={360}
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover transition-opacity group-hover:opacity-90"
                />
              ) : null}
            </Link>
          </li>
        ))}
      </Ul>
      <Link href="/photos" className="inline-block font-semibold">
        More photos
      </Link>
    </section>
  );
}

interface QuickLinksProps {
  links: ReturnType<typeof mapQuickLinks>;
}

function QuickLinks({ links }: QuickLinksProps) {
  return links.length === 0 ? null : (
    <section className="space-y-4 lg:col-start-1">
      <H2 variant="plain">Find it fast</H2>
      <Ul variant="unstyled" className="grid gap-3 sm:grid-cols-2">
        {links.map((link) => (
          <li key={link._key}>
            <Link
              href={link.href}
              className="bg-background hover:bg-primary-50 focus-visible:ring-ring block h-full min-h-14 rounded-lg border p-4 shadow-sm hover:no-underline focus-visible:ring-2 focus-visible:outline-none"
            >
              <span className="text-secondary block text-lg font-semibold">{link.title}</span>
              {link.text ? <MutedP className="text-sm">{link.text}</MutedP> : null}
            </Link>
          </li>
        ))}
      </Ul>
    </section>
  );
}

function Stats() {
  return (
    <dl className="bg-navy grid grid-cols-2 gap-4 rounded-lg p-6 md:grid-cols-4 lg:col-start-1">
      {STATS.map((stat) => (
        <div key={stat.label} className="space-y-1">
          <dt className="font-display text-primary text-3xl font-bold">{stat.value}</dt>
          <dd className="text-sm text-white">{stat.label}</dd>
        </div>
      ))}
    </dl>
  );
}

interface UpcomingEventsProps {
  events: CalendarEvent[];
}

function UpcomingEvents({ events }: UpcomingEventsProps) {
  return (
    <section className="bg-primary-50 space-y-4 rounded-lg border p-4 lg:sticky lg:top-4">
      <H2 variant="plain" className="text-2xl">
        Upcoming events
      </H2>
      {events.length === 0 ? (
        <MutedP>No upcoming events are scheduled right now.</MutedP>
      ) : (
        <Ul variant="unstyled" className="space-y-3">
          {events.map((event) => (
            <li key={event._id}>
              <EventCard event={event} />
            </li>
          ))}
        </Ul>
      )}
      <Link href="/calendar" className="inline-block font-semibold">
        Full calendar
      </Link>
    </section>
  );
}
