import { BaseFormSchema, createRequiredText, PhoneSchema } from "@lib/form";
import * as v from "valibot";

const ContactFieldsSchema = v.object({
  firstName: createRequiredText("Please enter your first name."),
  lastName: createRequiredText("Please enter your last name."),
  phone: PhoneSchema,
  reason: createRequiredText("Please choose what you would like to do."),
});

export const ContactFormSchema = v.object({
  ...BaseFormSchema.entries,
  ...ContactFieldsSchema.entries,
});

export type ContactFormInputs = v.InferInput<typeof ContactFormSchema>;
