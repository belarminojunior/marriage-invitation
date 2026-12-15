"use client";

import { useState, useTransition, type ReactNode } from "react";
import { upload } from "@vercel/blob/client";
import { saveEvent } from "@/app/actions/event";
import { ChevronLeft, ChevronRight, CloseIcon, ImageIcon, MusicIcon, PlusIcon } from "@wedding/core/icons";
import { formatParent, parseParents, type EventSettings, type Parent } from "@wedding/core/event";
import { HostHeader, useToast } from "./HostChrome";
import { IconPicker } from "./IconPicker";
import { TemplatePicker } from "./TemplatePicker";
import styles from "./event.module.css";
import host from "./host.module.css";

/** Large phone photos are shrunk in the browser before upload, so the invitation loads fast. */
async function shrinkImage(file: File, maxSide = 2000): Promise<Blob> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size < 1_500_000) return file;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b ?? file), "image/jpeg", 0.85));
}

async function uploadFile(file: File, folder: "fotos" | "musica"): Promise<string> {
  const body = folder === "fotos" ? await shrinkImage(file) : file;
  const ext = folder === "fotos" && body !== file ? "jpg" : (file.name.split(".").pop() || "bin").toLowerCase();
  const result = await upload(`evento/${folder}/${Date.now()}.${ext}`, body, {
    access: "public",
    handleUploadUrl: "/api/upload",
    contentType: folder === "fotos" && body !== file ? "image/jpeg" : file.type || undefined,
  });
  return result.url;
}

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHead}>
        <h2 className={styles.sectionTitle}>{title}</h2>
        {hint && <p className={styles.hint}>{hint}</p>}
      </div>
      {children}
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  multiline,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      {multiline ? (
        <textarea className={styles.textarea} value={value} placeholder={placeholder} rows={3} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className={styles.input} type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

/** Father and mother with their full names; a parent who has passed away is marked "em memória". */
function ParentsField({ side, value, onChange }: { side: "noiva" | "noivo"; value: string; onChange: (value: string) => void }) {
  const [slots, setSlots] = useState<Parent[]>(() => {
    const parents = parseParents(value);
    return [0, 1].map((i) => parents[i] ?? { name: "", inMemory: false });
  });
  const update = (index: number, patch: Partial<Parent>) => {
    const next = slots.map((p, i) => (i === index ? { ...p, ...patch } : p));
    setSlots(next);
    onChange(next.map(formatParent).filter(Boolean).join("\n"));
  };
  return (
    <fieldset className={styles.parents}>
      <legend className={styles.label}>Pais {side === "noiva" ? "da noiva" : "do noivo"}</legend>
      {slots.map((parent, i) => (
        <div key={i} className={styles.parentRow}>
          <input
            className={styles.input}
            aria-label={`${i === 0 ? "Pai" : "Mãe"} ${side === "noiva" ? "da noiva" : "do noivo"}`}
            placeholder={`${i === 0 ? "Pai" : "Mãe"} · nome completo`}
            value={parent.name}
            onChange={(e) => update(i, { name: e.target.value })}
          />
          <label className={styles.memoryCheck}>
            <input type="checkbox" checked={parent.inMemory} onChange={(e) => update(i, { inMemory: e.target.checked })} />
            Em memória
          </label>
        </div>
      ))}
    </fieldset>
  );
}

export function EventEditor({
  initial,
  uploadsEnabled,
  sheetUrl,
  previewBase,
}: {
  initial: EventSettings;
  uploadsEnabled: boolean;
  sheetUrl: string | null;
  /** The invitation's address, for the template previews. */
  previewBase: string;
}) {
  const [event, setEvent] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const { show, toast } = useToast();

  const dirty = JSON.stringify(event) !== JSON.stringify(saved);
  const set = <K extends keyof EventSettings>(key: K, value: EventSettings[K]) => setEvent((e) => ({ ...e, [key]: value }));

  const persist = (patch: Partial<EventSettings>, message: string) =>
    startTransition(async () => {
      try {
        const next = await saveEvent(patch);
        setSaved(next);
        setEvent((current) => ({ ...current, ...patch }));
        show(message);
      } catch {
        show("Não foi possível guardar. Tente outra vez.");
      }
    });

  const onSave = () => persist(event, "Evento guardado");

  /** Uploads are saved straight away, so a photo is never lost by forgetting to press "Guardar". */
  const onUpload = async (files: FileList | null, folder: "fotos" | "musica", apply: (urls: string[]) => Partial<EventSettings>) => {
    if (!files || files.length === 0) return;
    setBusy(folder === "fotos" ? `A carregar ${files.length} ${files.length === 1 ? "foto" : "fotos"}…` : "A carregar a música…");
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) urls.push(await uploadFile(file, folder));
      const patch = apply(urls);
      setEvent((e) => ({ ...e, ...patch }));
      persist(patch, folder === "fotos" ? "Foto(s) carregada(s)" : "Música carregada");
    } catch (error) {
      show(`Não foi possível carregar: ${(error as Error).message}`);
    } finally {
      setBusy(null);
    }
  };

  const setScheduleItem = (index: number, patch: Partial<EventSettings["schedule"][number]>) =>
    set("schedule", event.schedule.map((s, i) => (i === index ? { ...s, ...patch } : s)));

  const movePhoto = (index: number, delta: number) => {
    const photos = [...event.galleryPhotos];
    const target = index + delta;
    if (target < 0 || target >= photos.length) return;
    [photos[index], photos[target]] = [photos[target], photos[index]];
    persist({ galleryPhotos: photos }, "Ordem das fotos guardada");
  };

  const removePhoto = (index: number) => {
    if (!confirm("Tirar esta foto da galeria?")) return;
    persist({ galleryPhotos: event.galleryPhotos.filter((_, i) => i !== index) }, "Foto removida");
  };

  return (
    <>
      <HostHeader title="Evento" stats={[]} sheetUrl={sheetUrl} />

      <div className={styles.page}>
        <Section title="Modelo do convite" hint="Muda a capa, as cores, as letras e a ordem das secções. Os dados são os mesmos em todos.">
          <TemplatePicker
            value={event.template}
            previewBase={previewBase}
            disabled={pending}
            onChange={(id) => persist({ template: id }, "Modelo escolhido")}
          />
        </Section>

        <Section title="Lista de presentes" hint="Quando está desligada, os convidados não veem a lista de presentes no convite.">
          <label className={styles.switchRow}>
            <input
              type="checkbox"
              role="switch"
              checked={event.giftsEnabled}
              onChange={(e) => persist({ giftsEnabled: e.target.checked }, e.target.checked ? "Lista de presentes visível" : "Lista de presentes escondida")}
            />
            <span>{event.giftsEnabled ? "Visível para os convidados" : "Escondida dos convidados"}</span>
          </label>
        </Section>

        <Section title="Noivos">
          <div className={styles.grid}>
            <Field label="Noiva" value={event.bride} onChange={(v) => set("bride", v)} />
            <Field label="Noivo" value={event.groom} onChange={(v) => set("groom", v)} />
            <Field label="Monograma (iniciais)" value={event.monogram} onChange={(v) => set("monogram", v.toUpperCase())} />
          </div>
          <div className={styles.grid}>
            <ParentsField side="noiva" value={event.brideParents} onChange={(v) => set("brideParents", v)} />
            <ParentsField side="noivo" value={event.groomParents} onChange={(v) => set("groomParents", v)} />
          </div>
        </Section>

        <Section title="Data e local">
          <div className={styles.grid}>
            <Field label="Data" type="date" value={event.date} onChange={(v) => set("date", v)} />
            <Field label="Hora da cerimónia" type="time" value={event.time} onChange={(v) => set("time", v)} />
            <Field label="Cidade" value={event.city} onChange={(v) => set("city", v)} />
          </div>
          <Field label="Prazo de resposta (texto)" value={event.rsvpDeadline} placeholder="Responda até 15 de janeiro de 2027" onChange={(v) => set("rsvpDeadline", v)} />
          <div className={styles.grid}>
            <Field label="Nome do local" value={event.venueName} onChange={(v) => set("venueName", v)} />
            <Field label="Endereço curto" value={event.venueShortAddress} onChange={(v) => set("venueShortAddress", v)} />
          </div>
          <Field label="Endereço completo" value={event.venueAddress} onChange={(v) => set("venueAddress", v)} />
          <Field
            label="Pesquisa no mapa (Google Maps)"
            value={event.mapQuery}
            placeholder="Nome do local, cidade, país"
            onChange={(v) => set("mapQuery", v)}
          />
          <div className={styles.mediaRow}>
            <div className={styles.coverPreview}>
              {event.venueDirectionsPhotoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={event.venueDirectionsPhotoUrl} alt="Imagem de direções" />
              ) : (
                <span className={styles.emptyMedia}>
                  <ImageIcon size={28} />
                  Sem imagem de direções
                </span>
              )}
            </div>
            <div className={styles.mediaActions}>
              <span className={styles.hint}>
                Opcional: um mapa ou foto que mostre por onde entrar no local. Aparece por baixo do mapa, no fim do convite.
              </span>
              <label className={styles.uploadButton} aria-disabled={!uploadsEnabled || !!busy}>
                <input
                  type="file"
                  accept="image/*"
                  disabled={!uploadsEnabled || !!busy}
                  onChange={(e) => onUpload(e.target.files, "fotos", ([url]) => ({ venueDirectionsPhotoUrl: url }))}
                />
                {event.venueDirectionsPhotoUrl ? "Trocar imagem de direções" : "Carregar imagem de direções"}
              </label>
              {event.venueDirectionsPhotoUrl && (
                <button
                  type="button"
                  className={styles.linkButton}
                  onClick={() => persist({ venueDirectionsPhotoUrl: "" }, "Imagem de direções removida")}
                >
                  Remover imagem
                </button>
              )}
            </div>
          </div>
          <Field
            label="Indicações para chegar (opcional)"
            value={event.venueDirectionsNote}
            multiline
            placeholder="Ex.: Há duas entradas; use a entrada principal, junto ao parque."
            onChange={(v) => set("venueDirectionsNote", v)}
          />
        </Section>

        <Section title="Convite e programa">
          <Field label="Texto do convite" value={event.invitationText} multiline onChange={(v) => set("invitationText", v)} />
          <ul className={styles.schedule}>
            {event.schedule.map((item, i) => (
              <li key={i} className={styles.scheduleItem}>
                <div className={styles.scheduleRow}>
                <IconPicker
                  value={item.icon}
                  label={item.label || `Momento ${i + 1}`}
                  onChange={(icon) => setScheduleItem(i, { icon })}
                />
                <input
                  className={styles.input}
                  aria-label={`Momento ${i + 1}`}
                  value={item.label}
                  onChange={(e) => setScheduleItem(i, { label: e.target.value })}
                />
                <input
                  className={`${styles.input} ${styles.timeInput}`}
                  aria-label={`Hora do momento ${i + 1}`}
                  type="time"
                  value={item.time}
                  onChange={(e) => setScheduleItem(i, { time: e.target.value })}
                />
                <button
                  type="button"
                  className={styles.iconButton}
                  aria-label={`Tirar ${item.label || "este momento"} do programa`}
                  onClick={() => set("schedule", event.schedule.filter((_, j) => j !== i))}
                >
                  <CloseIcon size={16} />
                </button>
                </div>
                <div className={styles.schedulePlace}>
                  <input
                    className={styles.input}
                    aria-label={`Local do momento ${i + 1}`}
                    placeholder="Local (opcional), ex.: IEAD-Baixa"
                    value={item.place ?? ""}
                    onChange={(e) => setScheduleItem(i, { place: e.target.value })}
                  />
                  <input
                    className={styles.input}
                    aria-label={`Link do Google Maps do momento ${i + 1}`}
                    type="url"
                    inputMode="url"
                    placeholder="Link do Google Maps (opcional)"
                    value={item.mapUrl ?? ""}
                    onChange={(e) => setScheduleItem(i, { mapUrl: e.target.value })}
                  />
                </div>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className={styles.addButton}
            onClick={() => set("schedule", [...event.schedule, { icon: "heart", label: "", time: "" }])}
          >
            <PlusIcon size={14} />
            Adicionar momento
          </button>
          <div className={styles.grid}>
            <Field label="Versículo ou frase" value={event.verseText} multiline onChange={(v) => set("verseText", v)} />
            <Field label="Referência" value={event.verseReference} onChange={(v) => set("verseReference", v)} />
          </div>
        </Section>

        <Section title="Capa e música" hint={uploadsEnabled ? undefined : "O carregamento de ficheiros ainda não está configurado."}>
          <div className={styles.mediaRow}>
            <div className={styles.coverPreview}>
              {event.coverPhotoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={event.coverPhotoUrl} alt="Foto da capa" />
              ) : (
                <span className={styles.emptyMedia}>
                  <ImageIcon size={28} />
                  Sem foto da capa
                </span>
              )}
            </div>
            <div className={styles.mediaActions}>
              <label className={styles.uploadButton} aria-disabled={!uploadsEnabled || !!busy}>
                <input
                  type="file"
                  accept="image/*"
                  disabled={!uploadsEnabled || !!busy}
                  onChange={(e) => onUpload(e.target.files, "fotos", ([url]) => ({ coverPhotoUrl: url }))}
                />
                {event.coverPhotoUrl ? "Trocar foto da capa" : "Carregar foto da capa"}
              </label>
              {event.coverPhotoUrl && (
                <button type="button" className={styles.linkButton} onClick={() => persist({ coverPhotoUrl: "" }, "Foto da capa removida")}>
                  Remover foto
                </button>
              )}
            </div>
          </div>

          <div className={styles.mediaRow}>
            <div className={styles.songIcon}>
              <MusicIcon size={22} />
            </div>
            <div className={styles.mediaActions}>
              {event.songUrl ? (
                <audio controls preload="none" src={event.songUrl} className={styles.audio} />
              ) : (
                <span className={styles.hint}>Sem música — o leitor não aparece no convite.</span>
              )}
              <label className={styles.uploadButton} aria-disabled={!uploadsEnabled || !!busy}>
                <input
                  type="file"
                  accept="audio/*"
                  disabled={!uploadsEnabled || !!busy}
                  onChange={(e) => onUpload(e.target.files, "musica", ([url]) => ({ songUrl: url }))}
                />
                {event.songUrl ? "Trocar música" : "Carregar música (MP3)"}
              </label>
              {event.songUrl && (
                <button type="button" className={styles.linkButton} onClick={() => persist({ songUrl: "" }, "Música removida")}>
                  Remover música
                </button>
              )}
            </div>
          </div>
          <div className={styles.grid}>
            <Field label="Título da música" value={event.songTitle} onChange={(v) => set("songTitle", v)} />
            <Field label="Artista" value={event.songArtist} onChange={(v) => set("songArtist", v)} />
          </div>
        </Section>

        <Section title="Galeria" hint="Sessão pré-casamento. Sem fotos, a galeria não aparece no convite.">
          <ul className={styles.photos}>
            {event.galleryPhotos.map((src, i) => (
              <li key={src} className={styles.photo}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`Foto ${i + 1}`} loading="lazy" />
                <div className={styles.photoBar}>
                  <button type="button" aria-label={`Mover foto ${i + 1} para trás`} disabled={i === 0} onClick={() => movePhoto(i, -1)}>
                    <ChevronLeft size={14} />
                  </button>
                  <button type="button" aria-label={`Remover foto ${i + 1}`} onClick={() => removePhoto(i)}>
                    <CloseIcon size={14} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Mover foto ${i + 1} para a frente`}
                    disabled={i === event.galleryPhotos.length - 1}
                    onClick={() => movePhoto(i, 1)}
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </li>
            ))}
            <li>
              <label className={`${styles.photo} ${styles.photoAdd}`} aria-disabled={!uploadsEnabled || !!busy}>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={!uploadsEnabled || !!busy}
                  onChange={(e) => onUpload(e.target.files, "fotos", (urls) => ({ galleryPhotos: [...event.galleryPhotos, ...urls] }))}
                />
                <PlusIcon size={22} />
                Adicionar fotos
              </label>
            </li>
          </ul>
          <Field label="Frase da galeria" value={event.galleryQuote} multiline onChange={(v) => set("galleryQuote", v)} />
        </Section>
      </div>

      <div className={styles.saveBar}>
        <span className={styles.saveState}>{busy ?? (pending ? "A guardar…" : dirty ? "Alterações por guardar" : "Tudo guardado")}</span>
        <button type="button" className={host.darkButton} disabled={!dirty || pending || !!busy} onClick={onSave}>
          Guardar
        </button>
      </div>
      {toast}
    </>
  );
}
