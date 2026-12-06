import useActionForm from "@lib/hooks/use-action-form";
import { otherContactReason } from "@lib/sanity/contact-reasons";
import { sendEmail } from "./actions";
import { ContactFormSchema } from "./types";

export default function useContact() {
  return useActionForm({
    schema: ContactFormSchema,
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      reason: otherContactReason.value,
      message: "",
    },
    action: sendEmail,
  });
}
