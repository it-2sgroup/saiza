"use client";

import { useRouter } from "next/navigation";
import { startTransition, useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode, type RefObject } from "react";
import type { z } from "zod";
import { fieldErrorsOf, type FormState } from "@/lib/admin/schemas";
import { Btn, labelClasses } from "./controls";
import { useToast } from "./ToastProvider";

// ---------------------------------------------------------------- fields

/** Props that tie an input to its label and its error message. */
export function fieldProps(name: string, errors: Record<string, string>) {
  const error = errors[name];
  return {
    id: name,
    name,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${name}-error` : undefined,
  } as const;
}

export function Field({
  name,
  label,
  hint,
  errors,
  required,
  children,
}: {
  name: string;
  label: string;
  hint?: ReactNode;
  errors: Record<string, string>;
  required?: boolean;
  children: ReactNode;
}) {
  const error = errors[name];
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className={labelClasses}>
        {label}
        {required && (
          <span className="ml-0.5 text-red-600" aria-hidden>
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p id={`${name}-error`} role="alert" className="text-[13px] font-medium text-red-600">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-ink-2">{hint}</p>
      )}
    </div>
  );
}

// ------------------------------------------------------ validation + submit

/**
 * Runs the shared Zod schema in the browser before the Server Action is
 * called, so mistakes are shown next to the field instantly; the action runs
 * the very same schema again on the server. Also handles the result: field
 * errors from the server, and on success clears the local draft, shows a
 * toast and moves to the list.
 */
export function useValidatedForm<S extends z.ZodType>({
  schema,
  toInput,
  state,
  formAction,
  successMessage,
  onSuccess,
  extraCheck,
}: {
  schema: S;
  toInput: (formData: FormData) => unknown;
  state: FormState;
  /** The dispatch function returned by useActionState. */
  formAction: (formData: FormData) => void;
  successMessage: string;
  onSuccess?: () => void;
  /** Checks the schema cannot express (e.g. the picked image file). */
  extraCheck?: (formData: FormData) => Record<string, string>;
}) {
  const router = useRouter();
  const toast = useToast();
  const [errors, setErrors] = useState<Record<string, string>>(state.fieldErrors ?? {});
  const [seenState, setSeenState] = useState(state);

  // A new answer from the server replaces whatever errors were shown before
  // (adjusting state while rendering, React's documented pattern).
  if (state !== seenState) {
    setSeenState(state);
    setErrors(state.fieldErrors ?? {});
  }

  useEffect(() => {
    if (state.success && state.redirectTo) {
      onSuccess?.();
      toast.success(successMessage);
      router.push(state.redirectTo);
    } else if (state.error && !state.fieldErrors) {
      toast.error(state.error);
    }
    // Only react to a new server result.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  // Submitted by hand instead of <form action>: React resets an action
  // form's fields after every submission, which would wipe what someone
  // typed whenever the server answers with an error.
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const result = schema.safeParse(toInput(formData));
    const found = {
      ...(result.success ? {} : fieldErrorsOf(result.error)),
      ...(extraCheck?.(formData) ?? {}),
    };
    if (Object.keys(found).length > 0) {
      setErrors(found);
      const first = e.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(found)[0]}"]`);
      first?.focus();
      return;
    }
    setErrors({});
    startTransition(() => formAction(formData));
  };

  // Typing in a field with an error hides that field's message.
  const onInput = (e: FormEvent<HTMLFormElement>) => {
    const name = (e.target as HTMLInputElement).name;
    if (name && errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  return { errors, onSubmit, onInput };
}

// ------------------------------------------------------------ local drafts

type StoredDraft = { savedAt: number; values: Record<string, string> };

const SAVE_DELAY_MS = 1500;
const MAX_DRAFT_AGE_MS = 30 * 24 * 60 * 60 * 1000;

function readForm(form: HTMLFormElement): Record<string, string> {
  const values: Record<string, string> = {};
  for (const el of Array.from(form.elements)) {
    const input = el as HTMLInputElement;
    if (!input.name || input.type === "file" || input.type === "submit" || input.type === "button") continue;
    values[input.name] = input.type === "checkbox" ? (input.checked ? "on" : "") : input.value;
  }
  return values;
}

function sameValues(a: Record<string, string>, b: Record<string, string>) {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) if ((a[k] ?? "") !== (b[k] ?? "")) return false;
  return true;
}

