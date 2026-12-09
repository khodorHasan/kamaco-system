"use client";

import { useMemo, useState } from "react";

interface ComboboxProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  allLabel: string;
}

export function Combobox({
  id,
  value,
  onChange,
  options,
  allLabel,
}: ComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? options.filter((o) => o.toLowerCase().includes(q)) : options;
  }, [options, query]);

  function pick(v: string) {
    onChange(v);
    setQuery("");
    setOpen(false);
  }

  return (
    <div className="combo">
      <input
        id={id}
        className="combo-input"
        type="text"
        autoComplete="off"
        placeholder={allLabel}
        value={open ? query : value}
        onFocus={() => {
          setQuery("");
          setOpen(true);
        }}
        onChange={(e) => setQuery(e.target.value)}
        onBlur={() => setOpen(false)}
      />
      {open && (
        <div className="combo-list">
          <div
            className={`combo-option${value === "" ? " selected" : ""}`}
            onMouseDown={(e) => {
              e.preventDefault();
              pick("");
            }}
          >
            {allLabel}
          </div>
          {shown.map((o) => (
            <div
              key={o}
              className={`combo-option${value === o ? " selected" : ""}`}
              onMouseDown={(e) => {
                e.preventDefault();
                pick(o);
              }}
            >
              {o}
            </div>
          ))}
          {shown.length === 0 && <div className="combo-empty">No match</div>}
        </div>
      )}
    </div>
  );
}
