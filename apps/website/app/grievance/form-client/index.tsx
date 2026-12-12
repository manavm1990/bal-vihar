"use client";

import ActionForm from "@components/ui/form";
import { SelectController } from "@components/ui/form/controllers";
import { FormField } from "@components/ui/form/fields";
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
      <SelectController
        control={control}
        name="association"
        label="Your association with Bal Vihar"
        required
        placeholder="Select one…"
        options={associationOptions}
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
