"use client";

import { useState } from "react";

export interface ReplyTemplate {
  id: string;
  title: string;
  body: string;
  shared: boolean;
}

/** Drops a saved reply into a text box. {name} becomes the learner's first name. */
export function TemplatePicker({ templates, learnerName, targetId }: { templates: ReplyTemplate[]; learnerName?: string; targetId: string }) {
  const [id, setId] = useState("");
  if (templates.length === 0) return null;
  const first = learnerName?.trim().split(/\s+/)[0] ?? "";

  const insert = () => {
    const t = templates.find((x) => x.id === id);
    const box = document.getElementById(targetId) as HTMLTextAreaElement | null;
    if (!t || !box) return;
    const text = first ? t.body.replace(/\{name\}/g, first) : t.body.replace(/,? \{name\}/g, "").replace(/\{name\}/g, "");
    box.value = box.value.trim() ? `${box.value.trimEnd()}\n\n${text}` : text;
    box.focus();
    box.setSelectionRange(box.value.length, box.value.length);
  };

  return (
    <div className="flex flex-wrap items-end gap-2">
      <div className="min-w-48 flex-1">
        <label htmlFor={`${targetId}-tpl`} className="label">Quick reply</label>
        <select id={`${targetId}-tpl`} value={id} onChange={(e) => setId(e.target.value)} className="input">
          <option value="">Choose a saved reply…</option>
          {templates.map((t) => (
            <option key={t.id} value={t.id}>{t.title}{t.shared ? " (team)" : ""}</option>
          ))}
        </select>
      </div>
      <button type="button" onClick={insert} disabled={!id} className="btn-secondary">Insert</button>
    </div>
  );
}
