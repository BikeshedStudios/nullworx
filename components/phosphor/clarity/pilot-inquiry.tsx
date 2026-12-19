"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { PILOT } from "@/content/phosphor/clarity";
import {
  PILOT_FIELD_LIMITS,
  buildPilotBrief,
  pilotDirectHref,
  type PilotBrief,
} from "@/lib/phosphor/clarity";
import { STUDIO_CONTACT } from "@/lib/studio/content";
import styles from "./clarity.module.css";

/**
 * A functional inquiry path without a backend, form processor or third party.
 * Native constraints gate the submit; on success this builds a mailto: draft
 * in the visitor's own mail app. The site never sends or stores the brief.
 */
export function PilotInquiry() {
  const base = useId();
  const [draft, setDraft] = useState<PilotBrief | null>(null);
  const [status, setStatus] = useState("");
  const draftLinkRef = useRef<HTMLAnchorElement>(null);
  const directHref = pilotDirectHref(STUDIO_CONTACT.email);

  const ids = {
    title: `${base}-title`,
    intro: `${base}-intro`,
    name: `${base}-name`,
    organisation: `${base}-organisation`,
    decision: `${base}-decision`,
    decisionHint: `${base}-decision-hint`,
    records: `${base}-records`,
    recordsHint: `${base}-records-hint`,
    status: `${base}-status`,
  };

  useEffect(() => {
    if (draft) draftLinkRef.current?.focus();
  }, [draft]);

  function clearDraftOnEdit() {
    if (draft) setDraft(null);
    if (status) setStatus("");
  }

  function handleInput(event: FormEvent<HTMLFormElement>) {
    const target = event.target;
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
      target.setCustomValidity("");
    }
    clearDraftOnEdit();
  }

  function fieldFor(form: HTMLFormElement, name: string) {
    const field = form.elements.namedItem(name);
    return field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement ? field : null;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const rules = [
      { name: "name", min: 1, message: PILOT.form.nameRequired },
      { name: "organisation", min: 1, message: PILOT.form.organisationRequired },
      { name: "decision", min: 4, message: PILOT.form.decisionRequired },
    ] as const;

    for (const rule of rules) fieldFor(form, rule.name)?.setCustomValidity("");

    let firstInvalid: HTMLInputElement | HTMLTextAreaElement | null = null;
    for (const rule of rules) {
      const field = fieldFor(form, rule.name);
      if (!field) continue;
      // Native `required`/`minLength` accept whitespace; this form does not.
      const value = String(data.get(rule.name) ?? "").trim();
      if (value.length < rule.min) {
        field.setCustomValidity(rule.message);
        if (!firstInvalid) firstInvalid = field;
      }
    }

    if (firstInvalid) {
      setStatus(PILOT.form.validationError);
      form.reportValidity();
      firstInvalid.focus();
      return;
    }

    if (!form.reportValidity()) return;
    const brief = buildPilotBrief(
      {
        name: String(data.get("name") ?? ""),
        organisation: String(data.get("organisation") ?? ""),
        decision: String(data.get("decision") ?? ""),
        records: String(data.get("records") ?? ""),
      },
      STUDIO_CONTACT.email,
    );
    setDraft(brief);
    setStatus(PILOT.form.draftReady);
  }

  async function copyBrief() {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draft.copyText);
      setStatus(PILOT.form.copyReady);
    } catch {
      setStatus(PILOT.form.copyFailed);
    }
  }

  return (
    <div className={styles.inquiry} data-pilot-inquiry>
      <div className={styles.inquiryHead}>
        <p className={styles.inquiryKicker}>PILOT BRIEF / DRAFT BUILDER</p>
        <h3 id={ids.title} className={styles.inquiryTitle}>
          {PILOT.form.title}
        </h3>
        <p id={ids.intro} className={styles.inquiryIntro}>
          {PILOT.form.intro}
        </p>
      </div>

      <form
        className={styles.form}
        aria-labelledby={ids.title}
        aria-describedby={ids.intro}
        action={directHref}
        method="post"
        encType="text/plain"
        onSubmit={handleSubmit}
        onInput={handleInput}
      >
        <noscript>
          <p className={styles.noscriptNote}>
            JavaScript is off. The draft builder needs JavaScript; email{" "}
            <a href={directHref}>{STUDIO_CONTACT.email}</a> directly.
          </p>
        </noscript>
        <p className={styles.requiredNote}>{PILOT.form.requiredNote}</p>

        <div className={styles.field}>
          <label className={styles.label} htmlFor={ids.name}>
            {PILOT.form.nameLabel} <span className={styles.required} aria-hidden="true">*</span>
          </label>
          <input
            id={ids.name}
            className={styles.input}
            name="name"
            type="text"
            required
            autoComplete="name"
            maxLength={PILOT_FIELD_LIMITS.name}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor={ids.organisation}>
            {PILOT.form.organisationLabel} <span className={styles.required} aria-hidden="true">*</span>
          </label>
          <input
            id={ids.organisation}
            className={styles.input}
            name="organisation"
            type="text"
            required
            autoComplete="organization"
            maxLength={PILOT_FIELD_LIMITS.organisation}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor={ids.decision}>
            {PILOT.form.decisionLabel} <span className={styles.required} aria-hidden="true">*</span>
          </label>
          <textarea
            id={ids.decision}
            className={styles.textarea}
            name="decision"
            required
            minLength={4}
            rows={3}
            maxLength={PILOT_FIELD_LIMITS.decision}
            aria-describedby={ids.decisionHint}
            autoComplete="off"
          />
          <p id={ids.decisionHint} className={styles.hint}>
            {PILOT.form.decisionHint}
          </p>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor={ids.records}>
            {PILOT.form.recordsLabel}
          </label>
          <textarea
            id={ids.records}
            className={styles.textarea}
            name="records"
            rows={3}
            maxLength={PILOT_FIELD_LIMITS.records}
            aria-describedby={ids.recordsHint}
            autoComplete="off"
          />
          <p id={ids.recordsHint} className={styles.hint}>
            {PILOT.form.recordsHint}
          </p>
        </div>

        <div className={styles.formActions}>
          <button type="submit" className={styles.submit}>
            {PILOT.form.submitLabel} <span aria-hidden="true">↗</span>
          </button>
          <p className={styles.directFallback}>
            If your mail app does not open, email{" "}
            <a href={directHref}>{STUDIO_CONTACT.email}</a> directly.
          </p>
        </div>

        <p
          id={ids.status}
          className={styles.formStatus}
          role="status"
          aria-live="polite"
          data-pilot-status
        >
          {status}
        </p>

        {draft ? (
          <div className={styles.draft} data-pilot-draft>
            <p className={styles.draftLabel}>Draft prepared — nothing has been sent.</p>
            <div className={styles.draftActions}>
              <a
                ref={draftLinkRef}
                className={styles.draftLink}
                href={draft.href}
                data-pilot-draft-link
              >
                {PILOT.form.draftLabel} <span aria-hidden="true">↗</span>
              </a>
              <button type="button" className={styles.secondaryButton} onClick={copyBrief}>
                {PILOT.form.copyLabel}
              </button>
            </div>
            <p className={styles.draftHint}>
              If your mail app does not open, copy the brief and send it to {STUDIO_CONTACT.email}.
            </p>
          </div>
        ) : null}
      </form>
    </div>
  );
}
