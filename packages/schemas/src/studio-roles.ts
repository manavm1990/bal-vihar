export type StudioRole = (typeof studioRoles)[number]["value"];

export const studioRoles = [
  { title: "B-VISION coordinator", value: "bVision" },
  { title: "Communications", value: "communications" },
  { title: "Education lead", value: "education" },
  { title: "Photos helper", value: "photos" },
  { title: "President", value: "president" },
  { title: "Teacher", value: "teacher" },
  { title: "Volunteer coordinator", value: "volunteers" },
] as const;

export const isStudioRole = (value: unknown): value is StudioRole =>
  studioRoles.some((role) => role.value === value);
