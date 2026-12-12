import useActionForm from "@lib/hooks/use-action-form";
import { submitDisclaimer } from "./actions";
import { DisclaimerFormSchema } from "./form.client.types";

const defaultValues = {
  address: "",
  agreed: false,
  childrenNames: "",
  parentGuardianName: "",
  parentsName: "",
  phone: "",
  signedDate: "",
} as const;

export default function useDisclaimer() {
  return useActionForm({
    schema: DisclaimerFormSchema,
    defaultValues: defaultValues,
    action: submitDisclaimer,
  });
}
