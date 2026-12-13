import type { Template } from "sanity";

export const UPLOADS = {
  calendar: { id: "calendarUpload", template: "spreadsheetImport-calendar" },
  classTeachers: { id: "classTeachersUpload", template: "spreadsheetImport-classTeachers" },
  volunteerRoster: { id: "volunteerRosterUpload", template: "spreadsheetImport-volunteerRoster" },
} as const;

export const templates: Template[] = [
  {
    id: UPLOADS.calendar.template,
    title: "Calendar from spreadsheet",
    schemaType: "spreadsheetImport",
    value: { kind: "calendar" },
  },
  {
    id: UPLOADS.classTeachers.template,
    title: "Class teachers from spreadsheet",
    schemaType: "spreadsheetImport",
    value: { kind: "classTeachers" },
  },
  {
    id: UPLOADS.volunteerRoster.template,
    title: "Event volunteers from spreadsheet",
    schemaType: "spreadsheetImport",
    value: { kind: "volunteerRoster" },
  },
];