/**
 * Keeps an unsaved copy of a form in this browser (localStorage), written a
 * moment after each change, so a closed tab, an expired login or a crash
 * never loses a long article. On reopening the form, offers to restore it.
 * Pictures (file inputs) cannot be stored and are skipped.
 */
export function useFormDraft(formRef: RefObject<HTMLFormElement | null>, storageKey: string) {
  const key = `saiza-admin-draft:${storageKey}`;
  const initial = useRef<Record<string, string> | null>(null);
  // Set once the form was saved: a save still waiting on its timer must not
  // write the just-submitted values back as a "draft".
  const stopped = useRef(false);
  const [offer, setOffer] = useState<StoredDraft | null>(null);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    initial.current = readForm(form);
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const draft = JSON.parse(raw) as StoredDraft;
        const fresh = Date.now() - draft.savedAt < MAX_DRAFT_AGE_MS;
        if (fresh && !sameValues(draft.values, initial.current)) {
          // localStorage only exists in the browser, so the offer can only
          // be made after mount (the server render never shows it).
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setOffer(draft);
        } else {
          localStorage.removeItem(key);
        }
      }
    } catch {
      // Private mode / corrupted entry: no drafts, the form still works.
    }

    let timer: ReturnType<typeof setTimeout> | undefined;
    const save = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (stopped.current) return;
        try {
          const values = readForm(form);
          if (initial.current && sameValues(values, initial.current)) localStorage.removeItem(key);
          else localStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), values } satisfies StoredDraft));
        } catch {
          // Storage full or blocked — autosave is best-effort.
        }
      }, SAVE_DELAY_MS);
    };
    form.addEventListener("input", save);
    form.addEventListener("change", save);
    return () => {
      clearTimeout(timer);
      form.removeEventListener("input", save);
      form.removeEventListener("change", save);
    };
  }, [formRef, key]);

  const restore = useCallback(() => {
    const form = formRef.current;
    if (!form || !offer) return;
    for (const [name, value] of Object.entries(offer.values)) {
      const el = form.elements.namedItem(name);
      if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement)) continue;
      if (el instanceof HTMLInputElement && el.type === "checkbox") el.checked = value === "on";
      else el.value = value;
    }
    setOffer(null);
  }, [formRef, offer]);

  const discard = useCallback(() => {
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore
    }
    setOffer(null);
  }, [key]);

  const clear = useCallback(() => {
    stopped.current = true;
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore
    }
  }, [key]);

  return { offer, restore, discard, clear };
}

export function DraftBanner({
  offer,
  onRestore,
  onDiscard,
}: {
  offer: { savedAt: number } | null;
  onRestore: () => void;
  onDiscard: () => void;
}) {
  if (!offer) return null;
  const when = new Date(offer.savedAt).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" });
  return (
    <div role="status" className="flex flex-wrap items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <span className="flex-1">
        <strong className="font-semibold">Khôi phục bản nháp chưa lưu?</strong> Trình duyệt này còn giữ một bản bạn đang soạn dở (lúc {when}).
      </span>
      <Btn size="sm" variant="primary" onClick={onRestore}>
        Khôi phục
      </Btn>
      <Btn size="sm" variant="ghost" onClick={onDiscard}>
        Bỏ qua
      </Btn>
    </div>
  );
}

/** Short reassurance under the form so people know their typing is kept. */
export function AutosaveNote() {
  return <p className="text-xs text-ink-2">Bản soạn dở được tự lưu trên trình duyệt này cho tới khi bạn bấm Lưu.</p>;
}
