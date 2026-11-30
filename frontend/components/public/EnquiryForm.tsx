"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import apiClient from "@/lib/api";
import { ensureCsrf } from "@/lib/csrf";
import { applyApiFormErrors } from "@/lib/form-errors";
import { PublicButton } from "@/components/public/PublicButton";
import {
  ErrorSummary,
  FieldError,
  FieldLabel,
  FieldInput,
  FieldSelect,
  FieldTextarea,
  HoneypotField,
} from "@/components/public/FormField";

const enquirySchema = z.object({
  intent: z.enum(["enquiry", "demo"]),
  student_name: z.string().trim().min(1, "Student name is required").max(255),
  parent_name: z.string().trim().max(255).optional().or(z.literal("")),
  email: z
    .string()
    .trim()
    .email("Enter a valid email")
    .optional()
    .or(z.literal("")),
  phone: z
    .string()
    .trim()
    .min(8, "Phone number is required")
    .max(50, "Phone number is too long"),
  course_interest: z.string().trim().max(255).optional().or(z.literal("")),
  preferred_time: z.string().trim().max(255).optional().or(z.literal("")),
  message: z.string().trim().max(5000).optional().or(z.literal("")),
  website: z.string(),
  privacy_consent: z.boolean().refine((value) => value === true, {
    message: "You must agree to the Privacy Policy to continue",
  }),
});

type EnquiryValues = z.infer<typeof enquirySchema>;

type EnquiryFormProps = {
  courseOptions?: { value: string; label: string }[];
  defaultIntent?: "enquiry" | "demo";
  defaultCourse?: string;
};

