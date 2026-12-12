"use client";

import kebabCase from "lodash.kebabcase";
import type { ComponentProps } from "react";
import {
  type Control,
  type FieldPathByValue,
  type FieldValues,
  useController,
} from "react-hook-form";
import { FileField, Select } from "./fields";

interface FileControllerProps<
  Values extends FieldValues,
  Name extends FieldPathByValue<Values, File | undefined>,
  Parsed,
> extends Omit<ComponentProps<typeof FileField>, "error" | "name" | "onBlur" | "onChange" | "ref"> {
  control: Control<Values, unknown, Parsed>;
  name: Name;
}

interface SelectControllerProps<
  Values extends FieldValues,
  Name extends FieldPathByValue<Values, string | undefined>,
  Parsed,
> extends Omit<
    ComponentProps<typeof Select>,
    "error" | "id" | "onBlur" | "onValueChange" | "ref" | "value"
  > {
  control: Control<Values, unknown, Parsed>;
  name: Name;
}

/**
 * `FileField` connected to React Hook Form. `name` must be a file field of the form.
 *
 * @example
 * <FileController control={control} name="trackingLog" label="Tracking log" accept="application/pdf" required />
 */
export function FileController<
  Values extends FieldValues,
  Name extends FieldPathByValue<Values, File | undefined>,
  Parsed,
>({ control, name, ...props }: FileControllerProps<Values, Name, Parsed>) {
  const { field, fieldState } = useController({ control, name });

  return (
    <FileField
      {...props}
      name={field.name}
      ref={field.ref}
      onBlur={field.onBlur}
      onChange={field.onChange}
      error={fieldState.error?.message}
    />
  );
}

/**
 * `Select` connected to React Hook Form. `name` must be a text field of the form; its kebab-case
 * form is the control's `id`.
 *
 * @example
 * <SelectController control={control} name="category" label="Category" placeholder="Select a category…" options={categoryOptions} />
 */
export function SelectController<
  Values extends FieldValues,
  Name extends FieldPathByValue<Values, string | undefined>,
  Parsed,
>({ control, name, ...props }: SelectControllerProps<Values, Name, Parsed>) {
  const { field, fieldState } = useController({ control, name });

  return (
    <Select
      {...props}
      id={kebabCase(name)}
      value={typeof field.value === "string" ? field.value : ""}
      onValueChange={field.onChange}
      onBlur={field.onBlur}
      ref={field.ref}
      error={fieldState.error?.message}
    />
  );
}
