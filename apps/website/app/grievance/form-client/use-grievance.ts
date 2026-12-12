import useActionForm from "@lib/hooks/use-action-form";
import { submitGrievance } from "./actions";
import { GrievanceFormSchema } from "./form.client.types";

const defaultValues = {
  fullName: "",
  email: "",
  association: "",
  grievanceAgainst: "",
  message: "",
} as const;

export default function useGrievance() {
  return useActionForm({
    schema: GrievanceFormSchema,
    defaultValues: defaultValues,
    action: submitGrievance,
  });
}
