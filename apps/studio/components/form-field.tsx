import { Text } from "@sanity/ui";
import type { FieldProps } from "sanity";

/** Renders every field's plain-text description at body size so volunteers can read the help. */
export default function FormField(props: FieldProps) {
  const { description } = props;

  return props.renderDefault(
    typeof description !== "string" || description === ""
      ? props
      : {
          ...props,
          // `FieldProps` types `description` as a string, but Sanity renders it with `FormFieldHeaderText`, which takes any ReactNode.
          description: (<Text size={2}>{description}</Text>) as unknown as string,
        },
  );
}
