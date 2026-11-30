"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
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
  FieldTextarea,
  HoneypotField,
} from "@/components/public/FormField";

const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(255),
  email: z.string().trim().email("Enter a valid email").max(254),
  phone: z.string().trim().max(50).optional().or(z.literal("")),
  subject: z.string().trim().min(1, "Subject is required").max(255),
  message: z.string().trim().min(1, "Message is required").max(5000),
  website: z.string(),
  privacy_consent: z.boolean().refine((value) => value === true, {
    message: "You must agree to the Privacy Policy to continue",
  }),
});

type ContactValues = z.infer<typeof contactSchema>;

export function ContactForm() {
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
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
      website: "",
      privacy_consent: false,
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
      name: "Name",
      email: "Email",
      phone: "Phone",
      subject: "Subject",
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
    try {
      await ensureCsrf();
      await apiClient.post("/v1/communications/contact/", {
        name: values.name,
        email: values.email,
        phone: values.phone || "",
        subject: values.subject,
        message: values.message,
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
        <h3 className="text-xl text-pdn-ink">Message sent</h3>
        <p className="mt-2 text-pdn-ink-muted">
          Thank you. We will reply to the email address you provided.
        </p>
        <PublicButton
          type="button"
          className="mt-6"
          variant="secondary"
          onClick={() => {
            setDone(false);
            reset({
              name: "",
              email: "",
              phone: "",
              subject: "",
              message: "",
              website: "",
              privacy_consent: false,
            });
          }}
        >
          Send another message
        </PublicButton>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="relative space-y-5"
      noValidate
      aria-describedby={summaryItems.length ? summaryId : undefined}
    >
      <div ref={summaryRef} tabIndex={-1}>
        <ErrorSummary id={summaryId} errors={summaryItems} />
      </div>

      <div>
        <FieldLabel htmlFor={`${formId}-name`} required>
          Name
        </FieldLabel>
        <FieldInput
          id={`${formId}-name`}
          autoComplete="name"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? `${formId}-name-error` : undefined}
          {...register("name")}
        />
        <FieldError id={`${formId}-name-error`} message={errors.name?.message} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <FieldLabel htmlFor={`${formId}-email`} required>
            Email
          </FieldLabel>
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
        <div>
          <FieldLabel htmlFor={`${formId}-phone`}>Phone</FieldLabel>
          <FieldInput
            id={`${formId}-phone`}
            type="tel"
            autoComplete="tel"
            {...register("phone")}
          />
          <FieldError id={`${formId}-phone-error`} message={errors.phone?.message} />
        </div>
      </div>

      <div>
        <FieldLabel htmlFor={`${formId}-subject`} required>
          Subject
        </FieldLabel>
        <FieldInput
          id={`${formId}-subject`}
          aria-invalid={Boolean(errors.subject)}
          aria-describedby={errors.subject ? `${formId}-subject-error` : undefined}
          {...register("subject")}
        />
        <FieldError id={`${formId}-subject-error`} message={errors.subject?.message} />
      </div>

      <div>
        <FieldLabel htmlFor={`${formId}-message`} required>
          Message
        </FieldLabel>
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
            and agree to be contacted about this message.{" "}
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
        {isSubmitting ? "Sending…" : "Send message"}
      </PublicButton>
    </form>
  );
}
