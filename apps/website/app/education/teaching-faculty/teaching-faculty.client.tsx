"use client";

import AssistantList from "@components/assistant-list";
import Directory from "@components/directory";
import OptionPicker from "@components/option-picker.client";
import PageSection from "@components/page-section";
import PersonContact from "@components/person-contact";
import SectionNav from "@components/section-nav";
import TeacherList from "@components/teacher-list";
import { H3, MutedP, TextLink, Ul } from "@components/ui/typography";
import { CLASS_GROUPS } from "@lib/constants";
import type {
  FacultyClass,
  FacultyProgram,
  TeachingFacultyView,
} from "@lib/sanity/teaching-faculty";

interface TeachingFacultyProps {
  view: TeachingFacultyView;
}

export default function TeachingFaculty({ view }: TeachingFacultyProps) {
  const { classes, programs, directory } = view;
  const links = [
    ...(classes.length > 0 ? [{ href: "#find-your-class", title: "Find your class" }] : []),
    ...(programs.length > 0 ? [{ href: "#programs", title: "Programs" }] : []),
    ...(directory.length > 0 ? [{ href: "#everyone", title: "Everyone, A to Z" }] : []),
  ];

  return (
    <div className="space-y-10">
      <SectionNav label="On this page" links={links} />
      {classes.length > 0 && <ClassPicker classes={classes} />}
      {programs.length > 0 && <Programs programs={programs} />}
      {directory.length > 0 && <Directory entries={directory} />}
    </div>
  );
}

interface ClassPickerProps {
  classes: FacultyClass[];
}

function ClassPicker({ classes }: ClassPickerProps) {
  return (
    <OptionPicker
      id="find-your-class"
      title="Find your class"
      groups={CLASS_GROUPS.map(({ value, heading }) => ({
        legend: heading,
        options: classes.filter(({ group }) => group === value),
      }))}
    >
      {({ assistants, href, name, teachers }) => (
        <>
          <H3 size="sm">{name}</H3>
          {teachers.length === 0 ? (
            <MutedP>No teachers are listed for this class yet.</MutedP>
          ) : (
            <TeacherList teachers={teachers} />
          )}
          <AssistantList assistants={assistants} />
          {teachers.length === 0 ? null : (
            <TextLink href={href} className="block w-fit">
              Go to the {name} class page
            </TextLink>
          )}
        </>
      )}
    </OptionPicker>
  );
}

interface ProgramRowProps {
  program: FacultyProgram;
}

function ProgramRow({ program: { assistants, coordinators, name, team } }: ProgramRowProps) {
  const people = [
    ...coordinators.map((person) => ({
      key: `coordinator:${person.id}`,
      person,
      role: "Coordinator",
    })),
    ...team.map((person) => ({ key: `team:${person.id}`, person, role: null })),
    ...assistants.map(({ key, level, name }) => ({
      key,
      person: { email: null, name, phone: null },
      role: `${level} assistant`,
    })),
  ];

  return (
    <li className="grid gap-3 py-5 md:grid-cols-4 md:gap-8">
      <H3 size="sm">{name}</H3>
      <Ul
        variant="unstyled"
        className="grid gap-x-8 gap-y-4 sm:grid-cols-2 md:col-span-3 lg:grid-cols-3"
      >
        {people.map(({ key, person, role }) => (
          <li key={key} className="min-w-0 space-y-1">
            <PersonContact person={person} />
            {role && (
              <span className="bg-muted inline-block rounded px-2 py-0.5 text-xs">{role}</span>
            )}
          </li>
        ))}
      </Ul>
    </li>
  );
}

interface ProgramsProps {
  programs: FacultyProgram[];
}

function Programs({ programs }: ProgramsProps) {
  const staffed = programs.filter(
    ({ assistants, coordinators, team }) =>
      coordinators.length + team.length + assistants.length > 0,
  );

  return (
    <PageSection id="programs" title="Programs and coordinators">
      <Ul variant="unstyled" className="divide-y border-y">
        {staffed.map((program) => (
          <ProgramRow key={program.key} program={program} />
        ))}
      </Ul>
    </PageSection>
  );
}
