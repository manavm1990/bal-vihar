import { P, TextLink } from "@components/ui/typography";
import type { DirectoryPerson } from "@lib/sanity/directory";
import type { SanityImageValue } from "@lib/sanity/image";
import { createPhoneHref } from "@lib/utils";
import SanityImage from "./sanity-image";

interface PersonContactProps {
  person: Pick<DirectoryPerson, "email" | "name" | "phone"> & {
    bio?: string | null;
    photo?: SanityImageValue | null;
  };
}

export default function PersonContact({ person }: PersonContactProps) {
  return (
    <div className="flex min-w-0 items-start gap-4">
      {person.photo && (
        <SanityImage
          value={person.photo}
          fallbackAlt={`Photo of ${person.name}`}
          width={160}
          height={160}
          sizes="80px"
          className="size-20 shrink-0 rounded-full object-cover"
        />
      )}
      <div className="min-w-0 space-y-0.5">
        <P className="font-semibold">{person.name}</P>
        {person.email && (
          <TextLink
            className="block w-fit max-w-full text-sm break-all"
            href={`mailto:${person.email}`}
          >
            {person.email}
          </TextLink>
        )}
        {person.phone && (
          <TextLink className="block w-fit text-sm" href={createPhoneHref(person.phone)}>
            {person.phone}
          </TextLink>
        )}
        {person.bio && (
          <P className="wrap-break-word pt-1 text-sm whitespace-pre-line">{person.bio}</P>
        )}
      </div>
    </div>
  );
}
