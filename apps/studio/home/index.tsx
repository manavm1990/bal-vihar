import { ArrowRightIcon } from "@sanity/icons/ArrowRight";
import { BookIcon } from "@sanity/icons/Book";
import { CalendarIcon } from "@sanity/icons/Calendar";
import { ClockIcon } from "@sanity/icons/Clock";
import { DocumentIcon } from "@sanity/icons/Document";
import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { EnvelopeIcon } from "@sanity/icons/Envelope";
import { HelpCircleIcon } from "@sanity/icons/HelpCircle";
import { ImageIcon } from "@sanity/icons/Image";
import { ImagesIcon } from "@sanity/icons/Images";
import { StarIcon } from "@sanity/icons/Star";
import { ThLargeIcon } from "@sanity/icons/ThLarge";
import { UploadIcon } from "@sanity/icons/Upload";
import { UsersIcon } from "@sanity/icons/Users";
import { WarningOutlineIcon } from "@sanity/icons/WarningOutline";
import { Box, Card, Container, Flex, Grid, Heading, Stack, Text } from "@sanity/ui";
import type { ComponentType, MouseEventHandler, ReactNode } from "react";
import { useCurrentUser, useWorkspace } from "sanity";
import { useIntentLink, useLink } from "sanity/router";
import { css, keyframes, styled } from "styled-components";
import { getAccess, type SectionId } from "../roles";
import { UPLOADS } from "../templates";
import { BRAND } from "../theme";
import useDraftCount from "./use-draft-count";

type LinkProps = { href: string; onClick: MouseEventHandler<HTMLElement> };

type TaskTarget =
  | { intent: "create"; params: { type: string } }
  | { intent: "edit"; params: { id: string; type: string; template?: string } }
  | { pane: string };

interface Task {
  description: string;
  icon: ComponentType;
  section: SectionId;
  target: TaskTarget;
  title: string;
}

const STAGGER_MS = 40;

const TASK_GROUPS = [
  {
    title: "After each class",
    tasks: [
      {
        section: "classes",
        title: "Post a class update",
        description: "What you covered, homework and links for parents.",
        icon: BookIcon,
        target: { pane: "classes" },
      },
    ],
  },
  {
    title: "Now and then",
    tasks: [
      {
        section: "calendar",
        title: "Change the calendar",
        description: "Fix a time or place, or add a single event.",
        icon: CalendarIcon,
        target: { pane: "calendar" },
      },
      {
        section: "pages",
        title: "Make a page",
        description: "For an event or announcement that needs a page of its own.",
        icon: DocumentIcon,
        target: { intent: "create", params: { type: "page" } },
      },
      {
        section: "photos",
        title: "Add a photo gallery",
        description: "Drag in the photos from an event.",
        icon: ImagesIcon,
        target: { intent: "create", params: { type: "photoAlbum" } },
      },
      {
        section: "notice",
        title: "Post a header notice",
        description: "A short message at the top of every page, such as a closure.",
        icon: WarningOutlineIcon,
        target: { pane: "notice" },
      },
      {
        section: "quickLinks",
        title: "Change the Find it fast cards",
        description: "The shortcut cards under the headline on the home page.",
        icon: ThLargeIcon,
        target: { pane: "quickLinks" },
      },
      {
        section: "banners",
        title: "Change banner photos",
        description: "The home page photo strip and the photos at the top of pages.",
        icon: ImageIcon,
        target: { pane: "banners" },
      },
    ],
  },
  {
    title: "Once a year",
    tasks: [
      {
        section: "calendar",
        title: "Upload the year's calendar",
        description: "Add every event from the calendar spreadsheet at once.",
        icon: UploadIcon,
        target: {
          intent: "edit",
          params: {
            id: UPLOADS.calendar.id,
            type: "spreadsheetImport",
            template: UPLOADS.calendar.template,
          },
        },
      },
      {
        section: "faculty",
        title: "Teaching Faculty",
        description: "Who teaches each class, from a spreadsheet, and the program coordinators.",
        icon: UsersIcon,
        target: { pane: "faculty" },
      },
      {
        section: "eventVolunteers",
        title: "Event volunteers",
        description: "Who helped at each event, typed in or from a spreadsheet.",
        icon: UsersIcon,
        target: { pane: "eventVolunteers" },
      },
      {
        section: "adminTeam",
        title: "Administrative Team",
        description:
          "The teams that run Bal Vihar and who is on them, typed in or from a spreadsheet.",
        icon: UsersIcon,
        target: { pane: "adminTeam" },
      },
      {
        section: "impactAward",
        title: "Impact Award",
        description: "This year's dates, hours and coordinator.",
        icon: StarIcon,
        target: { pane: "impactAward" },
      },
      {
        section: "policies",
        title: "Policies & Procedures",
        description: "Review dates, fees and numbers for the new year.",
        icon: DocumentTextIcon,
        target: { pane: "policies" },
      },
      {
        section: "presidentsMessage",
        title: "President's Message",
        description: "The president's letter to families.",
        icon: EnvelopeIcon,
        target: { pane: "presidentsMessage" },
      },
      {
        section: "faqs",
        title: "Questions & Answers",
        description: "The questions parents ask most.",
        icon: HelpCircleIcon,
        target: { pane: "faqs" },
      },
    ],
  },
] as const satisfies readonly { title: string; tasks: readonly Task[] }[];

