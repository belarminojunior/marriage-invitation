"use client";

import { TEMPLATES, type TemplateId, type TemplateInfo } from "@wedding/core/templates";
import styles from "./event.module.css";

/** A tiny drawing of each template's cover, so the couple can tell them apart at a glance. */
function Thumb({ t }: { t: TemplateInfo }) {
  const { background, text, accent, cover } = t.swatches;
  return (
    <span className={styles.thumb} style={{ background: cover, color: text }} aria-hidden="true" data-template={t.id}>
      {t.id === "classico" && (
        <>
          <span className={styles.thumbPhotoFull} />
          <span className={styles.thumbScript} style={{ color: "#fff" }}>K &amp; A</span>
        </>
      )}
      {t.id === "editorial" && (
        <>
          <span className={styles.thumbMast} style={{ borderColor: text }} />
          <span className={styles.thumbSerif}>Kendra</span>
          <span className={styles.thumbSerif} style={{ color: accent, fontStyle: "italic" }}>&amp;</span>
          <span className={styles.thumbSerif}>Aloud</span>
          <span className={styles.thumbFrame} style={{ borderColor: text }} />
        </>
      )}
      {t.id === "minimalista" && (
        <span className={styles.thumbMinimal}>
          <span>KENDRA</span>
          <span className={styles.thumbRule} style={{ background: text }} />
          <span>ALOUD</span>
        </span>
      )}
      {t.id === "jardim" && (
        <>
          <span className={styles.thumbArch} style={{ background: background }} />
          <span className={styles.thumbScript} style={{ color: text }}>K &amp; A</span>
        </>
      )}
      {t.id === "moderno" && (
        <>
          <span className={styles.thumbPhotoTop} />
          <span className={styles.thumbPoster} style={{ color: background }}>
            KENDRA<br />
            <span style={{ color: accent }}>&amp;</span> ALOUD
          </span>
        </>
      )}
    </span>
  );
}

export function TemplatePicker({
  value,
  previewBase,
  disabled,
  onChange,
}: {
  value: TemplateId;
  previewBase: string;
  disabled: boolean;
  onChange: (id: TemplateId) => void;
}) {
  return (
    <ul className={styles.templates} role="radiogroup" aria-label="Modelo do convite">
      {TEMPLATES.map((t) => {
        const selected = t.id === value;
        return (
          <li key={t.id} className={`${styles.template} ${selected ? styles.templateSelected : ""}`}>
            <button
              type="button"
              role="radio"
              aria-checked={selected}
              className={styles.templateChoose}
              disabled={disabled}
              onClick={() => !selected && onChange(t.id)}
            >
              <Thumb t={t} />
              <span className={styles.templateName}>
                {t.name}
                {selected && <span className={styles.templateBadge}>Em uso</span>}
              </span>
              <span className={styles.templateDesc}>{t.description}</span>
            </button>
            <a className={styles.templatePreview} href={`${previewBase}/?modelo=${t.id}`} target="_blank" rel="noopener noreferrer">
              Pré-visualizar
            </a>
          </li>
        );
      })}
    </ul>
  );
}
