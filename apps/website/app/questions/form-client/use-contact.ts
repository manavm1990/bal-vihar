import useActionForm from "@lib/hooks/use-action-form";
import { OTHER_CONTACT_REASON } from "@lib/sanity/contact-reasons";
import { sendEmail } from "./actions";
import { ContactFormSchema } from "./form.client.types";

export default function useContact() {
  return useActionForm({
    schema: ContactFormSchema,
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      reason: OTHER_CONTACT_REASON.value,
      message: "",
    },
    action: sendEmail,
  });
}
