"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { saveHeader, type SettingsState } from "@/app/actions/settings";
import type { HeaderInfo } from "@/lib/header-info";

const INITIAL: SettingsState = {};

const FIELDS: { key: keyof HeaderInfo; label: string }[] = [
  { key: "company", label: "Company name" },
  { key: "tagline", label: "Tagline" },
  { key: "line1", label: "Address line 1" },
  { key: "line2", label: "Address line 2" },
  { key: "mobile", label: "Mobile" },
  { key: "fax", label: "Fax" },
  { key: "email", label: "Email" },
];

export function HeaderSettingsForm({ initial }: { initial: HeaderInfo }) {
  const [state, formAction] = useActionState(saveHeader, INITIAL);
  const [h, setH] = useState<HeaderInfo>(initial);

  return (
    <div className="card" style={{ maxWidth: 760 }}>
      <form action={formAction}>
        <div className="form-grid">
          {FIELDS.map((f) => (
            <div className="form-group" key={f.key}>
              <label htmlFor={`h-${f.key}`}>{f.label}</label>
              <input
                id={`h-${f.key}`}
                name={f.key}
                value={h[f.key]}
                maxLength={160}
                required={f.key === "company"}
                onChange={(e) =>
                  setH((prev) => ({ ...prev, [f.key]: e.target.value }))
                }
              />
            </div>
          ))}
        </div>

        <h3
          style={{
            fontSize: 12,
            margin: "22px 0 8px",
            color: "var(--text-soft)",
          }}
        >
          PREVIEW
        </h3>
        <div className="cdoc" style={{ border: "1px solid var(--steel-dark)" }}>
          <div className="cdoc-brand">
            <div>
              <div className="cdoc-company">{h.company}</div>
              <div className="cdoc-line-lg">{h.tagline}</div>
              <div className="cdoc-line">{h.line1}</div>
              <div className="cdoc-line">{h.line2}</div>
              <div className="cdoc-line">
                {[
                  h.mobile && `Mobile: ${h.mobile}`,
                  h.fax && `Fax: ${h.fax}`,
                  h.email && `Email: ${h.email}`,
                ]
                  .filter(Boolean)
                  .join("  ")}
              </div>
            </div>
          </div>
        </div>

        {state.error && (
          <p className="form-error" role="alert" style={{ marginTop: 16 }}>
            {state.error}
          </p>
        )}
        {state.saved && (
          <p style={{ marginTop: 16, fontSize: 13, color: "var(--green)" }}>
            Saved. New certificates will use this header.
          </p>
        )}
        <div style={{ marginTop: 18 }}>
          <SubmitButton />
        </div>
      </form>
    </div>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary" disabled={pending}>
      {pending ? "Saving…" : "Save header"}
    </button>
  );
}
