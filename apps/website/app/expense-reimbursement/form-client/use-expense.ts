import useActionForm from "@lib/hooks/use-action-form";
import { submitExpense } from "./actions";
import { createExpenseFormData } from "./data";
import { type ExpenseFormInputs, ExpenseFormSchema } from "./form.client.types";

export const emptyExpense = {
  date: "",
  description: "",
  category: "",
  amount: "",
  comments: "",
};
const defaultValues: ExpenseFormInputs = {
  name: "",
  email: "",
  phone: "",
  address: "",
  cityStateZip: "",
  items: [emptyExpense],
} as const;

export default function useExpense() {
  return useActionForm({
    schema: ExpenseFormSchema,
    defaultValues: defaultValues,
    action: (values) => submitExpense(createExpenseFormData(values)),
  });
}
