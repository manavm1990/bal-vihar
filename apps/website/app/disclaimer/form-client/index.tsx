"use client";

import ActionForm from "@components/ui/form";
import { Checkbox, FormField } from "@components/ui/form/fields";
import { MutedP } from "@components/ui/typography";
import useDisclaimer from "./use-disclaimer";

export default function DisclaimerForm() {
  const { register, errors, formProps } = useDisclaimer();

  return (
    <ActionForm
      {...formProps}
      legend="Disclaimer form"
      submitLabel="Submit disclaimer"
      successTitle="Disclaimer submitted"
    >
      <FormField
        label="Parent(s) name"
        autoComplete="name"
        required
        className="sm:col-span-2"
        {...register("parentsName")}
        error={errors.parentsName?.message}
      />

      <FormField
        label="Full address"
        isTextArea
        rows={3}
        required
        className="sm:col-span-2"
        {...register("address")}
        error={errors.address?.message}
      />

      <FormField
        label="Phone number"
        type="tel"
        autoComplete="tel"
        required
        {...register("phone")}
        error={errors.phone?.message}
      />

      <FormField
        label="Date"
        type="date"
        required
        {...register("signedDate")}
        error={errors.signedDate?.message}
      />

      <FormField
        label="Child(ren) name"
        isTextArea
        rows={3}
        required
        className="sm:col-span-2"
        {...register("childrenNames")}
        error={errors.childrenNames?.message}
      />

      <MutedP className="max-w-prose sm:col-span-2">
        Parents are held responsible for the safety of participants and will promote safety of
        others too.
      </MutedP>

      <FormField
        label="Print parent/guardian name"
        autoComplete="name"
        required
        className="sm:col-span-2"
        {...register("parentGuardianName")}
        error={errors.parentGuardianName?.message}
      />
      <div className="sm:col-span-2">
        <Checkbox
          id="agreed"
          label="I/we have read and agree to the disclaimer above."
          registration={register("agreed")}
          error={errors.agreed?.message}
        />
      </div>
    </ActionForm>
  );
}
