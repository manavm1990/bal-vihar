import { BaseFormSchema } from "@lib/form";
import * as v from "valibot";

export const colorOptions = ["Black & White", "Color"] as const;
export const customPaperSize = "Custom paper size";
export const paperLayouts = ["Portrait", "Landscape"] as const;
export const paperSizes = [
  "Letter (8.5 x 11)",
  "Legal (8.5 x 14)",
  "Ledger (11 x 17)",
  customPaperSize,
] as const;
export const printFileTypes = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "image/jpeg",
  "image/png",
] as const;
export const printOptions = ["Two-sided printing", "Stapled", "Booklet format"] as const;
export const requesterRoles = ["Teacher", "Admin Staff"] as const;

const CountSchema = (message: string) =>
  v.pipe(v.string(), v.trim(), v.regex(/^[1-9]\d{0,3}$/, message));

const getToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Chicago" });

export const PrintRequestSchema = v.pipe(
  v.object({
    color: v.picklist(colorOptions, "Please choose color or black & white."),
    comments: v.optional(
      v.pipe(
        v.string(),
        v.trim(),
        v.maxLength(500, "Please keep the comments under 500 characters."),
      ),
      "",
    ),
    copies: CountSchema("Please enter a whole number of copies, from 1 to 9999."),
    customPaperSize: v.optional(
      v.pipe(
        v.string(),
        v.trim(),
        v.maxLength(255, "Please keep the paper size under 255 characters."),
      ),
      "",
    ),
    dueDate: v.pipe(
      v.string(),
      v.nonEmpty("Please enter the date the print job is due."),
      v.isoDate("Please enter a valid date."),
      v.check((input) => input >= getToday(), "The due date cannot be in the past."),
    ),
    email: BaseFormSchema.entries.email,
    file: v.pipe(
      v.file("Please attach the file to be printed."),
      v.mimeType(printFileTypes, "The file must be a PDF, Word, PowerPoint, JPG or PNG file."),
      v.maxSize(3.5 * 1024 * 1024, "This file is too large. It must be under 3.5 MB."),
    ),
    layout: v.picklist(paperLayouts, "Please choose a paper layout."),
    name: v.pipe(v.string(), v.trim(), v.nonEmpty("Please enter your full name.")),
    options: v.optional(v.array(v.picklist(printOptions)), []),
    pages: CountSchema("Please enter a whole number of pages, from 1 to 9999."),
    paperSize: v.picklist(paperSizes, "Please choose a paper size."),
    role: v.picklist(requesterRoles, "Please choose your role."),
    website: v.optional(v.string(), ""),
  }),
  v.forward(
    v.check(
      (input) => input.paperSize !== customPaperSize || input.customPaperSize !== "",
      "Please enter the custom paper size.",
    ),
    ["customPaperSize"],
  ),
);

export type PrintRequestInputs = v.InferInput<typeof PrintRequestSchema>;
export type PrintRequestOutput = v.InferOutput<typeof PrintRequestSchema>;
