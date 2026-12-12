"use client";

import ActionForm from "@components/ui/form";
import { FormField, Select } from "@components/ui/form/fields";
import type { ContactReasonView } from "@lib/sanity/contact-reasons";
import { Controller } from "react-hook-form";
import useContact from "./use-contact";

export default function ContactForm({ reasons }: { reasons: ContactReasonView[] }) {
  const { register, control, errors, formProps } = useContact();

  return (
    <ActionForm
      {...formProps}
      legend="Contact us"
      submitLabel="Send message"
      pendingLabel="Sending…"
      successTitle="Thank you!"
    >
      <FormField
        label="First name"
        autoComplete="given-name"
        required
        {...register("firstName")}
        error={errors.firstName?.message}
      />

      <FormField
        label="Last name"
        autoComplete="family-name"
        required
        {...register("lastName")}
        error={errors.lastName?.message}
      />

      <FormField
        label="Email"
        type="email"
        autoComplete="email"
        required
        {...register("email")}
        error={errors.email?.message}
      />

      <FormField
        label="Phone number"
        type="tel"
        autoComplete="tel"
        required
        {...register("phone")}
        error={errors.phone?.message}
      />

      <div className="sm:col-span-2">
        <Controller
          control={control}
          name="reason"
          render={({ field, fieldState }) => (
            <Select
              id="reason"
              label="I want to"
              options={reasons}
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              ref={field.ref}
              error={fieldState.error?.message}
            />
          )}
        />
      </div>

      <FormField
        label="Message"
        isTextArea
        rows={4}
        required
        className="sm:col-span-2"
        {...register("message")}
        error={errors.message?.message}
      />
    </ActionForm>
  );
}
