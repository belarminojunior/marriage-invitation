"use client";

import { useEffect, useRef, useState } from "react";
import { SCHEDULE_ICONS, SCHEDULE_ICON_LABELS, ScheduleIconSvg, type ScheduleIcon } from "@wedding/core/schedule-icons";
import styles from "./event.module.css";

/** Picks the drawing shown next to a moment of the programme: a button that opens a grid of icons. */
export function IconPicker({ value, label, onChange }: { value: ScheduleIcon; label: string; onChange: (icon: ScheduleIcon) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className={styles.iconPicker} ref={ref}>
      <button
        type="button"
        className={styles.iconPickerButton}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`${label}: ${SCHEDULE_ICON_LABELS[value]}. Mudar ícone`}
        onClick={() => setOpen((o) => !o)}
      >
        <ScheduleIconSvg icon={value} size={30} accent="var(--bronze)" />
      </button>
      {open && (
        <div className={styles.iconGrid} role="group" aria-label={`Ícone para ${label}`}>
          {SCHEDULE_ICONS.map((icon) => (
            <button
              key={icon}
              type="button"
              className={styles.iconOption}
              aria-pressed={icon === value}
              onClick={() => {
                onChange(icon);
                setOpen(false);
              }}
            >
              <ScheduleIconSvg icon={icon} size={30} accent="var(--bronze)" />
              <span>{SCHEDULE_ICON_LABELS[icon]}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
