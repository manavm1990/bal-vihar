import type { FacultyClass } from "@lib/sanity/teaching-faculty";
import PersonContact from "./person-contact";
import { Ul } from "./ui/typography";

interface TeacherListProps {
  teachers: FacultyClass["teachers"];
}

export default function TeacherList({ teachers }: TeacherListProps) {
  return (
    <Ul variant="unstyled" className="grid gap-x-8 gap-y-6 md:grid-cols-2">
      {teachers.map((teacher) => (
        <li key={teacher.id} className="min-w-0">
          <PersonContact person={teacher} />
        </li>
      ))}
    </Ul>
  );
}
