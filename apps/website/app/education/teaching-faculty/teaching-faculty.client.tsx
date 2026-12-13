"use client";

import AssistantList from "@components/assistant-list";
import Directory from "@components/directory";
import OptionPicker from "@components/option-picker.client";
import PageSection from "@components/page-section";
import PersonContact from "@components/person-contact";
import SectionNav from "@components/section-nav";
import TeacherList from "@components/teacher-list";
import { Card, CardContent, CardHeader } from "@components/ui/card";
import { Eyebrow, H3, MutedP, TextLink } from "@components/ui/typography";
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

interface ProgramsProps {
  programs: FacultyProgram[];
}

function Programs({ programs }: ProgramsProps) {
  const coordinated = programs.filter((program) => program.coordinators.length > 0);
  const teams = programs.filter(
    (program) => program.team.length > 0 || program.assistants.length > 0,
  );

  return (
    <PageSection id="programs" title="Programs and coordinators">
      <div className="gap-4 sm:columns-2 lg:columns-3">
        {coordinated.length > 0 && (
          <Card className="mb-4 break-inside-avoid">
            <CardHeader>
              <H3 size="sm">Coordinators</H3>
            </CardHeader>
            <CardContent className="space-y-4">
              {coordinated.map((program) => (
                <div key={program.key} className="space-y-1">
                  <Eyebrow variant="primary">{program.name}</Eyebrow>
                  {program.coordinators.map((person) => (
                    <PersonContact key={person.id} person={person} />
                  ))}
                </div>
              ))}
            </CardContent>
          </Card>
        )}
        {teams.map((program) => (
          <Card key={program.key} className="mb-4 break-inside-avoid">
            <CardHeader>
              <H3 size="sm">
                {program.coordinators.length > 0 ? `${program.name} team` : program.name}
              </H3>
            </CardHeader>
            <CardContent className="space-y-3">
              {program.team.map((person) => (
                <PersonContact key={person.id} person={person} />
              ))}
              <AssistantList assistants={program.assistants} />
            </CardContent>
          </Card>
        ))}
      </div>
    </PageSection>
  );
}
