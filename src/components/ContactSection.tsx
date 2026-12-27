"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";

type Field = "name" | "email" | "subject" | "message";
const fields: { name: Field; label: string; placeholder: string; limit: number }[] = [
  { name: "name", label: "Name", placeholder: "Your name", limit: 80 },
  { name: "email", label: "Email", placeholder: "you@example.com", limit: 254 },
  { name: "subject", label: "Subject", placeholder: "What would you like to know?", limit: 150 },
  { name: "message", label: "Message", placeholder: "Tell us about your collection question…", limit: 2000 },
];

export default function ContactSection() {
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [success, setSuccess] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const next: Partial<Record<Field, string>> = {};
    for (const field of fields) {
      const value = String(data.get(field.name) ?? "").trim();
      if (!value) next[field.name] = `Please enter your ${field.label.toLowerCase()}.`;
      else if (value.length > field.limit) next[field.name] = `Use ${field.limit} characters or fewer.`;
    }
    const email = form.elements.namedItem("email") as HTMLInputElement;
    if (!next.email && !email.validity.valid) next.email = "Please enter a valid email address.";
    setErrors(next);
    setSuccess(false);
    const first = fields.find(field => next[field.name]);
    if (first) {
      (form.elements.namedItem(first.name) as HTMLElement).focus();
      return;
    }
    form.reset();
    setSuccess(true);
  }

  return <section id="contact" className="contact-section" aria-labelledby="contact-title">
    <div className="section-wrap contact-layout">
      <div className="contact-copy">
        <p className="eyebrow">A CONVERSATION STARTS HERE</p>
        <h2 id="contact-title">Let&apos;s Get in Touch.</h2>
        <p className="contact-intro">Questions about our collections? We&apos;re here to help.</p>
        <div className="contact-demo-note"><span>DEMO CONTACT FORM</span><p>Messages are not actually sent or saved. Use sample details to explore the form; please do not include medical or prescription information.</p></div>
      </div>
      <form className="contact-form" onSubmit={submit} noValidate autoComplete="off" onChange={() => setSuccess(false)}>
        {fields.map(field => <div className={`contact-field contact-field-${field.name}`} key={field.name}>
          <label htmlFor={`contact-${field.name}`}>{field.label} <span aria-hidden="true">*</span></label>
          {field.name === "message" ? <textarea id={`contact-${field.name}`} name={field.name} rows={5} required maxLength={field.limit} placeholder={field.placeholder} aria-invalid={Boolean(errors[field.name])} aria-describedby={errors[field.name] ? `contact-error-${field.name}` : undefined} /> : <input id={`contact-${field.name}`} name={field.name} type={field.name === "email" ? "email" : "text"} required maxLength={field.limit} placeholder={field.placeholder} aria-invalid={Boolean(errors[field.name])} aria-describedby={errors[field.name] ? `contact-error-${field.name}` : undefined} />}
          {errors[field.name] && <p className="contact-error" id={`contact-error-${field.name}`}>{errors[field.name]}</p>}
        </div>)}
        <div className="contact-submit"><button type="submit">Send Message <ArrowUpRight size={18} aria-hidden="true" /></button><span>All fields are required.</span></div>
        <div className="contact-feedback" role="status" aria-live="polite">{success && <><CheckCircle2 size={19} aria-hidden="true" /><p>Demo complete! Your form passed validation. No message was sent or saved.</p></>}</div>
      </form>
    </div>
  </section>;
}
