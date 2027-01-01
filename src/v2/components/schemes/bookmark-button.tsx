"use client";

import { useState } from "react";
import { Bookmark } from "lucide-react";
import { useTranslations } from "next-intl";
import { toggleSave } from "@/app/(v2)/v2/[locale]/schemes/[slug]/actions";

type Props = {
  schemeId: string;
  initialSaved: boolean;
  onRemoved?: () => void;
};

export function BookmarkButton({ schemeId, initialSaved, onRemoved }: Props) {
  const t = useTranslations("saved");
  const [saved, setSaved] = useState(initialSaved);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onClick(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    if (busy) return;
    const next = !saved;
    setSaved(next);
    setError(null);
    setBusy(true);
    const ok = await toggleSave(schemeId, saved);
    if (!ok) {
      setSaved(!next);
      setError(t("removeFailed"));
    } else if (!next && onRemoved) {
      onRemoved();
    }
    setBusy(false);
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={onClick}
        aria-label={saved ? t("unsaveScheme") : t("saveScheme")}
        aria-pressed={saved}
        disabled={busy}
        className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl ${saved ? "dashboard-primary-button" : "dashboard-secondary-button"}`}
      >
        <Bookmark size={20} fill={saved ? "currentColor" : "none"} />
      </button>
      {error && <span role="status" className="max-w-[12rem] text-right text-[11px] leading-4 text-red-600">{error}</span>}
    </div>
  );
}
