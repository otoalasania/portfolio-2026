"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { contactReasons, type ContactReason } from "../../data";
import { Frame } from "../Frame/Frame";
import { useLocale } from "../../i18n/LocaleContext";
import { sendMessage, type ContactField, type ContactState } from "../../actions/sendMessage";
import { useClientValue } from "../../lib/useClientValue";
import ui from "../ui.module.css";
import styles from "./Contact.module.css";

const EMPTY_FORM = { name: "", email: "", message: "" };
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_MESSAGE = 10;
const MAX_MESSAGE = 5000;

function isApplePlatform() {
  return /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
}

export function Contact() {
  const { t } = useLocale();
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const startedAt = useRef(0);
  const [form, setForm] = useState(EMPTY_FORM);
  const [reason, setReason] = useState<ContactReason>("role");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const sentRef = useRef<HTMLHeadingElement>(null);
  const isApple = useClientValue(isApplePlatform, false);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const [state, formAction, pending] = useActionState(async (prev: ContactState, formData: FormData) => {
    formData.set("startedAt", String(startedAt.current));
    const result = await sendMessage(prev, formData);
    if (result.status === "success") {
      setSentTo(String(formData.get("email") ?? ""));
      setForm(EMPTY_FORM);
    }
    return result;
  }, { status: "idle" } as ContactState);

  useEffect(() => {
    if (sentTo !== null) sentRef.current?.focus();
  }, [sentTo]);

  const filled = [
    form.name.trim() !== "",
    EMAIL_SHAPE.test(form.email.trim()),
    form.message.trim().length >= MIN_MESSAGE,
  ].filter(Boolean).length;

  const errors = state.status === "invalid" ? state.errors : {};

  function fieldProps(field: ContactField) {
    const error = errors[field];
    const errorId = `${id}-${field}-error`;
    return {
      id: `${id}-${field}`,
      name: field,
      value: form[field],
      placeholder: t.contact[`${field}Placeholder`],
      required: true,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setForm((f) => ({ ...f, [field]: e.target.value })),
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? errorId : undefined,
    };
  }

  function fieldError(field: ContactField) {
    const error = errors[field];
    if (!error) return null;
    const messages: Record<string, string> = t.contact.errors[field];
    return (
      <p id={`${id}-${field}-error`} className={styles.error}>
        {messages[error]}
      </p>
    );
  }

  function label(field: ContactField) {
    return (
      <label htmlFor={`${id}-${field}`} className={styles.label}>
        {t.contact[`${field}Label`]}
      </label>
    );
  }

  if (sentTo !== null) {
    return (
      <Frame backdrop="contact">
        <section className={`${styles.form} ${styles.sent}`}>
          <h1 ref={sentRef} tabIndex={-1} className={ui.title}>
            {t.contact.sentTitle}
          </h1>
          <div className={styles.field}>
            <p className={styles.label}>{t.contact.sentTo}</p>
            <div className={styles.answer}>
              <p className={styles.address}>{sentTo}</p>
              <p className={ui.prose}>{t.contact.success}</p>
            </div>
          </div>
          <div className={styles.field}>
            <span />
            <button
              type="button"
              className={styles.again}
              onClick={() => {
                startedAt.current = Date.now();
                setSentTo(null);
              }}
            >
              {t.contact.again}
            </button>
          </div>
        </section>
      </Frame>
    );
  }

  return (
    <Frame backdrop="contact">
      <form
        ref={formRef}
        action={formAction}
        noValidate
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            if (!pending) formRef.current?.requestSubmit();
          }
        }}
        className={styles.form}
      >
        <h1 className={ui.title}>{t.contact.subtitle}</h1>

        <div className={styles.fields}>
          <fieldset className={styles.field}>
            <legend className={ui.hidden}>{t.contact.reasonLabel}</legend>
            <span className={styles.label} aria-hidden="true">
              {t.contact.reasonLabel}
            </span>
            <div className={styles.reasons}>
              {contactReasons.map((r) => (
                <label key={r} className={styles.reason}>
                  <input
                    type="radio"
                    name="reason"
                    value={r}
                    checked={reason === r}
                    onChange={() => setReason(r)}
                    className={styles.radio}
                  />
                  <span>{t.contact.reasons[r]}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className={styles.field}>
            {label("name")}
            <div>
              <input {...fieldProps("name")} autoComplete="name" maxLength={100} className={styles.input} />
              {fieldError("name")}
            </div>
          </div>
          <div className={styles.field}>
            {label("email")}
            <div>
              <input {...fieldProps("email")} type="email" autoComplete="email" maxLength={200} className={styles.input} />
              {fieldError("email")}
            </div>
          </div>
          <div className={styles.field}>
            {label("message")}
            <div>
              <textarea
                {...fieldProps("message")}
                rows={4}
                maxLength={MAX_MESSAGE}
                data-lenis-prevent
                className={`${styles.input} ${styles.message}`}
              />
              {fieldError("message")}
            </div>
          </div>
        </div>

        <div className={ui.hidden} aria-hidden="true">
          <label htmlFor={`${id}-website`}>Website</label>
          <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
        </div>

        <div className={styles.footer}>
          <div className={styles.status} aria-live="polite">
            {!pending && state.status === "error" && t.contact.error}
            {!pending && state.status === "rateLimited" && t.contact.rateLimited}
          </div>
          <button
            type="submit"
            className={styles.submit}
            disabled={pending}
            style={{ "--filled": `${(filled / 3) * 100}%` } as React.CSSProperties}
          >
            <span>{pending ? t.contact.sending : t.contact.send}</span>
            <kbd className={styles.kbd}>{isApple ? "⌘ ↵" : "Ctrl ↵"}</kbd>
          </button>
        </div>
      </form>
    </Frame>
  );
}
