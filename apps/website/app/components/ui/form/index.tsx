"use client";

import { cn } from "@lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentPropsWithoutRef } from "react";
import { FormSubmit } from "./fields";
import FormSuccess from "./success";

const formVariants = cva("", {
  variants: {
    variant: {
      columns: "space-y-8",
      grid: "space-y-6",
      sections: "space-y-8",
    },
  },
  defaultVariants: { variant: "grid" },
});
const fieldsetVariants = cva("min-w-0", {
  variants: {
    variant: {
      columns: "space-y-10 lg:grid lg:grid-cols-2 lg:gap-x-16 lg:space-y-0",
      grid: "grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2",
      sections: "space-y-10",
    },
  },
  defaultVariants: { variant: "grid" },
});

interface ActionFormProps
  extends ComponentPropsWithoutRef<"form">,
    VariantProps<typeof fieldsetVariants> {
  legend: string;
  submitLabel: string;
  pendingLabel?: string;
  successTitle: string;
  isPending: boolean;
  successMessage?: string;
  errorMessage?: string;
}

/**
 * Form shell for `useActionForm`: disables its fields while pending, shows the submit button and
 * any form-level error, and replaces itself with the success message once submitted.
 *
 * @example
 * <ActionForm {...formProps} legend="Contact us" submitLabel="Send message" successTitle="Thank you!">
 *   <FormField label="Email" type="email" required {...register("email")} error={errors.email?.message} />
 * </ActionForm>
 */
export default function ActionForm({
  legend,
  submitLabel,
  pendingLabel = "Submitting…",
  successTitle,
  isPending,
  successMessage,
  errorMessage,
  variant,
  className,
  children,
  ...props
}: ActionFormProps) {
  return successMessage ? (
    <FormSuccess title={successTitle} message={successMessage} />
  ) : (
    <form
      noValidate
      aria-busy={isPending}
      className={cn(formVariants({ variant }), className)}
      {...props}
    >
      <fieldset disabled={isPending} className={fieldsetVariants({ variant })}>
        <legend className="sr-only">{legend}</legend>
        {children}
      </fieldset>
      <FormSubmit
        label={submitLabel}
        pendingLabel={pendingLabel}
        isPending={isPending}
        error={errorMessage}
      />
    </form>
  );
}
