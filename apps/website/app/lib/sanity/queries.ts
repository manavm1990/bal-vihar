import { defineQuery } from "next-sanity";

const imageFields = `asset->{
    _id,
    url,
    metadata {
      lqip,
      dimensions { width, height }
    }
  },
  alt,
  caption,
  hotspot,
  crop`;

export const CALENDAR_EVENTS_QUERY = defineQuery(`*[_type == "calendarEvent"] | order(date asc) {
  _id,
  title,
  date,
  location,
  eventType,
  time,
  description,
  isHighlighted,
  "detailsSlug": *[_type == "page" && event._ref == ^._id][0].slug.current
}`);

export const CLASS_PAGE_QUERY = defineQuery(`*[_type == "classPage" && slug.current == $slug][0]{
  _id,
  title,
  "slug": slug.current,
  teachers[]{ _key, name, email, phone, bio, photo{ ${imageFields} } },
  assistants[]{ _key, name, level },
  pinnedNote,
  links[]{
    _key,
    label,
    url
  },
  "sessions": sessions[] | order(date desc){
    _key,
    date,
    covered,
    homework,
    links[]{
      _key,
      label,
      url
    }
  }
}`);

export const CLASS_PAGES_QUERY = defineQuery(`*[_type == "classPage"] | order(sortOrder asc){
  _id,
  title,
  "slug": slug.current,
  group,
  "teachers": array::join(teachers[defined(name)].name, ", "),
  "hasContent": count(teachers) > 0 || count(sessions) > 0 || count(links) > 0 || defined(pinnedNote)
}`);

export const FAQS_QUERY = defineQuery(`*[_id == "faqs"][0]{
  _id,
  items[]{
    _key,
    question,
    answer
  },
  contactReasons[]{ _key, label }
}`);

export const HOME_PAGE_QUERY = defineQuery(`*[_id == "homePage"][0]{
  _id,
  _updatedAt,
  title,
  noticeText,
  noticeHref,
  noticeLabel,
  noticeUntil,
  bannerImage{ ${imageFields} }
}`);

export const QUICK_LINKS_QUERY = defineQuery(`*[_id == "quickLinks"][0]{
  cards[]{ _key, title, href, text }
}`);

export const IMPACT_AWARD_QUERY = defineQuery(`*[_id == "impactAward"][0]{
  _id,
  awardYear,
  dates{ trackingStart, trackingEnd, intent, touchpointOne, touchpointTwo, apply, awards },
  coordinator{ name, role, email, phone },
  tiers{
    bronze{ teens, youngAdults },
    silver{ teens, youngAdults },
    gold{ teens, youngAdults }
  },
  teachingHours[]{
    _key,
    activity,
    classesY4,
    classesY5,
    prepHours,
    presentingHours,
    attendedHours
  },
  communityIntro,
  communityProjects[]{ _key, project, participating, onTheTeam, leading },
  downloads[]{ _key, label, description, url }
}`);

export const PAGE_QUERY = defineQuery(`*[_type == "page" && slug.current == $slug][0]{
  _id,
  title,
  "slug": slug.current,
  description,
  "endsOn": coalesce(showUntil, event->date),
  "event": event->{ _id, title, date, time, location },
  body[]{
    ...,
    _type == "mediaImage" => { ..., asset->{ _id, url, metadata { lqip, dimensions { width, height } } } }
  }
}`);

export const PAGES_QUERY =
  defineQuery(`*[_type == "page" && defined(slug.current)] | order(title asc){
  _id,
  title,
  "slug": slug.current,
  menu,
  menuLabel,
  "endsOn": coalesce(showUntil, event->date)
}`);

export const PAGES_SEARCH_QUERY = defineQuery(`*[_type == "page" && defined(slug.current)]{
  _id,
  title,
  "slug": slug.current,
  description,
  "endsOn": coalesce(showUntil, event->date),
  body
}`);

export const PHOTO_ALBUM_QUERY = defineQuery(`*[_type == "photoAlbum" && slug.current == $slug][0]{
  _id,
  title,
  "slug": slug.current,
  schoolYear,
  "photos": photos[defined(asset)]{ _key, ${imageFields} }
}`);

export const PHOTO_ALBUMS_QUERY = defineQuery(`*[
  _type == "photoAlbum" && defined(slug.current) && count(photos[defined(asset)]) > 0
] | order(schoolYear desc, _createdAt desc){
  _id,
  title,
  "slug": slug.current,
  schoolYear,
  "photoCount": count(photos[defined(asset)]),
  "photoKeys": photos[defined(asset)]._key,
  "cover": photos[defined(asset)][0]{ _key, ${imageFields} }
}`);

export const PHOTO_GALLERY_QUERY = defineQuery(`*[_id == "photoGallery"][0]{
  _id,
  title,
  photos[]{
    _key,
    title,
    schoolYear,
    note,
    featured,
    pages,
    image{ ${imageFields} }
  }
}`);

export const POLICIES_QUERY = defineQuery(`*[_id == "policies"][0]{
  _id,
  intro,
  sections[]{
    _key,
    title,
    "slug": slug.current,
    intro,
    callToAction{
      text,
      label,
      href
    },
    items[]{
      _key,
      title,
      body
    }
  }
}`);

export const PRESIDENTS_MESSAGE_QUERY = defineQuery(`*[_id == "presidentsMessage"][0]{
  date,
  body,
  signedBy
}`);

export const TEACHING_FACULTY_QUERY = defineQuery(`{
  "classes": *[_type == "classPage" && (count(teachers) > 0 || count(assistants) > 0)] | order(sortOrder asc){
    _id,
    title,
    "slug": slug.current,
    group,
    teachers[]{ _key, name, email, phone, bio, photo{ ${imageFields} } },
    assistants[]{ _key, name, level }
  },
  "faculty": *[_id == "teachingFaculty"][0]{
    schoolYear,
    programs[]{
      _key,
      name,
      coordinators[]{ _key, name, email, phone },
      team[]{ _key, name, email, phone },
      assistants[]{ _key, name, level }
    }
  }
}`);

export const VOLUNTEER_ROSTER_QUERY = defineQuery(`*[_id == "volunteerRoster"][0]{
  _id,
  schoolYear,
  activities[]{
    _key,
    name,
    volunteers
  }
}`);

export const VOLUNTEERS_LIST_QUERY = defineQuery(`*[_id == "volunteersList"][0]{
  _id,
  teams[]{
    _key,
    name,
    description,
    members[]{
      _key,
      name,
      email,
      phone,
      bio,
      photo{ ${imageFields} }
    }
  }
}`);
