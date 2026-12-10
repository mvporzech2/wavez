"use client";

import { useState } from "react";
import { IconX } from "./icons";

export function TagInput({ name, initial, suggestions, mono }: { name: string; initial: string[]; suggestions: string[]; mono?: boolean }) {
  const [tags, setTags] = useState<string[]>(initial);
  const [value, setValue] = useState("");

  const add = (raw: string) => {
    const v = raw.trim().slice(0, 40);
    if (!v) return;
    setTags((t) => (t.some((x) => x.toLowerCase() === v.toLowerCase()) ? t : [...t, v]));
    setValue("");
  };

  const remove = (tag: string) => setTags((t) => t.filter((x) => x !== tag));
  const left = suggestions.filter((s) => !tags.some((t) => t.toLowerCase() === s.toLowerCase()));

  return (
    <div>
      <label className="tag-input">
        {tags.map((t) => (
          <span key={t} className={`chip ${mono ? "lang" : ""}`}>
            {t}
            <input type="hidden" name={name} value={t} />
            <button type="button" onClick={() => remove(t)} aria-label={`Usuń ${t}`}>
              <IconX />
            </button>
          </span>
        ))}
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={tags.length ? "" : "Wpisz i naciśnij Enter"}
          aria-label="Dodaj pozycję"
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              add(value);
            } else if (e.key === "Backspace" && !value && tags.length) {
              setTags((t) => t.slice(0, -1));
            }
          }}
          onBlur={() => add(value)}
        />
      </label>
      {left.length ? (
        <div className="suggest">
          {left.slice(0, 12).map((s) => (
            <button key={s} type="button" onClick={() => add(s)}>
              {s}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
