"use client";

import Button from "@components/ui/button";
import { H2, H3, MutedP, Ol } from "@components/ui/typography";
import useSelectedItem from "@lib/hooks/use-selected-item";
import { cn } from "@lib/utils";
import { motion } from "motion/react";
import Link from "next/link";

type RoomNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;

type RoomId = `room-${RoomNumber}` | "hall-1" | "hall-2";

type RoomLabels = Partial<Record<RoomId, readonly string[]>>;

interface Area {
  id?: RoomId;
  name: string;
  note?: string;
}

type SlotKind = "class" | "end" | "pause" | "practice";

interface Spot {
  room: RoomId;
  where: string;
}

interface Slot {
  time: string;
  kind: SlotKind;
  title: string;
  spot?: Spot | undefined;
}

interface Group {
  key: string;
  label: string;
  note?: string;
  slots: readonly Slot[];
}

const PARENTS_LOUNGE_NOTE = "Pick-up is from the Parents’ lounge.";

const createClassroomSpot = (number: RoomNumber): Spot => ({
  room: `room-${number}`,
  where: `Room #${number}`,
});

const createLowerDaySlots = ({
  classSpot,
  practiceSpot,
  order,
}: {
  classSpot: Spot;
  practiceSpot: Spot;
  order: readonly [string, string];
}): Slot[] => [
  createSlot({ time: "10:00 a.m.", kind: "class", title: "Arathi", spot: classSpot }),
  createSlot({ time: "10:05 a.m.", kind: "class", title: "Class instruction", spot: classSpot }),
  createSlot({ time: "10:55 a.m.", kind: "pause", title: "Break" }),
  createSlot({ time: "11:05 a.m.", kind: "pause", title: "Transition to yoga / bhajan" }),
  createSlot({ time: "11:15 a.m.", kind: "practice", title: order[0], spot: practiceSpot }),
  createSlot({ time: "11:45 a.m.", kind: "practice", title: order[1], spot: practiceSpot }),
  createSlot({ time: "12:20 p.m.", kind: "end", title: "Dismissal" }),
];

const createSlot = ({
  time,
  kind,
  title,
  spot,
}: {
  time: string;
  kind: SlotKind;
  title: string;
  spot?: Spot;
}): Slot => ({
  time,
  kind,
  title,
  spot,
});

const createUpperDaySlots = ({
  assembly,
  first,
  second,
  classSpot,
}: {
  assembly: Spot;
  first: readonly [string, Spot];
  second: readonly [string, Spot];
  classSpot: Spot;
}): Slot[] => [
  createSlot({ time: "10:00 a.m.", kind: "class", title: "Assembly", spot: assembly }),
  createSlot({ time: "10:05 a.m.", kind: "practice", title: first[0], spot: first[1] }),
  createSlot({ time: "10:35 a.m.", kind: "practice", title: second[0], spot: second[1] }),
  createSlot({ time: "11:05 a.m.", kind: "pause", title: "Transition to class" }),
  createSlot({ time: "11:10 a.m.", kind: "pause", title: "Break" }),
  createSlot({ time: "11:20 a.m.", kind: "class", title: "Class instruction", spot: classSpot }),
  createSlot({ time: "12:30 p.m.", kind: "end", title: "Dismissal" }),
];

const HALL_1: Spot = { room: "hall-1", where: "Hall Area 1" };
const HALL_2: Spot = { room: "hall-2", where: "Hall Area 2" };
const STAGE: Spot = { room: "room-8", where: "Stage Area Center (Room #8)" };
const STAGE_LEFT: Spot = { room: "room-9", where: "Stage Area Left (Room #9)" };

const DEFAULT_GROUP: Group = {
  key: "K",
  label: "K",
  note: PARENTS_LOUNGE_NOTE,
  slots: createLowerDaySlots({
    classSpot: createClassroomSpot(5),
    practiceSpot: { room: "room-6", where: "Stage Right, Room #6" },
    order: ["Bhajan", "Yoga"],
  }),
};

