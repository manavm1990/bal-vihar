import { createUploadFormData, parseUploadFields } from "@lib/form";
import type { ExpenseFormInputs } from "./form.client.types";

export function createExpenseFormData({ items, ...claimant }: ExpenseFormInputs): FormData {
  const itemsWithoutReceipts = items.map(({ receipt: _receipt, ...item }) => item);
  const formData = createUploadFormData({ ...claimant, items: itemsWithoutReceipts });

  items.forEach(({ receipt }, index) => {
    if (receipt) formData.set(getReceiptKey(index), receipt);
  });

  return formData;
}

const getReceiptKey = (index: number) => `receipt-${index}`;

export function parseExpenseFormData(formData: FormData): unknown {
  const fields = parseUploadFields(formData);

  if (typeof fields !== "object" || fields === null || !("items" in fields)) return fields;
  if (!Array.isArray(fields.items)) return fields;

  return {
    ...fields,
    items: fields.items.map((item: unknown, index: number) =>
      typeof item === "object" && item !== null
        ? { ...item, receipt: formData.get(getReceiptKey(index)) ?? undefined }
        : item,
    ),
  } as const;
}
