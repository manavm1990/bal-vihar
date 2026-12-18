import { calendarEvent } from "./documents/calendar-event";
import { classPage } from "./documents/class-page";
import { faqs } from "./documents/faqs";
import { homePage } from "./documents/home-page";
import { impactAward } from "./documents/impact-award";
import { page } from "./documents/page";
import { photoAlbum } from "./documents/photo-album";
import { PHOTO_PAGE_OPTIONS, photoGallery } from "./documents/photo-gallery";
import { policies } from "./documents/policies";
import { presidentsMessage } from "./documents/presidents-message";
import { quickLinks } from "./documents/quick-links";
import { spreadsheetImport } from "./documents/spreadsheet-import";
import { studioAccess, studioMember } from "./documents/studio-access";
import { teachingFaculty } from "./documents/teaching-faculty";
import { volunteerRoster } from "./documents/volunteer-roster";
import { volunteersList } from "./documents/volunteers-list";
import { getViewAs, isAdministrator, isAdminView, viewAsKey } from "./field-rules";
import { albumPhoto } from "./objects/album-photo";
import { classLink } from "./objects/class-link";
import { mediaImage } from "./objects/media-image";
import { pageAccordion } from "./objects/page-accordion";
import { pageButton } from "./objects/page-button";
import { pageCallout } from "./objects/page-callout";
import { pageCards } from "./objects/page-cards";
import { youthAssistant } from "./objects/youth-assistant";
import { HEADER_MENUS, RESERVED_SLUGS } from "./route-config";
import { getToday } from "./school-years";
import { isStudioRole, STUDIO_ROLES, type StudioRole } from "./studio-roles";

export const singletonIds = {
  faqs: "faqs",
  homePage: "homePage",
  impactAward: "impactAward",
  photoGallery: "photoGallery",
  policies: "policies",
  presidentsMessage: "presidentsMessage",
  quickLinks: "quickLinks",
  studioAccess: "studioAccess",
  teachingFaculty: "teachingFaculty",
  volunteerRoster: "volunteerRoster",
  volunteersList: "volunteersList",
} as const;

// Object.keys widens to string[]; these are exactly the keys of singletonIds.
export const singletonTypes = Object.keys(singletonIds) as (keyof typeof singletonIds)[];

export const schemaTypes = [
  albumPhoto,
  calendarEvent,
  classLink,
  classPage,
  faqs,
  homePage,
  impactAward,
  mediaImage,
  page,
  pageAccordion,
  pageButton,
  pageCallout,
  pageCards,
  photoAlbum,
  photoGallery,
  policies,
  presidentsMessage,
  quickLinks,
  spreadsheetImport,
  studioAccess,
  studioMember,
  teachingFaculty,
  volunteerRoster,
  volunteersList,
  youthAssistant,
] as const;

export {
  albumPhoto,
  calendarEvent,
  classLink,
  classPage,
  faqs,
  getToday,
  getViewAs,
  HEADER_MENUS,
  homePage,
  impactAward,
  isAdministrator,
  isAdminView,
  isStudioRole,
  mediaImage,
  PHOTO_PAGE_OPTIONS,
  page,
  pageAccordion,
  pageButton,
  pageCallout,
  pageCards,
  photoAlbum,
  photoGallery,
  policies,
  presidentsMessage,
  quickLinks,
  RESERVED_SLUGS,
  STUDIO_ROLES,
  type StudioRole,
  spreadsheetImport,
  studioAccess,
  studioMember,
  teachingFaculty,
  viewAsKey,
  volunteerRoster,
  volunteersList,
  youthAssistant,
};