export function EnquiryForm({
  courseOptions = [],
  defaultIntent = "enquiry",
  defaultCourse = "",
}: EnquiryFormProps) {
  const formId = useId();
  const summaryId = `${formId}-summary`;
  const summaryRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setError,
    clearErrors,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      intent: defaultIntent,
      student_name: "",
      parent_name: "",
      email: "",
      phone: "",
      course_interest: defaultCourse,
      preferred_time: "",
      message: "",
      website: "",
      privacy_consent: false,
    },
  });

  const intent = useWatch({ control, name: "intent" });

  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      summaryRef.current?.focus();
    }
  }, [errors]);

  useEffect(() => {
    if (done) successRef.current?.focus();
  }, [done]);

  const summaryItems = useMemo(() => {
    const labels: Record<string, string> = {
      intent: "Request type",
      student_name: "Student name",
      parent_name: "Parent / guardian name",
      email: "Email",
      phone: "Phone",
      course_interest: "Course interest",
      preferred_time: "Preferred time",
      message: "Message",
      privacy_consent: "Privacy consent",
      root: "Form",
    };
    return Object.entries(errors)
      .filter(([, err]) => Boolean(err?.message))
      .map(([key, err]) => ({
        id: key === "root" ? summaryId : `${formId}-${key}`,
        label: labels[key] || key,
        message: String(err?.message),
      }));
  }, [errors, formId, summaryId]);

  const onSubmit = handleSubmit(async (values) => {
    clearErrors();
    const messageParts: string[] = [];
    if (values.intent === "demo") {
      messageParts.push("Request type: Demo class booking");
      if (values.preferred_time) {
        messageParts.push(`Preferred time: ${values.preferred_time}`);
      }
    }
    if (values.message) messageParts.push(values.message);

    try {
      await ensureCsrf();
      await apiClient.post("/v1/communications/enquiries/", {
        student_name: values.student_name,
        parent_name: values.parent_name || "",
        email: values.email || "",
        phone: values.phone,
        course_interest: values.course_interest || "",
        message: messageParts.join("\n\n"),
        website: values.website || "",
      });
      setDone(true);
    } catch (err) {
      applyApiFormErrors(err, setError);
    }
  });

  if (done) {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="rounded-sm border border-pdn-success/40 bg-pdn-paper px-5 py-8 text-center"
      >
        <h3 className="text-xl text-pdn-ink">Thank you — we received your request</h3>
        <p className="mt-2 text-pdn-ink-muted">
          Our team will contact you on the phone number you shared. For faster replies you can also
          message us on WhatsApp from the button on this site.
        </p>
        <PublicButton
          type="button"
          className="mt-6"
          variant="secondary"
          onClick={() => {
            setDone(false);
            reset({
              intent: defaultIntent,
              student_name: "",
              parent_name: "",
              email: "",
              phone: "",
              course_interest: defaultCourse,
              preferred_time: "",
              message: "",
              website: "",
              privacy_consent: false,
            });
          }}
        >
          Send another enquiry
        </PublicButton>
      </div>
    );
  }

  return (
    <form
      id={formId}
      onSubmit={onSubmit}
      className="relative space-y-5"
      noValidate
      aria-describedby={summaryItems.length ? summaryId : undefined}
    >
      <div ref={summaryRef} tabIndex={-1}>
        <ErrorSummary id={summaryId} errors={summaryItems} />
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium text-pdn-ink">I want to</legend>
        <div className="flex flex-wrap gap-4">
          <label className="inline-flex items-center gap-2 text-sm text-pdn-ink">
            <input type="radio" value="enquiry" {...register("intent")} className="size-4" />
            Ask about admissions
          </label>
          <label className="inline-flex items-center gap-2 text-sm text-pdn-ink">
            <input type="radio" value="demo" {...register("intent")} className="size-4" />
            Book a demo class
          </label>
        </div>
      </fieldset>

      <div>
        <FieldLabel htmlFor={`${formId}-student_name`} required>
          Student name
        </FieldLabel>
        <FieldInput
          id={`${formId}-student_name`}
          autoComplete="name"
          aria-invalid={Boolean(errors.student_name)}
          aria-describedby={errors.student_name ? `${formId}-student_name-error` : undefined}
          {...register("student_name")}
        />
        <FieldError id={`${formId}-student_name-error`} message={errors.student_name?.message} />
      </div>

      <div>
        <FieldLabel htmlFor={`${formId}-parent_name`}>Parent / guardian name</FieldLabel>
        <FieldInput
          id={`${formId}-parent_name`}
          autoComplete="name"
          aria-invalid={Boolean(errors.parent_name)}
          aria-describedby={errors.parent_name ? `${formId}-parent_name-error` : undefined}
          {...register("parent_name")}
        />
        <FieldError id={`${formId}-parent_name-error`} message={errors.parent_name?.message} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <FieldLabel htmlFor={`${formId}-phone`} required>
            Phone
          </FieldLabel>
          <FieldInput
            id={`${formId}-phone`}
            type="tel"
            autoComplete="tel"
            placeholder="+91…"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? `${formId}-phone-error` : undefined}
            {...register("phone")}
          />
          <FieldError id={`${formId}-phone-error`} message={errors.phone?.message} />
        </div>
        <div>
          <FieldLabel htmlFor={`${formId}-email`}>Email</FieldLabel>
          <FieldInput
            id={`${formId}-email`}
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? `${formId}-email-error` : undefined}
            {...register("email")}
          />
          <FieldError id={`${formId}-email-error`} message={errors.email?.message} />
        </div>
      </div>

      <div>
        <FieldLabel htmlFor={`${formId}-course_interest`}>Course interest</FieldLabel>
        {courseOptions.length > 0 ? (
          <FieldSelect
            id={`${formId}-course_interest`}
            aria-invalid={Boolean(errors.course_interest)}
            {...register("course_interest")}
          >
            <option value="">Select a course (optional)</option>
            {courseOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </FieldSelect>
        ) : (
          <FieldInput
            id={`${formId}-course_interest`}
            placeholder="e.g. Beginner Kuchipudi"
            {...register("course_interest")}
          />
        )}
        <FieldError
          id={`${formId}-course_interest-error`}
          message={errors.course_interest?.message}
        />
      </div>

      {intent === "demo" ? (
        <div>
          <FieldLabel htmlFor={`${formId}-preferred_time`}>Preferred day or time</FieldLabel>
          <FieldInput
            id={`${formId}-preferred_time`}
            placeholder="e.g. Saturday morning, after 5pm weekdays"
            aria-invalid={Boolean(errors.preferred_time)}
            aria-describedby={
              errors.preferred_time ? `${formId}-preferred_time-error` : undefined
            }
            {...register("preferred_time")}
          />
          <FieldError
            id={`${formId}-preferred_time-error`}
            message={errors.preferred_time?.message}
          />
          <p className="mt-1 text-xs text-pdn-ink-muted">
            Demo requests are stored as enquiries with your preferred time in the message. A full
            booking calendar is not available yet.
          </p>
        </div>
      ) : null}

      <div>
        <FieldLabel htmlFor={`${formId}-message`}>Message</FieldLabel>
        <FieldTextarea
          id={`${formId}-message`}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? `${formId}-message-error` : undefined}
          {...register("message")}
        />
        <FieldError id={`${formId}-message-error`} message={errors.message?.message} />
      </div>

      <HoneypotField inputProps={{ id: `${formId}-website`, ...register("website") }} />

      <div className="flex items-start gap-3">
        <input
          id={`${formId}-privacy_consent`}
          type="checkbox"
          className="mt-1 size-4 rounded-sm border-pdn-border"
          aria-invalid={Boolean(errors.privacy_consent)}
          aria-describedby={
            errors.privacy_consent ? `${formId}-privacy_consent-error` : undefined
          }
          {...register("privacy_consent")}
        />
        <div>
          <label htmlFor={`${formId}-privacy_consent`} className="text-sm text-pdn-ink">
            I have read the{" "}
            <Link href="/privacy" className="text-pdn-vermilion underline-offset-2 hover:underline">
              Privacy Policy
            </Link>{" "}
            and agree to be contacted about this enquiry.{" "}
            <span className="text-pdn-vermilion" aria-hidden>
              *
            </span>
          </label>
          <FieldError
            id={`${formId}-privacy_consent-error`}
            message={errors.privacy_consent?.message}
          />
        </div>
      </div>

      <PublicButton type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : intent === "demo" ? "Request demo class" : "Submit enquiry"}
      </PublicButton>
    </form>
  );
}
