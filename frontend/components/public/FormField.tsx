import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";

const inputClass =
  "mt-1 w-full rounded-sm border border-pdn-border bg-pdn-paper px-3 py-2.5 text-pdn-ink placeholder:text-pdn-ink-muted/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pdn-focus disabled:opacity-60";

export function FieldLabel({
  htmlFor,
  children,
  required,
}: {
  htmlFor: string;
  children: ReactNode;
  required?: boolean;
}) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-medium text-pdn-ink">
      {children}
      {required ? (
        <span className="text-pdn-vermilion" aria-hidden>
          {" "}
          *
        </span>
      ) : null}
    </label>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 text-sm text-pdn-vermilion" role="alert">
      {message}
    </p>
  );
}

export function FieldInput({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(inputClass, className)} {...props} />;
}

export function FieldTextarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(inputClass, "min-h-28 resize-y", className)} {...props} />;
}

export function FieldSelect({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(inputClass, className)} {...props}>
      {children}
    </select>
  );
}

/** Honeypot — hidden from sighted users and assistive tech; bots often fill it. */
export function HoneypotField({
  inputProps,
}: {
  inputProps: InputHTMLAttributes<HTMLInputElement>;
}) {
  return (
    <div className="absolute -left-[10000px] h-0 w-0 overflow-hidden" aria-hidden="true">
      <label htmlFor={inputProps.id}>Website</label>
      <input tabIndex={-1} autoComplete="off" {...inputProps} />
    </div>
  );
}

export function ErrorSummary({
  id,
  errors,
}: {
  id: string;
  errors: { id: string; label: string; message: string }[];
}) {
  if (!errors.length) return null;
  return (
    <div
      id={id}
      role="alert"
      tabIndex={-1}
      className="rounded-sm border border-pdn-vermilion/40 bg-pdn-paper px-4 py-3 text-sm text-pdn-vermilion"
    >
      <p className="font-medium">Please fix the following:</p>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {errors.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} className="underline underline-offset-2">
              {item.label}: {item.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
