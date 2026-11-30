"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ConsentCheckbox } from "@/components/public/ConsentCheckbox";
import {
  ErrorSummary,
  FieldError,
  FieldLabel,
  FieldInput,
  FieldSelect,
  FieldTextarea,
  HoneypotField,
} from "@/components/public/FormField";
import { PublicButton } from "@/components/public/PublicButton";
import apiClient from "@/lib/api";
import { ensureCsrf } from "@/lib/csrf";
import { applyApiFormErrors } from "@/lib/form-errors";

const enquirySchema = z.object({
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
  message: z.string().trim().max(5000).optional().or(z.literal("")),
  website: z.string(),
  consent_given: z.boolean().refine((value) => value === true, {
    message: "Consent is required to submit this form.",
  }),
});

type EnquiryValues = z.infer<typeof enquirySchema>;

type EnquiryFormProps = {
  courseOptions?: { value: string; label: string }[];
  defaultCourse?: string;
};

export function EnquiryForm({
  courseOptions = [],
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
    setError,
    clearErrors,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      student_name: "",
      parent_name: "",
      email: "",
      phone: "",
      course_interest: defaultCourse,
      message: "",
      website: "",
      consent_given: false,
    },
  });

  useEffect(() => {
    if (Object.keys(errors).length > 0) summaryRef.current?.focus();
  }, [errors]);

  useEffect(() => {
    if (done) successRef.current?.focus();
  }, [done]);

  const summaryItems = useMemo(() => {
    const labels: Record<string, string> = {
      student_name: "Student name",
      parent_name: "Parent / guardian name",
      email: "Email",
      phone: "Phone",
      course_interest: "Course interest",
      message: "Message",
      consent_given: "Privacy consent",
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
    try {
      await ensureCsrf();
      await apiClient.post("/v1/communications/enquiries/", {
        student_name: values.student_name,
        parent_name: values.parent_name || "",
        email: values.email || "",
        phone: values.phone,
        course_interest: values.course_interest || "",
        message: values.message || "",
        website: values.website || "",
        consent_given: values.consent_given === true,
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
          Our team will contact you on the phone number you shared. This is an enquiry, not a
          confirmed class place.
        </p>
        <PublicButton
          type="button"
          className="mt-6"
          variant="secondary"
          onClick={() => {
            setDone(false);
            reset({
              student_name: "",
              parent_name: "",
              email: "",
              phone: "",
              course_interest: defaultCourse,
              message: "",
              website: "",
              consent_given: false,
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

      <ConsentCheckbox
        id={`${formId}-consent_given`}
        errorId={`${formId}-consent_given-error`}
        errorMessage={errors.consent_given?.message}
        inputProps={register("consent_given")}
      />

      <PublicButton type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Submit enquiry"}
      </PublicButton>
    </form>
  );
}
