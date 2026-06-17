import { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

type Base = { label: string; error?: string };

export function Field({ label, error, ...props }: Base & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...props} />
      {error && <small>{error}</small>}
    </label>
  );
}

export function TextArea({ label, error, ...props }: Base & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className="field">
      <span>{label}</span>
      <textarea {...props} />
      {error && <small>{error}</small>}
    </label>
  );
}