const GROUPS: readonly Group[] = [
  DEFAULT_GROUP,
  {
    key: "1",
    label: "1",
    note: PARENTS_LOUNGE_NOTE,
    slots: createLowerDaySlots({
      classSpot: createClassroomSpot(10),
      practiceSpot: { room: "room-9", where: "Stage Left, Room #9" },
      order: ["Yoga", "Bhajan"],
    }),
  },
  {
    key: "2",
    label: "2",
    slots: createLowerDaySlots({
      classSpot: createClassroomSpot(11),
      practiceSpot: { room: "room-8", where: "Stage Area Center, Room #8" },
      order: ["Bhajan", "Yoga"],
    }),
  },
  {
    key: "3",
    label: "3",
    slots: createLowerDaySlots({
      classSpot: createClassroomSpot(4),
      practiceSpot: HALL_1,
      order: ["Yoga", "Bhajan"],
    }),
  },
  {
    key: "4",
    label: "4",
    slots: createUpperDaySlots({
      assembly: STAGE,
      first: ["Bhajan", STAGE],
      second: ["Yoga", STAGE],
      classSpot: createClassroomSpot(10),
    }),
  },
  {
    key: "5",
    label: "5",
    slots: createUpperDaySlots({
      assembly: HALL_1,
      first: ["Yoga", HALL_1],
      second: ["Bhajan", createClassroomSpot(3)],
      classSpot: createClassroomSpot(3),
    }),
  },
  {
    key: "6",
    label: "6",
    slots: createUpperDaySlots({
      assembly: HALL_2,
      first: ["Yoga", HALL_2],
      second: ["Bhajan", createClassroomSpot(2)],
      classSpot: createClassroomSpot(2),
    }),
  },
  {
    key: "7",
    label: "7",
    slots: createUpperDaySlots({
      assembly: STAGE_LEFT,
      first: ["Bhajan", STAGE_LEFT],
      second: ["Yoga", STAGE_LEFT],
      classSpot: createClassroomSpot(11),
    }),
  },
];

const SLOT_STYLES: Record<SlotKind, string> = {
  class: "bg-background",
  end: "bg-secondary text-secondary-foreground border-secondary",
  pause: "bg-gray-50 text-muted-foreground",
  practice: "bg-primary-50 border-primary-300 border-2",
};

const BOTTOM_ROW = [
  { name: "Library" },
  { name: "Y4 community service" },
  { name: "Parents’ lounge" },
] as const;

const LEFT_COLUMN = [
  { id: "room-6", name: "Room 6" },
  { id: "room-5", name: "Room 5" },
  { id: "room-4", name: "Room 4" },
  { id: "room-3", name: "Room 3" },
  { id: "room-2", name: "Room 2" },
  { id: "room-1", name: "Room 1", note: "Y3" },
] as const;

const RIGHT_COLUMN = [
  { id: "room-9", name: "Room 9" },
  { name: "Teachers’ lounge" },
  { id: "room-10", name: "Room 10" },
  { id: "room-11", name: "Room 11" },
  { id: "room-12", name: "Room 12", note: "Y2" },
  { id: "room-13", name: "Room 13", note: "Y1" },
] as const;

const NAMED_AREAS: readonly Area[] = [
  ...LEFT_COLUMN,
  ...RIGHT_COLUMN,
  { id: "room-8", name: "Room 8 (stage)" },
  { id: "hall-1", name: "Hall area 1" },
  { id: "hall-2", name: "Hall area 2" },
];

