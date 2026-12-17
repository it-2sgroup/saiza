"use client";

import { useActionState, useId, useRef, useState } from "react";
import { ActionButton } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Icon } from "@/components/ui/Icon";
import { submitContactForm, type ContactFormState } from "./actions";

const initialState: ContactFormState = { error: null, sent: false };

type Labels = {
  title: string;
  subtitle: string;
  name: string;
  phone: string;
  email: string;
  region: string;
  message: string;
  submit: string;
  sending: string;
  sent: string;
  phoneOrEmailHint: string;
  phoneOrEmailError: string;
  requiredMark: string;
};

export function ContactForm({ labels }: { labels: Labels }) {
  const [state, formAction, pending] = useActionState(submitContactForm, initialState);
  const [missingContact, setMissingContact] = useState(false);
  const hintId = useId();
  const formRef = useRef<HTMLFormElement>(null);

  // Same rule as the server action: a phone OR an email is required. Checked
  // here too so the visitor gets the message without a round trip.
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const data = new FormData(e.currentTarget);
    const phone = String(data.get("contact-phone") ?? "").trim();
    const email = String(data.get("contact-email") ?? "").trim();
    if (!phone && !email) {
      e.preventDefault();
      setMissingContact(true);
      formRef.current?.querySelector<HTMLInputElement>("#contact-phone")?.focus();
      return;
    }
    setMissingContact(false);
  };

  const error = missingContact ? labels.phoneOrEmailError : state.error;

  if (state.sent) {
    return (
      <div role="status" className="flex flex-col items-start gap-4 rounded-panel border border-line bg-card p-8 shadow-soft">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-room-home-soft text-success">
          <Icon name="check" size={24} strokeWidth={2.6} />
        </span>
        <p className="font-display text-h3 font-semibold text-ink">{labels.sent}</p>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={onSubmit}
      className="relative flex flex-col gap-5 rounded-panel border border-line bg-card p-6 shadow-soft sm:p-8"
    >
      <div className="flex flex-col gap-1.5">
        <h2 className="font-display text-h3 font-semibold text-ink">{labels.title}</h2>
        <p className="text-small text-ink-2">{labels.subtitle}</p>
      </div>
      {/* Honeypot — invisible to real visitors, left unlabeled so screen
          readers skip it; bots that auto-fill every field tend to fill
          this in too, which silently marks the submission as spam. */}
      <input
        type="text"
        name="company_website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="pointer-events-none absolute -left-[9999px] h-0 w-0 opacity-0"
      />
      <FormField id="contact-name" label={labels.name} required requiredLabel={labels.requiredMark} autoComplete="name" maxLength={120} />

      <fieldset className="flex flex-col gap-3 rounded-tile border border-dashed border-line-strong p-4">
        <legend className="px-1 text-small font-semibold text-ink">
          {labels.phone} / {labels.email}
        </legend>
        <p id={hintId} className="text-small text-ink-2">
          {labels.phoneOrEmailHint}
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="contact-phone"
            label={labels.phone}
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            hintId={hintId}
            invalid={missingContact}
            maxLength={30}
          />
          <FormField
            id="contact-email"
            label={labels.email}
            type="email"
            autoComplete="email"
            hintId={hintId}
            invalid={missingContact}
            maxLength={200}
          />
        </div>
      </fieldset>

      <FormField id="contact-region" label={labels.region} autoComplete="address-level1" maxLength={120} />
      <FormField id="contact-message" label={labels.message} multiline maxLength={4000} />

      <ActionButton type="submit" size="lg" disabled={pending} className="w-full sm:w-auto sm:self-start">
        {pending ? labels.sending : labels.submit}
        {!pending && <Icon name="arrowRight" size={18} />}
      </ActionButton>
      <p aria-live="assertive" className="min-h-6 text-small font-medium text-danger">
        {error}
      </p>
    </form>
  );
}
