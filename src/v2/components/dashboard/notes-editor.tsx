"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { saveNotes } from "@/app/(v2)/v2/[locale]/dashboard/applications/actions";

export function NotesEditor({ applicationId, initialNotes }: { applicationId: string; initialNotes: string | null }) {
  const t = useTranslations("applications");
  const [notes, setNotes] = useState(initialNotes ?? "");
  const [, startTransition] = useTransition();

  return (
    <textarea
      value={notes}
      onChange={(event) => setNotes(event.target.value)}
      onBlur={() => startTransition(async () => { await saveNotes(applicationId, notes); })}
      placeholder={t("notesPlaceholder")}
      rows={6}
      className="min-h-11 w-full rounded-xl border px-3 py-2 text-sm"
      style={{ borderColor: "var(--line)", background: "var(--surface)", color: "var(--ink)" }}
    />
  );
}
