import { createUploadFormData, parseUploadFields } from "@lib/form";
import type { AwardApplicationInputs } from "./form.client.types";

const documentKeys = ["trackingLog", "signOffProof", "outsideProof"] as const;

export function createAwardFormData(inputs: AwardApplicationInputs) {
  const formData = createUploadFormData(inputs);

  for (const key of documentKeys) {
    const document = inputs[key];
    if (document) formData.set(key, document);
  }

  return formData;
}

export function parseAwardFormData(formData: FormData): unknown {
  const fields = parseUploadFields(formData);

  if (typeof fields !== "object" || fields === null) return fields;

  return {
    ...fields,
    ...Object.fromEntries(documentKeys.map((key) => [key, formData.get(key) ?? undefined])),
  } as const;
}
