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

const TIME_BANDS = [
  { value: "MORNING", label: "Morning" },
  { value: "AFTERNOON", label: "Afternoon" },
  { value: "EVENING", label: "Evening" },
] as const;

function toLocalISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** API requires preferred_date strictly after today, within 60 days. */
function minPreferredDateISO(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return toLocalISO(d);
}

function maxPreferredDateISO(): string {
  const d = new Date();
  d.setDate(d.getDate() + 60);
  return toLocalISO(d);
}

const demoSchema = z.object({
  student_name: z.string().trim().min(1, "Student name is required").max(255),
  parent_name: z.string().trim().max(255).optional().or(z.literal("")),
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  phone: z.string().trim().min(8, "Phone number is required").max(50),
  course: z.string().trim().min(1, "Select a course"),
  branch: z.string().trim().optional().or(z.literal("")),
  preferred_date: z
    .string()
    .min(1, "Preferred date is required")
    .refine((v) => {
      const min = minPreferredDateISO();
      const max = maxPreferredDateISO();
      return v >= min && v <= max;
    }, "Choose a future date within the next 60 days"),
  preferred_time_band: z.enum(["MORNING", "AFTERNOON", "EVENING"], {
    message: "Select a time band",
  }),
  alternative_note: z.string().trim().max(2000).optional().or(z.literal("")),
  website: z.string(),
  consent_given: z.boolean().refine((value) => value === true, {
    message: "Consent is required to submit this form.",
  }),
});

type DemoValues = z.infer<typeof demoSchema>;

export type DemoBookingFormProps = {
  courseOptions: { value: string; label: string }[];
  branchOptions: { value: string; label: string }[];
  defaultCourse?: string;
  defaultBranch?: string;
};

export function DemoBookingForm({
  courseOptions,
  branchOptions,
  defaultCourse = "",
  defaultBranch = "",
}: DemoBookingFormProps) {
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
  } = useForm<DemoValues>({
    resolver: zodResolver(demoSchema),
    defaultValues: {
      student_name: "",
      parent_name: "",
      email: "",
      phone: "",
      course: defaultCourse,
      branch: defaultBranch,
      preferred_date: "",
      preferred_time_band: "EVENING",
      alternative_note: "",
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
      course: "Course",
      branch: "Branch",
      preferred_date: "Preferred date",
      preferred_time_band: "Time band",
      alternative_note: "Note",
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
      await apiClient.post("/v1/communications/demo-bookings/", {
        student_name: values.student_name,
        parent_name: values.parent_name || "",
        email: values.email || "",
        phone: values.phone,
        course: values.course,
        branch: values.branch || null,
        preferred_date: values.preferred_date,
        preferred_time_band: values.preferred_time_band,
        alternative_note: values.alternative_note || "",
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
        <h3 className="text-xl text-pdn-ink">Demo class request received</h3>
        <p className="mt-2 text-pdn-ink-muted">
          This is a <strong className="font-medium text-pdn-ink">request</strong>, not a confirmed
          booking. Our team will contact you to confirm a slot.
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
              course: defaultCourse,
              branch: defaultBranch,
              preferred_date: "",
              preferred_time_band: "EVENING",
              alternative_note: "",
              website: "",
              consent_given: false,
            });
          }}
        >
          Submit another request
        </PublicButton>
      </div>
    );
  }

  const minDate = minPreferredDateISO();
  const maxDate = maxPreferredDateISO();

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
          {...register("student_name")}
        />
        <FieldError id={`${formId}-student_name-error`} message={errors.student_name?.message} />
      </div>

      <div>
        <FieldLabel htmlFor={`${formId}-parent_name`}>Parent / guardian name</FieldLabel>
        <FieldInput id={`${formId}-parent_name`} autoComplete="name" {...register("parent_name")} />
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
            {...register("phone")}
          />
          <FieldError id={`${formId}-phone-error`} message={errors.phone?.message} />
        </div>
        <div>
          <FieldLabel htmlFor={`${formId}-email`}>Email</FieldLabel>
          <FieldInput id={`${formId}-email`} type="email" autoComplete="email" {...register("email")} />
          <FieldError id={`${formId}-email-error`} message={errors.email?.message} />
        </div>
      </div>

      <div>
        <FieldLabel htmlFor={`${formId}-course`} required>
          Course
        </FieldLabel>
        <FieldSelect id={`${formId}-course`} {...register("course")}>
          <option value="">Select a course</option>
          {courseOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </FieldSelect>
        <FieldError id={`${formId}-course-error`} message={errors.course?.message} />
      </div>

      <div>
        <FieldLabel htmlFor={`${formId}-branch`}>Branch (optional)</FieldLabel>
        <FieldSelect id={`${formId}-branch`} {...register("branch")}>
          <option value="">Any / undecided</option>
          {branchOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </FieldSelect>
        <FieldError id={`${formId}-branch-error`} message={errors.branch?.message} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <FieldLabel htmlFor={`${formId}-preferred_date`} required>
            Preferred date
          </FieldLabel>
          <FieldInput
            id={`${formId}-preferred_date`}
            type="date"
            min={minDate}
            max={maxDate}
            {...register("preferred_date")}
          />
          <FieldError
            id={`${formId}-preferred_date-error`}
            message={errors.preferred_date?.message}
          />
          <p className="mt-1 text-xs text-pdn-ink-muted">
            Tomorrow through 60 days ahead (same rule as the API).
          </p>
        </div>
        <div>
          <FieldLabel htmlFor={`${formId}-preferred_time_band`} required>
            Time band
          </FieldLabel>
          <FieldSelect id={`${formId}-preferred_time_band`} {...register("preferred_time_band")}>
            {TIME_BANDS.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </FieldSelect>
          <FieldError
            id={`${formId}-preferred_time_band-error`}
            message={errors.preferred_time_band?.message}
          />
        </div>
      </div>

      <div>
        <FieldLabel htmlFor={`${formId}-alternative_note`}>Note</FieldLabel>
        <FieldTextarea id={`${formId}-alternative_note`} {...register("alternative_note")} />
        <FieldError
          id={`${formId}-alternative_note-error`}
          message={errors.alternative_note?.message}
        />
      </div>

      <HoneypotField inputProps={{ id: `${formId}-website`, ...register("website") }} />

      <ConsentCheckbox
        id={`${formId}-consent_given`}
        errorId={`${formId}-consent_given-error`}
        errorMessage={errors.consent_given?.message}
        inputProps={register("consent_given")}
      />

      <PublicButton type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Request demo class"}
      </PublicButton>
    </form>
  );
}
