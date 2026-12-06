/**
 * The invitation designs the couple can choose from on the admin app ("Evento" → "Modelo").
 * Each one changes the cover, the colours and fonts, how the programme and the date are laid out,
 * and the order of the sections. The invitation app maps these ids to its layouts.
 */
export const TEMPLATE_IDS = ["classico", "editorial", "minimalista", "jardim", "moderno"] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];

export const DEFAULT_TEMPLATE: TemplateId = "classico";

export interface TemplateInfo {
  id: TemplateId;
  name: string;
  description: string;
  /** Background, text and accent colours, used for the little preview in the admin app. */
  swatches: { background: string; text: string; accent: string; cover: string };
}

export const TEMPLATES: TemplateInfo[] = [
  {
    id: "classico",
    name: "Clássico",
    description: "Abre com um envelope selado. Foto em ecrã inteiro, letra cursiva e dourado, calendário do mês.",
    swatches: { background: "#efece7", text: "#1e1c1a", accent: "#c9a56a", cover: "#1b1a18" },
  },
  {
    id: "editorial",
    name: "Editorial",
    description: "Como uma revista: nomes em letra grande, foto emoldurada, programa numerado e fotos em destaque.",
    swatches: { background: "#f6f1e9", text: "#1a1714", accent: "#9c4a2f", cover: "#f6f1e9" },
  },
  {
    id: "minimalista",
    name: "Minimalista",
    description: "Branco, preto e muito espaço. Só tipografia na capa, data em números grandes, fotos uma a uma.",
    swatches: { background: "#ffffff", text: "#111111", accent: "#111111", cover: "#ffffff" },
  },
  {
    id: "jardim",
    name: "Jardim",
    description: "Verde-salva e creme, foto em arco com folhagem e pétalas a cair, programa em cartões e polaroids.",
    swatches: { background: "#eef0e6", text: "#2c3a2c", accent: "#7d8f55", cover: "#dfe5d3" },
  },
  {
    id: "moderno",
    name: "Moderno",
    description: "Cartaz a preto com nomes em maiúsculas gigantes, faixas de texto em movimento e fotos em rolo de filme.",
    swatches: { background: "#ebe8e1", text: "#0f0f0f", accent: "#a3241a", cover: "#0f0f0f" },
  },
];

export function isTemplateId(value: string): value is TemplateId {
  return (TEMPLATE_IDS as readonly string[]).includes(value);
}

export function templateInfo(id: string): TemplateInfo {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
}
