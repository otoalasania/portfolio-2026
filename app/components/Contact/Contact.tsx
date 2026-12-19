"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { Frame } from "../Frame/Frame";
import { socials } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { sendMessage, type ContactField, type ContactState } from "../../actions/sendMessage";
import { useClientValue } from "../../lib/useClientValue";
import ui from "../ui.module.css";
import styles from "./Contact.module.css";

const EMPTY_FORM = { name: "", email: "", message: "" };

function isApplePlatform() {
  return /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
}

export function Contact() {
  const { t } = useLocale();
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const startedAt = useRef(0);
  const [form, setForm] = useState(EMPTY_FORM);
  const isApple = useClientValue(isApplePlatform, false);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const [state, formAction, pending] = useActionState(async (prev: ContactState, formData: FormData) => {
    formData.set("startedAt", String(startedAt.current));
    const result = await sendMessage(prev, formData);
    if (result.status === "success") setForm(EMPTY_FORM);
    return result;
  }, { status: "idle" } as ContactState);

  const errors = state.status === "invalid" ? state.errors : {};

  function fieldProps(field: ContactField) {
    const error = errors[field];
    const errorId = `${id}-${field}-error`;
    return {
      id: `${id}-${field}`,
      name: field,
      value: form[field],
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

  return (
    <Frame
      side={
        <section className={ui.block}>
          <h2 className={ui.label}>{t.nav.elsewhere}</h2>
          <ul className={styles.socials}>
            {socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  className={styles.social}
                  {...(s.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                >
                  <span className={styles.socialLabel}>{t.contact.socialLabels[s.label] ?? s.label}</span>
                  <span className={ui.link}>{s.value}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      }
    >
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
              <textarea {...fieldProps("message")} rows={6} maxLength={5000} data-lenis-prevent className={`${styles.input} ${styles.message}`} />
              {fieldError("message")}
            </div>
          </div>
        </div>

        <div className={ui.hidden} aria-hidden="true">
          <label htmlFor={`${id}-website`}>Website</label>
          <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
        </div>

        <div className={styles.footer}>
          <p className={styles.status} aria-live="polite">
            {!pending && state.status === "success" && t.contact.success}
            {!pending && state.status === "error" && t.contact.error}
            {!pending && state.status === "rateLimited" && t.contact.rateLimited}
          </p>
          <div className={styles.send}>
            <button type="submit" className={styles.submit} disabled={pending}>
              {pending ? t.contact.sending : t.contact.send}
            </button>
            <span className={styles.hint}>
              {t.contact.orPrefix} <kbd className={styles.kbd}>{isApple ? "⌘ ↵" : "Ctrl ↵"}</kbd>{" "}
              {t.contact.orEnterToSend}
            </span>
          </div>
        </div>
      </form>
    </Frame>
  );
}
