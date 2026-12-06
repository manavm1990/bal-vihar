import useActionForm from "@lib/hooks/use-action-form";
import { type DefaultValues, useWatch } from "react-hook-form";
import { submitPrintRequest } from "./actions";
import { createPrintRequestFormData } from "./data";
import {
  customPaperSize,
  type PrintRequestInputs,
  type PrintRequestOutput,
  PrintRequestSchema,
} from "./types";

const defaultValues: DefaultValues<PrintRequestInputs> = {
  name: "",
  email: "",
  dueDate: "",
  copies: "",
  pages: "",
  customPaperSize: "",
  options: [],
  comments: "",
  website: "",
} as const;

export default function usePrintRequest() {
  const form = useActionForm<PrintRequestInputs, PrintRequestOutput>({
    schema: PrintRequestSchema,
    defaultValues: defaultValues,
    action: (values) => submitPrintRequest(createPrintRequestFormData(values)),
  });
  const paperSize = useWatch({ control: form.control, name: "paperSize" });

  return { ...form, isCustomSize: paperSize === customPaperSize } as const;
}
