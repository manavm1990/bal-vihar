import { cn } from "@lib/utils";
import * as SelectPrimitive from "@radix-ui/react-select";
import { cva, type VariantProps } from "class-variance-authority";
import kebabCase from "lodash.kebabcase";
import type { ComponentProps, LabelHTMLAttributes, ReactNode } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import Button from "../button";
import { CheckIcon, ChevronDownIcon } from "../icons";
import { MutedP } from "../typography";

type FieldErrorVariant = NonNullable<VariantProps<typeof fieldErrorVariants>["variant"]>;

export const CONTROL_CLASS =
  "bg-background text-foreground outline-border placeholder:text-muted-foreground focus:outline-ring aria-invalid:outline-destructive aria-invalid:focus:outline-destructive block w-full rounded-md px-3.5 py-2 text-base outline-1 -outline-offset-1 focus:outline-2 focus:-outline-offset-2";

interface CheckboxProps {
  error?: string;
  id: string;
  label: string;
  registration: UseFormRegisterReturn;
  value?: string;
}

interface FieldErrorProps extends ComponentProps<"p"> {
  variant?: FieldErrorVariant;
}

interface FileFieldProps {
  label: string;
  name: string;
  accept: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  ref?: React.Ref<HTMLInputElement>;
  onBlur?: () => void;
  onChange?: (file: File | undefined) => void;
}

interface FormFieldProps extends Omit<ComponentProps<"input">, "id" | "type"> {
  label: string;
  name: string;
  error?: string;
  type?: "text" | "email" | "tel" | "date";
}

interface FormSubmitProps {
  label: string;
  pendingLabel: string;
  isPending: boolean;
  error?: string;
}

interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
}

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  id: string;
  label?: string;
  options: readonly SelectOption[];
  value: string;
  onValueChange: (value: string) => void;
  onBlur?: () => void;
  ref?: React.Ref<HTMLButtonElement>;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  className?: string;
}

interface TextAreaFieldProps extends Omit<ComponentProps<"textarea">, "id"> {
  label: string;
  name: string;
  error?: string;
}

/**
 * FieldError — Error text under a control (`field`, default; link it with `aria-describedby`) or a whole form (`form`, announced as an alert).
 *
 * @example
 * <FieldError id="email-error">Enter a valid email address.</FieldError>
 */
export function FieldError({ className, variant, ...props }: FieldErrorProps) {
  return (
    <p
      role={variant === "form" ? "alert" : undefined}
      className={cn(fieldErrorVariants({ variant }), className)}
      {...props}
    />
  );
}

/**
 * Labelled checkbox for React Hook Form's `register`. Pass `value` for multi-select arrays.
 *
 * @example
 * <Checkbox
 *   id="agreed"
 *   label="I agree to the terms above."
 *   registration={register("agreed")}
 *   error={errors.agreed?.message}
 * />
 */
export function Checkbox({ error, id, label, registration, value }: CheckboxProps) {
  return (
    <div className="space-y-1">
      <div className="flex items-start gap-3">
        <input
          id={id}
          type="checkbox"
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="accent-secondary mt-1 size-5 shrink-0"
          {...registration}
        />
        <label htmlFor={id} className="text-foreground text-base">
          {label}
        </label>
      </div>
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  );
}

/**
 * Labelled single-file input. Reports the chosen `File` (not a `FileList`), to match a Valibot
 * `file()` schema. In a React Hook Form form, use `FileController` instead.
 *
 * @example
 * <FileField label="Receipt" name="receipt" accept="image/jpeg,application/pdf" required onChange={setReceipt} />
 */
