import { P, TextLink } from "@components/ui/typography";
import type { DirectoryPerson } from "@lib/sanity/directory";

interface PersonContactProps {
  person: Pick<DirectoryPerson, "email" | "name" | "phone"> & { isBackup?: boolean };
}

export default function PersonContact({ person }: PersonContactProps) {
  return (
    <div className="min-w-0 space-y-0.5">
      <P className="font-semibold">
        {person.name}
        {person.isBackup && (
          <span className="bg-muted text-muted-foreground ml-2 rounded px-2 py-0.5 text-xs font-normal">
            Backup
          </span>
        )}
      </P>
      {person.email && (
        <TextLink
          className="block w-fit max-w-full text-sm break-all"
          href={`mailto:${person.email}`}
        >
          {person.email}
        </TextLink>
      )}
      {person.phone && (
        <TextLink className="block w-fit text-sm" href={`tel:${getDialableNumber(person.phone)}`}>
          {person.phone}
        </TextLink>
      )}
    </div>
  );
}

const getDialableNumber = (phone: string) => phone.replace(/[ ()-]/g, "");
