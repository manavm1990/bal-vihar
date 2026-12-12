"use server";

import { createFormAction } from "@lib/form";
import { getContactReasons } from "@lib/sanity/contact-reasons";
import { fetchSanityOrNull } from "@lib/sanity/fetch";
import { FAQS_QUERY } from "@lib/sanity/queries";
import { type ContactFormInputs, ContactFormSchema } from "./form.client.types";

const submitMessage = createFormAction({
  schema: ContactFormSchema,
  parse: (input: ContactFormInputs) => input,
  getSuccessMessage: "Your message has been sent. We will get back to you as soon as we can.",
});

export async function sendEmail(input: ContactFormInputs) {
  const result = await fetchSanityOrNull(FAQS_QUERY, "the contact form choices");
  const isKnownReason = getContactReasons(result?.data).some(
    (reason) => reason.value === input.reason,
  );

  return !isKnownReason
    ? ({
        success: false,
        message: "Please choose what you would like to do and try again.",
      } as const)
    : submitMessage(input);
}
