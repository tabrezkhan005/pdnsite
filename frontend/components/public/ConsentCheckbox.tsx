"use client";

import Link from "next/link";
import type { UseFormRegisterReturn } from "react-hook-form";
import { FieldError } from "@/components/public/FormField";
import {
  CONSENT_LABEL_PREFIX,
  CONSENT_LABEL_SUFFIX,
  CONSENT_TEXT_VERSION,
  PRIVACY_POLICY_VERSION,
} from "@/lib/consent";

type ConsentCheckboxProps = {
  id: string;
  errorId: string;
  errorMessage?: string;
  inputProps: UseFormRegisterReturn;
};

/**
 * Unchecked-by-default required consent. Label text + version constants live in lib/consent.ts.
 */
export function ConsentCheckbox({
  id,
  errorId,
  errorMessage,
  inputProps,
}: ConsentCheckboxProps) {
  return (
    <div className="flex items-start gap-3">
      <input
        id={id}
        type="checkbox"
        className="mt-1 size-4 rounded-sm border-pdn-border"
        aria-invalid={Boolean(errorMessage)}
        aria-describedby={errorMessage ? errorId : undefined}
        {...inputProps}
      />
      <div>
        <label htmlFor={id} className="text-sm text-pdn-ink">
          {CONSENT_LABEL_PREFIX}{" "}
          <Link
            href="/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="text-pdn-vermilion underline-offset-2 hover:underline"
          >
            Privacy Policy
          </Link>{" "}
          {CONSENT_LABEL_SUFFIX}{" "}
          <span className="font-mono text-xs text-pdn-ink-muted">
            {CONSENT_TEXT_VERSION}
          </span>{" "}
          /{" "}
          <span className="font-mono text-xs text-pdn-ink-muted">
            {PRIVACY_POLICY_VERSION}
          </span>
          .{" "}
          <span className="text-pdn-vermilion" aria-hidden>
            *
          </span>
        </label>
        <FieldError id={errorId} message={errorMessage} />
      </div>
    </div>
  );
}
