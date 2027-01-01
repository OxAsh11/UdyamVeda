"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { toggleTask } from "@/app/(v2)/v2/[locale]/dashboard/applications/actions";
import type { ApplicationTask } from "@/v2/lib/types";

export function TaskChecklist({ tasks }: { tasks: ApplicationTask[] }) {
  const t = useTranslations();
  const [items, setItems] = useState(tasks);
  const [, startTransition] = useTransition();

  return (
    <ul className="space-y-2">
      {items.map(task => (
        <li key={task.id}>
          <label className="flex min-h-11 items-start gap-3 rounded-xl border p-3 text-sm" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <input
              type="checkbox"
              checked={task.done}
              onChange={(event) => {
                const done = event.target.checked;
                setItems(current => current.map(item => item.id === task.id ? { ...item, done } : item));
                startTransition(async () => {
                  const ok = await toggleTask(task.id, done);
                  if (!ok) setItems(current => current.map(item => item.id === task.id ? { ...item, done: task.done } : item));
                });
              }}
              className="mt-0.5 h-5 w-5 shrink-0"
            />
            <span className={task.done ? "dashboard-muted line-through" : ""}>{t(task.label)}</span>
          </label>
        </li>
      ))}
    </ul>
  );
}
