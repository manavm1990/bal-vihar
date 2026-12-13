import type { FacultyAssistant } from "@lib/sanity/teaching-faculty";
import { Eyebrow, Ul } from "./ui/typography";

interface AssistantListProps {
  assistants: FacultyAssistant[];
}

export default function AssistantList({ assistants }: AssistantListProps) {
  return assistants.length === 0 ? null : (
    <div className="bg-gray-50 max-w-sm space-y-1 rounded-md p-3">
      <Eyebrow variant="primary">Youth assistants</Eyebrow>
      <Ul variant="unstyled" className="space-y-0.5 text-sm">
        {assistants.map((assistant) => (
          <li key={assistant.key} className="flex items-center gap-2">
            <span>{assistant.name}</span>
            <span className="bg-navy-100 text-navy-900 rounded px-1.5 text-xs">
              {assistant.level}
            </span>
          </li>
        ))}
      </Ul>
    </div>
  );
}