export default function Home() {
  const user = useCurrentUser();
  const { canSee, types } = getAccess(user);
  const draftCount = useDraftCount(types);
  const firstName = user?.name?.split(" ")[0];
  const groups = TASK_GROUPS.map((group) => ({
    ...group,
    tasks: group.tasks.filter((task) => canSee(task.section)),
  })).filter((group) => group.tasks.length > 0);
  const groupStarts = groups.map((_, index) =>
    groups.slice(0, index).reduce((total, group) => total + group.tasks.length, 0),
  );

  return (
    <Box height="fill" overflow="auto">
      <Hero as="header" scheme="dark">
        <Container width={3} paddingX={4} paddingY={5}>
          <Flex align="center" gap={4}>
            <HeroLogo src="/static/logo.svg" alt="" />
            <Stack gap={4}>
              <BrandHeading as="h1" size={4}>
                <FadeUp $delay={60}>{firstName ? `Namaste, ${firstName}` : "Namaste"}</FadeUp>
              </BrandHeading>
              <Text size={3} muted>
                <FadeUp $delay={120}>What would you like to change on the website?</FadeUp>
              </Text>
            </Stack>
          </Flex>
        </Container>
      </Hero>
      <Container width={3} paddingX={4} paddingY={5}>
        <Stack gap={6}>
          {draftCount > 0 ? (
            <TaskLink target={{ pane: "unpublished" }}>
              {(link) => (
                <WaitingCard
                  {...link}
                  as="a"
                  key={draftCount}
                  tone="caution"
                  border
                  radius={3}
                  paddingX={4}
                  paddingY={3}
                >
                  <Flex align="center" gap={3}>
                    <Text size={3}>
                      <ClockIcon />
                    </Text>
                    <Stack gap={2}>
                      <Text size={2} weight="semibold">
                        {draftCount === 1
                          ? "1 change is not published yet"
                          : `${draftCount} changes are not published yet`}
                      </Text>
                      <Text size={2} muted>
                        Open them and click Publish so they show on the website.
                      </Text>
                    </Stack>
                  </Flex>
                </WaitingCard>
              )}
            </TaskLink>
          ) : null}

          {groups.map((group, groupIndex) => (
            <Stack as="section" gap={4} key={group.title}>
              <BrandHeading as="h2" size={3}>
                {group.title}
              </BrandHeading>
              <Grid gridTemplateColumns={[1, 1, 2, 3]} gap={3}>
                {group.tasks.map((task, index) => (
                  <TaskCard
                    key={task.title}
                    task={task}
                    delay={((groupStarts[groupIndex] ?? 0) + index) * STAGGER_MS}
                  />
                ))}
              </Grid>
            </Stack>
          ))}
        </Stack>
      </Container>
    </Box>
  );
}

interface IntentTaskLinkProps {
  target: Extract<TaskTarget, { intent: string }>;
  children: (link: LinkProps) => ReactNode;
}

function IntentTaskLink({ target, children }: IntentTaskLinkProps) {
  return children(useIntentLink({ intent: target.intent, params: target.params }));
}

interface PaneTaskLinkProps {
  pane: string;
  children: (link: LinkProps) => ReactNode;
}

