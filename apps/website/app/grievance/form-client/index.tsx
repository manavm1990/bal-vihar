"use client";

import ActionForm from "@components/ui/form";
import { FormField, Select } from "@components/ui/form/fields";
import { Controller } from "react-hook-form";
import { GRIEVANCE_ASSOCIATIONS } from "./form.client.types";
import useGrievance from "./use-grievance";

const associationOptions = GRIEVANCE_ASSOCIATIONS.map((association) => ({
  value: association,
  label: association,
}));

export default function GrievanceForm() {
  const { register, control, errors, formProps } = useGrievance();

  return (
    <ActionForm
      {...formProps}
      legend="Grievance form"
      submitLabel="Submit grievance"
      successTitle="Grievance submitted"
    >
      <FormField
        label="Your full name"
        autoComplete="name"
        required
        {...register("fullName")}
        error={errors.fullName?.message}
      />
      <FormField
        label="Email address"
        type="email"
        autoComplete="email"
        required
        {...register("email")}
        error={errors.email?.message}
      />
      <Controller
        control={control}
        name="association"
        render={({ field, fieldState }) => (
          <Select
            id="association"
            label="Your association with Bal Vihar"
            required
            placeholder="Select one…"
            options={associationOptions}
            value={field.value}
            onValueChange={field.onChange}
            onBlur={field.onBlur}
            ref={field.ref}
            error={fieldState.error?.message}
          />
        )}
      />
      <FormField
        label="Grievance against"
        placeholder="Full name of person"
        required
        {...register("grievanceAgainst")}
        error={errors.grievanceAgainst?.message}
      />
      <FormField
        label="Nature of grievance"
        isTextArea
        rows={5}
        required
        className="sm:col-span-2"
        {...register("message")}
        error={errors.message?.message}
      />
    </ActionForm>
  );
}
