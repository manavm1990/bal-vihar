import useActionForm from "@lib/hooks/use-action-form";
import { submitVolunteerApplication } from "./actions";
import { VolunteerApplicationSchema } from "./form.client.types";

const defaultValues = {
  name: "",
  email: "",
  phone: "",
  interest: "",
  comments: "",
} as const;

export default function useVolunteerApplication() {
  return useActionForm({
    schema: VolunteerApplicationSchema,
    defaultValues: defaultValues,
    action: submitVolunteerApplication,
  });
}