function PaneTaskLink({ pane, children }: PaneTaskLinkProps) {
  const { basePath } = useWorkspace();
  const href = `${basePath.replace(/\/$/, "")}/structure/${pane}`;
  const { onClick } = useLink({ href });

  return children({ href, onClick });
}

function TaskCard({ task, delay }: { task: Task; delay: number }) {
  const Icon = task.icon;

  return (
    <TaskLink target={task.target}>
      {(link) => (
        <LinkCard {...link} as="a" $delay={delay} border radius={3} padding={4}>
          <Flex gap={4} align="flex-start">
            <IconBubble tone="caution" radius={6}>
              <Text size={4}>
                <Icon />
              </Text>
            </IconBubble>
            <Stack gap={3} flex={1}>
              <BrandHeading as="h3" size={2}>
                {task.title}
              </BrandHeading>
              <Text size={2} muted>
                {task.description}
              </Text>
            </Stack>
            <CardArrow>
              <Text size={3}>
                <ArrowRightIcon />
              </Text>
            </CardArrow>
          </Flex>
        </LinkCard>
      )}
    </TaskLink>
  );
}

interface TaskLinkProps {
  target: TaskTarget;
  children: (link: LinkProps) => ReactNode;
}

function TaskLink({ target, children }: TaskLinkProps) {
  return "pane" in target ? (
    <PaneTaskLink pane={target.pane}>{children}</PaneTaskLink>
  ) : (
    <IntentTaskLink target={target}>{children}</IntentTaskLink>
  );
}

const fadeUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(8px);
  }
`;

const nudge = keyframes`
  0%,
  100% {
    transform: scale(1);
  }
  40% {
    transform: scale(1.015);
  }
`;

const popIn = keyframes`
  from {
    opacity: 0;
    transform: scale(0.9);
  }
`;

const reducedMotion = css`
  @media (prefers-reduced-motion: reduce) {
    animation: none;
    transition: none;
  }
`;

const BrandHeading = styled(Heading)`
  font-family: "Baloo 2", var(--font-family-base, sans-serif);
`;

const CardArrow = styled.span`
  flex: none;
  align-self: center;
  opacity: 0;
  transform: translateX(-6px);
  transition: opacity 160ms, transform 160ms;

  ${reducedMotion}
`;

const FadeUp = styled.span<{ $delay: number }>`
  display: block;
  animation: ${fadeUp} 400ms ${({ $delay }) => $delay}ms ease-out backwards;

  ${reducedMotion}
`;

const Hero = styled(Card)`
  border-bottom: 6px solid ${BRAND.saffron};
`;

const HeroLogo = styled.img`
  width: 72px;
  height: 72px;
  flex: none;
  padding: 6px;
  border-radius: 50%;
  background: #fff;
  animation: ${popIn} 400ms cubic-bezier(0.2, 0.8, 0.2, 1) backwards;

  ${reducedMotion}
`;

const IconBubble = styled(Card)`
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
`;

const LinkCard = styled(Card)<{ $delay: number }>`
  display: block;
  height: 100%;
  box-sizing: border-box;
  text-decoration: none;
  animation: ${fadeUp} 360ms ${({ $delay }) => $delay}ms ease-out backwards;
  transition: border-color 160ms, transform 160ms, box-shadow 160ms;

  &:hover,
  &:focus-visible {
    border-color: ${BRAND.saffron};
    transform: translateY(-3px);
    box-shadow: 0 8px 20px rgb(27 37 76 / 0.12);
  }

  &:hover ${CardArrow}, &:focus-visible ${CardArrow} {
    opacity: 1;
    transform: translateX(0);
  }

  &:active {
    transform: translateY(-1px);
  }

  &:focus-visible {
    outline: 3px solid ${BRAND.saffronInk};
    outline-offset: 2px;
  }

  ${reducedMotion}
`;

const WaitingCard = styled(Card)`
  display: block;
  text-decoration: none;
  animation:
    ${fadeUp} 360ms ease-out backwards,
    ${nudge} 600ms 400ms ease-in-out;

  &:focus-visible {
    outline: 3px solid ${BRAND.saffronInk};
    outline-offset: 2px;
  }

  ${reducedMotion}
`;