export function FileField({
  label,
  name,
  accept,
  hint,
  error,
  required,
  className,
  ref,
  onBlur,
  onChange,
}: FileFieldProps) {
  const id = kebabCase(name);
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ");

  return (
    <div className={cn("space-y-1", className)}>
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      <input
        id={id}
        name={name}
        type="file"
        accept={accept}
        ref={ref}
        onBlur={onBlur}
        onChange={(event) => {
          onChange?.(event.target.files?.[0]);
        }}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className={cn(
          CONTROL_CLASS,
          "file:bg-secondary file:text-secondary-foreground file:mr-4 file:cursor-pointer file:rounded-md file:border-0 file:px-3 file:py-1.5 file:text-sm file:font-medium",
        )}
      />
      {hint && <MutedP id={hintId}>{hint}</MutedP>}
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}

/**
 * Labelled text input. Takes native input props and forwards `ref`, so it can be spread directly
 * from React Hook Form's `register`. For longer text, use `TextAreaField`.
 *
 * @example
 * <FormField label="Email" type="email" required {...register("email")} error={errors.email?.message} />
 */
export function FormField({
  label,
  name,
  error,
  required,
  className,
  type = "text",
  ...props
}: FormFieldProps) {
  const id = kebabCase(name);

  return (
    <FieldLayout id={id} label={label} required={required} error={error} className={className}>
      <input
        id={id}
        name={name}
        type={type}
        className={CONTROL_CLASS}
        {...getControlAriaProps({ id, error, required })}
        {...props}
      />
    </FieldLayout>
  );
}

/**
 * Submit button that swaps its label while pending, with the form-level error announced below.
 *
 * @example
 * <FormSubmit label="Send message" pendingLabel="Sending…" isPending={isPending} error={errorMessage} />
 */
export function FormSubmit({ label, pendingLabel, isPending, error }: FormSubmitProps) {
  return (
    <div className="space-y-3">
      <Button type="submit" size="lg" disabled={isPending} className="w-full sm:w-auto">
        {isPending ? pendingLabel : label}
      </Button>
      {error && <FieldError variant="form">{error}</FieldError>}
    </div>
  );
}

/**
 * Form control label with an optional, screen-reader-hidden required marker.
 *
 * @example
 * <Label htmlFor="search-query" required>Search</Label>
 */
export function Label({ htmlFor, required, children, ...props }: LabelProps) {
  return (
    <label htmlFor={htmlFor} className="text-foreground block text-sm/6 font-semibold" {...props}>
      {children}
      {required && (
        <span aria-hidden="true" className="text-destructive">
          {" "}
          *
        </span>
      )}
    </label>
  );
}

/**
 * Labelled dropdown built on Radix Select, so the list matches the site and animates in and out.
 * It is controlled: in a React Hook Form form, use `SelectController` instead. Options cannot have
 * an empty value; show a prompt with `placeholder` and start the field at `""`.
 *
 * @example
 * <Select id="category" label="Category" options={categoryOptions} value={category} onValueChange={setCategory} />
 */
export function Select({
  id,
  label,
  options,
  value,
  onValueChange,
  onBlur,
  ref,
  placeholder,
  required,
  disabled,
  error,
  className,
}: SelectProps) {
  const errorId = `${id}-error`;

  return (
    <div className="space-y-1">
      {label && (
        <Label htmlFor={id} required={required}>
          {label}
        </Label>
      )}
      <SelectPrimitive.Root
        value={value}
        onValueChange={onValueChange}
        required={required}
        disabled={disabled}
      >
        <SelectPrimitive.Trigger
          id={id}
          ref={ref}
          onBlur={onBlur}
          aria-invalid={error ? true : undefined}
          aria-required={required ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            CONTROL_CLASS,
            "group data-[placeholder]:text-muted-foreground flex cursor-pointer items-center justify-between gap-3 text-left disabled:cursor-not-allowed disabled:opacity-50",
            className,
          )}
        >
          <SelectPrimitive.Value placeholder={placeholder} />
          <SelectPrimitive.Icon className="text-foreground flex shrink-0 transition-transform duration-200 group-data-[state=open]:rotate-180 motion-reduce:transition-none">
            <ChevronDownIcon />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={6}
            className="bg-background text-foreground border-border data-[state=open]:animate-scale-in data-[state=closed]:animate-scale-out z-50 max-h-(--radix-select-content-available-height) w-(--radix-select-trigger-width) origin-(--radix-select-content-transform-origin) overflow-hidden rounded-md border shadow-md motion-reduce:animate-none"
          >
            <SelectPrimitive.ScrollUpButton className="flex h-6 items-center justify-center">
              <ChevronDownIcon className="rotate-180" />
            </SelectPrimitive.ScrollUpButton>
            <SelectPrimitive.Viewport className="p-1">
              {options.map((option) => (
                <SelectItem key={option.value} option={option} />
              ))}
            </SelectPrimitive.Viewport>
            <SelectPrimitive.ScrollDownButton className="flex h-6 items-center justify-center">
              <ChevronDownIcon />
            </SelectPrimitive.ScrollDownButton>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}

/**
 * Labelled multi-line text box. Takes native textarea props and forwards `ref`, so it can be spread
 * directly from React Hook Form's `register`.
 *
 * @example
 * <TextAreaField label="Message" rows={5} required {...register("message")} error={errors.message?.message} />
 */
export function TextAreaField({
  label,
  name,
  error,
  required,
  className,
  rows = 4,
  ...props
}: TextAreaFieldProps) {
  const id = kebabCase(name);

  return (
    <FieldLayout id={id} label={label} required={required} error={error} className={className}>
      <textarea
        id={id}
        name={name}
        rows={rows}
        className={CONTROL_CLASS}
        {...getControlAriaProps({ id, error, required })}
        {...props}
      />
    </FieldLayout>
  );
}

const fieldErrorVariants = cva("text-destructive text-sm", {
  variants: {
    variant: {
      field: "mt-1",
      form: "font-medium",
    },
  },
  defaultVariants: {
    variant: "field",
  },
});

interface FieldLayoutProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  className?: string;
  children: ReactNode;
}

function FieldLayout({ id, label, required, error, className, children }: FieldLayoutProps) {
  return (
    <div className={cn("space-y-1", className)}>
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      {children}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  );
}

function SelectItem({ option }: { option: SelectOption }) {
  return (
    <SelectPrimitive.Item
      value={option.value}
      className="data-[highlighted]:bg-primary-50 data-[state=checked]:font-semibold relative flex cursor-pointer items-center rounded-sm py-2 pr-10 pl-3 text-base outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
    >
      <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute right-3 flex items-center">
        <CheckIcon />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

const getControlAriaProps = ({
  id,
  error,
  required,
}: Pick<FieldLayoutProps, "id" | "error" | "required">) =>
  ({
    "aria-invalid": error ? true : undefined,
    "aria-required": required ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
  }) as const;