export default function SchedulePicker() {
  const { selected: group = DEFAULT_GROUP, select, fadeIn } = useSelectedItem(GROUPS);

  return (
    <section aria-labelledby="k7-schedule" className="space-y-4">
      <H2 id="k7-schedule" variant="plain" size="sm">
        Groups K–7
      </H2>
      <fieldset className="min-w-0 space-y-2">
        <legend className="mb-2 font-medium">Tap your child’s group</legend>
        <div className="flex flex-wrap gap-2">
          {GROUPS.map((item) => (
            <Button
              key={item.key}
              type="button"
              variant={item.key === group.key ? "default" : "outline"}
              aria-pressed={item.key === group.key}
              className="h-12 min-w-12"
              onClick={() => select(item.key)}
            >
              {item.label}
            </Button>
          ))}
        </div>
        <MutedP>
          Not sure which group your child is in? <Link href="/questions">Ask us</Link>.
        </MutedP>
      </fieldset>
      <motion.div key={group.key} className="space-y-4" {...fadeIn}>
        <H3 size="sm">Group {group.label}</H3>
        {group.note && <MutedP>{group.note}</MutedP>}
        <Ol variant="unstyled" className="max-w-3xl space-y-2">
          {group.slots.map((item) => (
            <li key={item.time} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4">
              <span className="text-navy-600 pt-2.5 text-sm font-semibold">{item.time}</span>
              <div className={cn("rounded-lg border px-4 py-2.5", SLOT_STYLES[item.kind])}>
                <span className="block font-medium">{item.title}</span>
                {item.spot && <span className="block text-sm opacity-80">{item.spot.where}</span>}
              </div>
            </li>
          ))}
        </Ol>
      </motion.div>
      <H3 id="where-to-go" size="sm" className="scroll-mt-6 pt-4">
        Where to go
      </H3>
      <FloorPlan groupLabel={group.label} labels={getRoomLabels(group.slots)} />
    </section>
  );
}

interface ColumnProps {
  areas: readonly Area[];
  labels: RoomLabels;
}

function Column({ areas, labels }: ColumnProps) {
  return (
    <div className="flex flex-col gap-2">
      {areas.map((area) => (
        <Tile key={area.name} area={area} labels={labels} />
      ))}
    </div>
  );
}

interface FloorPlanProps {
  groupLabel: string;
  labels: RoomLabels;
}

function FloorPlan({ groupLabel, labels }: FloorPlanProps) {
  return (
    <figure className="max-w-3xl space-y-3">
      <figcaption className="font-medium">{describeRooms(groupLabel, labels)}</figcaption>
      <div aria-hidden="true" className="grid grid-cols-[1fr_2fr_1fr] gap-x-2 sm:gap-x-6">
        <Column areas={LEFT_COLUMN} labels={labels} />
        <div className="flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <Tile area={{ id: "room-8", name: "Stage area, Room 8" }} labels={labels} />
            <Tile area={{ id: "hall-1", name: "Hall area 1" }} labels={labels} />
            <Tile area={{ id: "hall-2", name: "Hall area 2" }} labels={labels} />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {BOTTOM_ROW.map((area) => (
              <Tile key={area.name} area={area} labels={labels} />
            ))}
          </div>
        </div>
        <Column areas={RIGHT_COLUMN} labels={labels} />
      </div>
    </figure>
  );
}

interface TileProps {
  area: Area;
  labels: RoomLabels;
}

function Tile({ area, labels }: TileProps) {
  const roomLabels = area.id ? labels[area.id] : undefined;
  const isActive = Boolean(roomLabels?.length);

  return (
    <div
      className={cn(
        "flex min-h-14 flex-col items-center justify-center rounded-md border px-1 py-1.5 text-center text-xs motion-safe:transition-colors motion-safe:duration-300 sm:text-sm",
        isActive
          ? "bg-primary text-primary-foreground border-primary font-semibold"
          : "text-muted-foreground bg-gray-50",
      )}
    >
      <span>{area.name}</span>
      {area.note && <span className="text-xs font-normal">{area.note}</span>}
      {isActive && <span className="text-xs font-normal">{roomLabels?.join(", ")}</span>}
    </div>
  );
}

function describeRooms(groupLabel: string, labels: RoomLabels) {
  const parts = NAMED_AREAS.flatMap((area) => {
    const roomLabels = area.id ? labels[area.id] : undefined;
    return roomLabels?.length ? [`${area.name} (${roomLabels.join(", ")})`] : [];
  });

  return `Group ${groupLabel} goes to the highlighted rooms: ${parts.join(", ")}.`;
}

function getRoomLabels(slots: readonly Slot[]) {
  const labels: Record<string, string[]> = {};

  for (const item of slots) {
    if (!item.spot) continue;

    const label = item.kind === "class" && item.title !== "Assembly" ? "Class" : item.title;
    const current = labels[item.spot.room] ?? [];
    if (!current.includes(label)) labels[item.spot.room] = [...current, label];
  }

  return labels satisfies RoomLabels;
}
